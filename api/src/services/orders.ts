import { randomUUID } from 'node:crypto';
import type { Db } from '../db/db.js';
import type { Catalog } from './catalog.js';
import type { WeatherAdapter } from '../adapters/types.js';
import type { Cart, CartLine, Reason, ShippingQuote } from '../types.js';
import { heatCondition, INSULATED_SURCHARGE_CENTS } from '../rules/heat.js';
import { allergenCheck } from '../rules/allergen.js';
import { recallCheck } from '../rules/recall.js';

export const MAX_QTY = 20;
export class ApiError extends Error {
  constructor(public status: number, public reason: Reason | 'NOT_FOUND', public detail?: string) { super(reason); }
}
const invalid = (detail: string) => new ApiError(400, 'INVALID_REQUEST', detail);
const validQty = (q: unknown): q is number => Number.isInteger(q) && (q as number) >= 1 && (q as number) <= MAX_QTY;
const CARD_FIELDS = ['card', 'cardnumber', 'cvv', 'cvc', 'pan', 'expiry', 'exp', 'iban'];

export class Orders {
  constructor(private db: Db, private catalog: Catalog, private weather: WeatherAdapter) {}

  /** Lines still in the cart (not removed by a recall or lost verification). */
  private rawLines(session: string) {
    return this.db.prepare('SELECT product_id, qty FROM cart_items WHERE session = ? AND removed_reason IS NULL ORDER BY rowid').all(session) as { product_id: string; qty: number }[];
  }

  // Implements: SW-SHOP-03, SW-REC-03 — read cart; recalled or no-longer-verified items are flagged as removed
  // and reported with a notice on every read until the order is placed or the line is deleted.
  cart(session: string): Cart {
    const items: CartLine[] = [];
    const removed: Cart['removed'] = [];
    for (const l of this.rawLines(session)) {
      const x = this.catalog.lookup(l.product_id);
      if (!x) continue;
      const p = x.product;
      const drop = p.recalled ? { reason: 'RECALLED_BATCH' as const, detail: p.batch } : !x.verified ? { reason: 'ORIGIN_UNVERIFIED' as const } : undefined;
      if (drop) {
        this.db.prepare('UPDATE cart_items SET removed_reason = ?, removed_detail = ? WHERE session = ? AND product_id = ?')
          .run(drop.reason, drop.detail ?? null, session, p.id);
        continue;
      }
      items.push({ productId: p.id, name: p.name, qty: l.qty, priceCents: p.priceCents, contains: p.contains, mayContain: p.mayContain });
    }
    const gone = this.db.prepare(`SELECT c.product_id, p.name, c.removed_reason, c.removed_detail FROM cart_items c JOIN products p ON p.id = c.product_id
      WHERE c.session = ? AND c.removed_reason IS NOT NULL ORDER BY c.rowid`).all(session) as { product_id: string; name: string; removed_reason: Reason; removed_detail: string | null }[];
    for (const g of gone) removed.push({ productId: g.product_id, name: g.name, reason: g.removed_reason, ...(g.removed_detail ? { detail: g.removed_detail } : {}) });
    return { session, items, removed, totalCents: items.reduce((s, i) => s + i.qty * i.priceCents, 0) };
  }

  private sellable(productId: string) {
    const x = this.catalog.lookup(productId);
    if (!x || !x.verified) throw new ApiError(404, 'NOT_FOUND');
    // Implements: SW-REC-02 — recalled batches cannot enter a cart.
    if (x.product.recalled) throw new ApiError(409, 'RECALLED_BATCH', x.product.batch);
    return x.product;
  }

