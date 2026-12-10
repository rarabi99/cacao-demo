import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { makeApp } from './helpers.js';
import type { Cart, ShippingQuote } from '../src/types.js';

const add = (app: any, s: string, productId: string, qty: number) => request(app).post(`/api/cart/${s}/items`).send({ productId, qty });

describe('cart API', () => {
  it('[SW-SHOP-03] add, change and remove items with recalculated total', async () => {
    const { app } = makeApp();
    let r = await add(app, 's1', 'gh', 2);
    expect(r.status).toBe(200);
    expect((r.body as Cart).totalCents).toBe(1180);
    r = await add(app, 's1', 'hz', 1);
    expect((r.body as Cart).totalCents).toBe(1870);
    r = await request(app).patch('/api/cart/s1/items/gh').send({ qty: 1 });
    expect((r.body as Cart).totalCents).toBe(1280);
    r = await request(app).delete('/api/cart/s1/items/hz');
    expect((r.body as Cart).items.map(i => i.productId)).toEqual(['gh']);
    expect((r.body as Cart).totalCents).toBe(590);
  });

  it('[SW-SHOP-03] unknown session returns an empty cart', async () => {
    const { app } = makeApp();
    const r = await request(app).get('/api/cart/never-seen');
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ session: 'never-seen', items: [], removed: [], totalCents: 0 });
  });

  it('[SW-SHOP-03] invalid quantities and session ids are refused with 400', async () => {
    const { app } = makeApp();
    for (const qty of [0, -1, 1.5, 21, '2', null]) {
      const r = await add(app, 's1', 'gh', qty as number);
      expect(r.status, `qty ${qty}`).toBe(400);
      expect(r.body.reason).toBe('INVALID_REQUEST');
    }
    await add(app, 's1', 'gh', 15);
    expect((await add(app, 's1', 'gh', 6)).status).toBe(400);
    expect((await request(app).get('/api/cart/' + 'x'.repeat(65))).status).toBe(400);
    expect((await add(app, 's1', 'md', 1)).status).toBe(404);
  });

  it('[SW-REC-02] adding an item from a recalled batch is refused', async () => {
    const { app } = makeApp();
    const r = await add(app, 's1', 'ec', 1);
    expect(r.status).toBe(409);
    expect(r.body).toEqual({ reason: 'RECALLED_BATCH', detail: 'B-2207' });
  });

  it('[SW-REC-03] recalled cart items are removed with a notice and excluded from the total', async () => {
    const { app, db } = makeApp();
    await add(app, 's1', 'hz', 1);
    await add(app, 's1', 'bl', 1);
    db.prepare("UPDATE batches SET recalled = 1 WHERE id = 'B-2250'").run();
    const c = (await request(app).get('/api/cart/s1')).body as Cart;
    expect(c.totalCents).toBe(690);
    expect(c.items.map(i => i.productId)).toEqual(['hz']);
    expect(c.removed).toEqual([{ productId: 'bl', name: 'House blend 70%', reason: 'RECALLED_BATCH', detail: 'B-2250' }]);
  });
});

describe('recall notices', () => {
  it('[SW-REC-03] the removed notice is reported on every read, not only the first', async () => {
    const { app, db } = makeApp();
    await add(app, 's1', 'hz', 1);
    await add(app, 's1', 'bl', 1);
    db.prepare("UPDATE batches SET recalled = 1 WHERE id = 'B-2250'").run();
    await request(app).get('/api/cart/s1'); // e.g. the header's cart counter polls first
    const c = (await request(app).get('/api/cart/s1')).body as Cart;
    expect(c.removed).toEqual([{ productId: 'bl', name: 'House blend 70%', reason: 'RECALLED_BATCH', detail: 'B-2250' }]);
    expect(c.totalCents).toBe(690);
    const o = await request(app).post('/api/orders').send({ session: 's1', destination: 'Berlin', allergenAck: ['milk', 'nuts'] });
    expect(o.status).toBe(201);
    expect(o.body.totalCents).toBe(690);
    expect((await request(app).get('/api/cart/s1')).body.removed).toEqual([]);
  });
});

describe('shipping quote', () => {
  it('[SW-HEAT-02] Seville at 34 °C is blocked with alternatives', async () => {
    const { app } = makeApp();
    const q = (await request(app).post('/api/shipping/quote').send({ destination: 'Seville' })).body as ShippingQuote;
    expect(q).toEqual({ destination: 'Seville', condition: 'blocked', tempC: 34, surchargeCents: 0, alternatives: ['other-date', 'pickup'] });
  });

  it('[SW-HEAT-03] Lisbon at 29 °C is insulated with a 350 cent surcharge', async () => {
    const { app } = makeApp();
    const q = (await request(app).post('/api/shipping/quote').send({ destination: 'Lisbon' })).body as ShippingQuote;
    expect(q).toMatchObject({ condition: 'insulated', tempC: 29, surchargeCents: 350, alternatives: [] });
  });

  it('[SW-HEAT-01] unknown destination is refused with 400', async () => {
    const { app } = makeApp();
    expect((await request(app).post('/api/shipping/quote').send({ destination: 'Atlantis' })).status).toBe(400);
  });
});
