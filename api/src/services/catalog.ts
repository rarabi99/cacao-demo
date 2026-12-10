import type { Db } from '../db/db.js';
import type { OriginAdapter } from '../adapters/types.js';
import type { Product } from '../types.js';
import { originCheck } from '../rules/origin.js';

interface Row { id: string; name: string; price_cents: number; contains: string; may_contain: string; farm: string; fermentation: string; factory: string; batch: string; recalled: number }

const SQL = `SELECT p.id, p.name, p.price_cents, p.contains, p.may_contain, p.farm, p.fermentation, p.factory, b.id AS batch, b.recalled
  FROM products p JOIN batches b ON b.product_id = p.id`;

export class Catalog {
  constructor(private db: Db, private origin: OriginAdapter) {}

  private build(r: Row): Product | undefined {
    const origins = this.origin.originsOf(r.batch);
    // Implements: SW-ORI-02 — products without fully verified origin are never offered.
    if (!originCheck(origins).ok) return undefined;
    const verifiedAt = origins.map(o => o.verifiedAt ?? '').sort().at(-1) ?? '';
    return {
      id: r.id, name: r.name, priceCents: r.price_cents,
      contains: JSON.parse(r.contains), mayContain: JSON.parse(r.may_contain),
      batch: r.batch, recalled: r.recalled === 1, // Implements: SW-REC-01, SW-REC-04 (read on every request, no cache)
      origin: { steps: [r.farm, r.fermentation, r.factory, `Batch ${r.batch}`, 'Your box'], verifiedAt },
    };
  }

  // Implements: SW-SHOP-01, SW-ALG-01 — sellable products, optionally excluding allergens.
  list(exclude: string[] = []): Product[] {
    const rows = this.db.prepare(SQL + ' ORDER BY p.sort').all() as unknown as Row[];
    return rows.map(r => this.build(r)).filter((p): p is Product => !!p)
      .filter(p => !exclude.some(a => p.contains.includes(a) || p.mayContain.includes(a)));
  }

  get(id: string): Product | undefined {
    const row = this.db.prepare(SQL + ' WHERE p.id = ?').get(id) as unknown as Row | undefined;
    return row ? this.build(row) : undefined;
  }
}
