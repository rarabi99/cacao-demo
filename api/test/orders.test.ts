import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { makeApp } from './helpers.js';

const add = (app: any, s: string, productId: string, qty: number) => request(app).post(`/api/cart/${s}/items`).send({ productId, qty });
const order = (app: any, body: object) => request(app).post('/api/orders').send(body);

describe('orders API', () => {
  it('[SW-SHOP-04] valid order is recorded with an order number and simulated payment', async () => {
    const { app, db } = makeApp();
    await add(app, 's1', 'gh', 2);
    const r = await order(app, { session: 's1', destination: 'Berlin', allergenAck: ['soy'] });
    expect(r.status).toBe(201);
    expect(r.body.orderNo).toMatch(/^CT-\d{5}$/);
    expect(r.body.totalCents).toBe(1180);
    const row = db.prepare('SELECT payment_ref, total_cents FROM orders').get() as { payment_ref: string; total_cents: number };
    expect(row.payment_ref).toMatch(/^SIM-/);
    expect((await request(app).get('/api/cart/s1')).body.items).toEqual([]);
  });

  it('[SW-SHOP-04] card data fields are refused', async () => {
    const { app } = makeApp();
    await add(app, 's1', 'gh', 1);
    for (const k of ['cardNumber', 'cvv', 'card', 'pan', 'expiry']) {
      const r = await order(app, { session: 's1', destination: 'Berlin', allergenAck: ['soy'], [k]: '4111' });
      expect(r.status, k).toBe(400);
      expect(r.body.reason).toBe('INVALID_REQUEST');
    }
  });

  it('[SW-SHOP-04] empty cart or malformed body is refused', async () => {
    const { app } = makeApp();
    expect((await order(app, { session: 's1', destination: 'Berlin', allergenAck: [] })).status).toBe(400);
    await add(app, 's1', 'gh', 1);
    expect((await order(app, { session: 's1', destination: 'Berlin' })).status).toBe(400);
    expect((await order(app, { session: 's1', destination: 'Atlantis', allergenAck: ['soy'] })).status).toBe(400);
  });

  it('[SW-HEAT-03] insulated destination adds 350 cents to the total', async () => {
    const { app } = makeApp();
    await add(app, 's1', 'gh', 2);
    const r = await order(app, { session: 's1', destination: 'Lisbon', allergenAck: ['soy'] });
    expect(r.status).toBe(201);
    expect(r.body.totalCents).toBe(1530);
  });

  it('[SW-HEAT-02] delivery above 32 °C is refused; store pickup is accepted', async () => {
    const { app } = makeApp();
    await add(app, 's1', 'gh', 1);
    const blocked = await order(app, { session: 's1', destination: 'Seville', allergenAck: ['soy'] });
    expect(blocked.status).toBe(409);
    expect(blocked.body.reason).toBe('HEAT_BLOCKED');
    const pickup = await order(app, { session: 's1', destination: 'Seville', pickup: true, allergenAck: ['soy'] });
    expect(pickup.status).toBe(201);
    expect(pickup.body.totalCents).toBe(590);
  });

  it('[SW-ALG-03] order with allergens and no acknowledgement is refused', async () => {
    const { app } = makeApp();
    await add(app, 's1', 'hz', 1);
    const r = await order(app, { session: 's1', destination: 'Berlin', allergenAck: [] });
    expect(r.status).toBe(409);
    expect(r.body).toEqual({ reason: 'ALLERGEN_ACK_REQUIRED', detail: 'milk, nuts' });
  });

  it('[SW-REC-02] batch recalled between add-to-cart and pay is refused at payment', async () => {
    const { app, db } = makeApp();
    await add(app, 's1', 'bl', 1);
    db.prepare("UPDATE batches SET recalled = 1 WHERE id = 'B-2250'").run();
    const r = await order(app, { session: 's1', destination: 'Berlin', allergenAck: ['soy'] });
    expect(r.status).toBe(409);
    expect(r.body).toEqual({ reason: 'RECALLED_BATCH', detail: 'B-2250' });
    expect((db.prepare('SELECT COUNT(*) AS n FROM orders').get() as { n: number }).n).toBe(0);
  });

  it('[SW-ARC-01] origin verification revoked after add-to-cart is refused at payment', async () => {
    const { app, db } = makeApp();
    await add(app, 's1', 'gh', 1);
    db.prepare("UPDATE origin_batches SET verified = 0 WHERE id = 'OB-GH-31'").run();
    const r = await order(app, { session: 's1', destination: 'Berlin', allergenAck: ['soy'] });
    expect(r.status).toBe(409);
    expect(r.body.reason).toBe('ORIGIN_UNVERIFIED');
  });
});
