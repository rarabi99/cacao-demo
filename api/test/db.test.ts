import { describe, it, expect } from 'vitest';
import { openDb, resetDb } from '../src/db/db.js';

const ids = (db: ReturnType<typeof openDb>) =>
  (db.prepare('SELECT id FROM products ORDER BY sort').all() as { id: string }[]).map(r => r.id);

describe('database', () => {
  it('[SW-ARC-07] seed contains exactly the five demo products', () => {
    const db = openDb(); resetDb(db);
    expect(ids(db)).toEqual(['gh', 'hz', 'ec', 'bl', 'md']);
  });

  it('[SW-ARC-07] reset restores seed baseline', () => {
    const db = openDb(); resetDb(db);
    db.prepare("UPDATE batches SET recalled = 0 WHERE id = 'B-2207'").run();
    db.prepare("UPDATE forecasts SET temp_c = 12 WHERE destination = 'Seville'").run();
    db.prepare("INSERT INTO carts (session) VALUES ('s1')").run();
    db.prepare("INSERT INTO cart_items (session, product_id, qty) VALUES ('s1', 'gh', 2)").run();
    resetDb(db);
    expect((db.prepare("SELECT recalled FROM batches WHERE id = 'B-2207'").get() as { recalled: number }).recalled).toBe(1);
    expect((db.prepare("SELECT temp_c FROM forecasts WHERE destination = 'Seville'").get() as { temp_c: number }).temp_c).toBe(34);
    expect((db.prepare('SELECT COUNT(*) AS n FROM cart_items').get() as { n: number }).n).toBe(0);
    expect((db.prepare('SELECT COUNT(*) AS n FROM carts').get() as { n: number }).n).toBe(0);
  });

  it('[SW-ARC-07] seed forecasts and unverified origin match the baseline', () => {
    const db = openDb(); resetDb(db);
    const f = db.prepare('SELECT destination, temp_c FROM forecasts ORDER BY destination').all();
    expect(f).toEqual([{ destination: 'Berlin', temp_c: 18 }, { destination: 'Lisbon', temp_c: 29 }, { destination: 'Seville', temp_c: 34 }]);
    const md = db.prepare("SELECT verified FROM origin_batches ob JOIN batches b ON b.id = ob.batch_id WHERE b.product_id = 'md'").all() as { verified: number }[];
    expect(md.map(r => r.verified)).toEqual([0]);
  });
});
