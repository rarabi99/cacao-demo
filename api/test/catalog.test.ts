import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { makeApp } from './helpers.js';
import type { Product } from '../src/types.js';

const list = async (app: ReturnType<typeof makeApp>['app'], q = '') => (await request(app).get('/api/products' + q)).body as Product[];

describe('catalog API', () => {
  it('[SW-SHOP-01] lists sellable products with every field', async () => {
    const { app } = makeApp();
    const products = await list(app);
    expect(products.map(p => p.id)).toEqual(['gh', 'hz', 'ec', 'bl']);
    const gh = products[0];
    expect(gh).toMatchObject({ id: 'gh', name: 'Ghana 72% dark', priceCents: 590, contains: ['soy'], mayContain: [], batch: 'B-2231', recalled: false });
    expect(gh.origin).toEqual({ steps: ['Kuapa Kokoo co-op, Ghana', 'Fermentation, Kumasi', 'Factory, Zurich', 'Batch B-2231', 'Your box'], verifiedAt: '2026-11-02' });
  });

  it('[SW-ALG-01] exclude=milk omits products that contain or may contain milk', async () => {
    const { app } = makeApp();
    expect((await list(app, '?exclude=milk')).map(p => p.id)).toEqual(['gh']);
    expect((await list(app, '?exclude=nuts,soy')).map(p => p.id)).toEqual(['ec']);
  });

  it('[SW-ORI-02] unverified product is absent from the catalog and its detail is 404', async () => {
    const { app } = makeApp();
    expect((await list(app)).some(p => p.id === 'md')).toBe(false);
    expect((await request(app).get('/api/products/md')).status).toBe(404);
  });

  it('[SW-REC-01] recalled product exposes recalled status and batch', async () => {
    const { app } = makeApp();
    const ec = (await request(app).get('/api/products/ec')).body as Product;
    expect(ec.recalled).toBe(true);
    expect(ec.batch).toBe('B-2207');
  });

  it('[SW-REC-04] a recall shows on the very next request', async () => {
    const { app, db } = makeApp();
    db.prepare("UPDATE batches SET recalled = 1 WHERE id = 'B-2231'").run();
    expect(((await request(app).get('/api/products/gh')).body as Product).recalled).toBe(true);
  });

  it('[SW-SHOP-01] unknown product is 404', async () => {
    const { app } = makeApp();
    expect((await request(app).get('/api/products/nope')).status).toBe(404);
  });
});

describe('regulator change', () => {
  it('[SW-ORI-05] blends return originShare summing to 100; single-origin bars do not', async () => {
    const { app } = makeApp();
    const bl = (await request(app).get('/api/products/bl')).body as Product;
    expect(bl.originShare).toEqual([{ country: 'Ghana', percent: 60 }, { country: 'Ecuador', percent: 40 }]);
    expect(bl.originShare!.reduce((s, x) => s + x.percent, 0)).toBe(100);
    const gh = (await request(app).get('/api/products/gh')).body as Product;
    expect(gh.originShare).toBeUndefined();
  });
});