  add(session: string, productId: unknown, qty: unknown): Cart {
    if (typeof productId !== 'string' || !validQty(qty)) throw invalid('productId and qty 1-20 required');
    this.sellable(productId);
    const row = this.db.prepare('SELECT qty, removed_reason FROM cart_items WHERE session = ? AND product_id = ?').get(session, productId) as { qty: number; removed_reason: string | null } | undefined;
    const cur = row && row.removed_reason === null ? row.qty : 0;
    if (cur + qty > MAX_QTY) throw invalid(`at most ${MAX_QTY} per product`);
    this.db.prepare('INSERT OR IGNORE INTO carts (session) VALUES (?)').run(session);
    this.db.prepare('INSERT INTO cart_items (session, product_id, qty) VALUES (?,?,?) ON CONFLICT(session, product_id) DO UPDATE SET qty = excluded.qty, removed_reason = NULL, removed_detail = NULL')
      .run(session, productId, cur + qty);
    return this.cart(session);
  }

  setQty(session: string, productId: string, qty: unknown): Cart {
    if (!validQty(qty)) throw invalid('qty 1-20 required');
    const r = this.db.prepare('UPDATE cart_items SET qty = ? WHERE session = ? AND product_id = ? AND removed_reason IS NULL').run(qty, session, productId);
    if (r.changes === 0) throw new ApiError(404, 'NOT_FOUND');
    return this.cart(session);
  }

  remove(session: string, productId: string): Cart {
    this.db.prepare('DELETE FROM cart_items WHERE session = ? AND product_id = ?').run(session, productId);
    return this.cart(session);
  }

  // Implements: SW-HEAT-02, SW-HEAT-03 — shipping quote from forecast.
  quote(destination: unknown): ShippingQuote {
    const tempC = typeof destination === 'string' ? this.weather.forecast(destination) : undefined;
    if (tempC === undefined) throw invalid('unknown destination');
    const condition = heatCondition(tempC);
    return {
      destination: destination as string, condition, tempC,
      surchargeCents: condition === 'insulated' ? INSULATED_SURCHARGE_CENTS : 0,
      alternatives: condition === 'blocked' ? ['other-date', 'pickup'] : [],
    };
  }

  // Implements: SW-SHOP-04, SW-ARC-01 — every rule is re-checked on the server at payment time.
  place(body: Record<string, unknown>): { orderNo: string; totalCents: number } {
    if (Object.keys(body).some(k => CARD_FIELDS.includes(k.toLowerCase().replace(/[^a-z]/g, '')) || /card/i.test(k)))
      throw invalid('card data is not accepted');
    const { session, destination, pickup = false, allergenAck } = body;
    if (typeof session !== 'string' || typeof pickup !== 'boolean' || !Array.isArray(allergenAck) || !allergenAck.every(a => typeof a === 'string'))
      throw invalid('session, destination and allergenAck required');
    const quote = this.quote(destination);
    const lines = this.rawLines(session);
    if (lines.length === 0) throw invalid('cart is empty');
    const found = lines.map(l => ({ l, x: this.catalog.lookup(l.product_id) }));
    const products = found.map(f => f.x?.product).filter(p => !!p);
    const recall = recallCheck(products);
    if (!recall.ok) throw new ApiError(409, recall.reason, recall.detail);
    if (found.some(f => !f.x?.verified)) throw new ApiError(409, 'ORIGIN_UNVERIFIED');
    const alg = allergenCheck(products, allergenAck as string[]);
    if (!alg.ok) throw new ApiError(409, alg.reason, alg.detail);
    if (!pickup && quote.condition === 'blocked') throw new ApiError(409, 'HEAT_BLOCKED', `${quote.tempC} °C`);
    const totalCents = found.reduce((s, f) => s + f.l.qty * f.x!.product.priceCents, 0) + (pickup ? 0 : quote.surchargeCents);
    const n = (this.db.prepare('SELECT COUNT(*) AS n FROM orders').get() as { n: number }).n;
    const orderNo = `CT-${10001 + n}`;
    this.db.prepare('INSERT INTO orders VALUES (?,?,?,?,?,?,?)')
      .run(orderNo, session, quote.destination, pickup ? 1 : 0, totalCents, `SIM-${randomUUID()}`, new Date().toISOString());
    this.db.prepare('DELETE FROM cart_items WHERE session = ?').run(session);
    return { orderNo, totalCents };
  }
}
