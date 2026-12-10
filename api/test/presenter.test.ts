import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { openDb, resetDb } from '../src/db/db.js';
import { createApp } from '../src/server.js';
import { makeApp } from './helpers.js';

const login = async (app: any, passcode = 'cocoa-demo') => (await request(app).post('/api/presenter/login').send({ passcode })).body.token as string | undefined;
const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

describe('presenter API', () => {
  it('[SW-ARC-03] presenter endpoints refuse requests without a valid token', async () => {
    const { app } = makeApp();
    expect((await request(app).put('/api/presenter/recall/B-2231').send({ recalled: true })).status).toBe(401);
    expect((await request(app).put('/api/presenter/recall/B-2231').set(auth('nope')).send({ recalled: true })).status).toBe(401);
    expect((await request(app).get('/api/presenter/state')).status).toBe(401);
    expect((await request(app).post('/api/presenter/reset')).status).toBe(401);
    const t = (await login(app))!;
    expect((await request(app).put('/api/presenter/recall/B-2231').set(auth(t)).send({ recalled: true })).status).toBe(200);
  });

  it('[SW-ARC-03] wrong passcode issues no token', async () => {
    const { app } = makeApp();
    const r = await request(app).post('/api/presenter/login').send({ passcode: 'guess' });
    expect(r.status).toBe(401);
    expect(r.body.token).toBeUndefined();
  });

  it('[SW-ARC-06] setting 35 °C makes the next quote blocked; recall shows on the product', async () => {
    const { app } = makeApp();
    const t = (await login(app))!;
    expect((await request(app).put('/api/presenter/forecast').set(auth(t)).send({ destination: 'Berlin', tempC: 35 })).status).toBe(200);
    expect((await request(app).post('/api/shipping/quote').send({ destination: 'Berlin' })).body.condition).toBe('blocked');
    await request(app).put('/api/presenter/recall/B-2231').set(auth(t)).send({ recalled: true });
    expect((await request(app).get('/api/products/gh')).body.recalled).toBe(true);
    await request(app).put('/api/presenter/recall/B-2231').set(auth(t)).send({ recalled: false });
    expect((await request(app).get('/api/products/gh')).body.recalled).toBe(false);
  });

  it('[SW-ARC-06] forecast outside 10–40 °C, unknown destination or batch is refused', async () => {
    const { app } = makeApp();
    const t = (await login(app))!;
    for (const body of [{ destination: 'Berlin', tempC: 9 }, { destination: 'Berlin', tempC: 41 }, { destination: 'Berlin', tempC: '30' }, { destination: 'Atlantis', tempC: 20 }])
      expect((await request(app).put('/api/presenter/forecast').set(auth(t)).send(body)).status, JSON.stringify(body)).toBe(400);
    expect((await request(app).put('/api/presenter/recall/B-9999').set(auth(t)).send({ recalled: true })).status).toBe(404);
    expect((await request(app).put('/api/presenter/recall/B-2231').set(auth(t)).send({ recalled: 'yes' })).status).toBe(400);
  });

  it('[SW-ARC-06] presenter state lists batches and forecasts', async () => {
    const { app } = makeApp();
    const t = (await login(app))!;
    const s = (await request(app).get('/api/presenter/state').set(auth(t))).body;
    expect(s.forecasts).toEqual([{ destination: 'Berlin', tempC: 18 }, { destination: 'Lisbon', tempC: 29 }, { destination: 'Seville', tempC: 34 }]);
    expect(s.batches.find((b: any) => b.batch === 'B-2207')).toEqual({ batch: 'B-2207', productId: 'ec', name: 'Ecuador 85% intense', recalled: true });
    expect(s.regulatorRule).toBe(false);
  });

  it('[SW-ARC-07] reset endpoint restores the seed baseline; token stays valid', async () => {
    const { app } = makeApp();
    const before = (await request(app).get('/api/products')).body;
    const t = (await login(app))!;
    await request(app).put('/api/presenter/recall/B-2231').set(auth(t)).send({ recalled: true });
    await request(app).put('/api/presenter/forecast').set(auth(t)).send({ destination: 'Seville', tempC: 12 });
    await request(app).post('/api/cart/s1/items').send({ productId: 'hz', qty: 1 });
    expect((await request(app).post('/api/presenter/reset').set(auth(t))).status).toBe(200);
    expect((await request(app).get('/api/products')).body).toEqual(before);
    expect((await request(app).post('/api/shipping/quote').send({ destination: 'Seville' })).body.tempC).toBe(34);
    expect((await request(app).get('/api/cart/s1')).body.items).toEqual([]);
    expect((await request(app).get('/api/presenter/state').set(auth(t))).status).toBe(200);
  });

  it('[SW-ARC-03] token from a previous service instance is refused', async () => {
    const db = openDb(); resetDb(db);
    const t = (await login(createApp(db)))!;
    const restarted = createApp(db);
    expect((await request(restarted).get('/api/presenter/state').set(auth(t))).status).toBe(401);
  });

  it('[SW-ARC-03] configured passcode replaces the development default', async () => {
    const db = openDb(); resetDb(db);
    const app = createApp(db, { passcode: 'secret-1' });
    expect(await login(app, 'cocoa-demo')).toBeUndefined();
    expect(await login(app, 'secret-1')).toMatch(/^[a-f0-9]{64}$/);
  });

  it('[SW-ORI-05] regulator rule can be switched on and is public in settings', async () => {
    const { app } = makeApp();
    expect((await request(app).get('/api/settings')).body).toEqual({ regulatorRule: false });
    const t = (await login(app))!;
    await request(app).put('/api/presenter/regulator').set(auth(t)).send({ on: true });
    expect((await request(app).get('/api/settings')).body).toEqual({ regulatorRule: true });
  });
});
