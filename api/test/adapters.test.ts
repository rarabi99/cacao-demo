import { describe, it, expect } from 'vitest';
import { openDb, resetDb } from '../src/db/db.js';
import { SimWeather, SimOrigin } from '../src/adapters/sim.js';

describe('simulated adapters', () => {
  const db = openDb(); resetDb(db);

  it('[SW-ARC-02] simulated weather reads the forecast from the database', () => {
    const w = new SimWeather(db);
    expect(w.forecast('Seville')).toBe(34);
    expect(w.forecast('Atlantis')).toBeUndefined();
  });

  it('[SW-ARC-02] simulated origin registry reads verification per origin batch', () => {
    const o = new SimOrigin(db);
    expect(o.originsOf('B-2260')).toEqual([{ id: 'OB-MD-60', country: 'Madagascar', sharePercent: 100, verified: false, verifiedAt: null }]);
    expect(o.originsOf('B-2250').map(x => [x.country, x.sharePercent, x.verified])).toEqual([['Ghana', 60, true], ['Ecuador', 40, true]]);
  });

  it('[SW-ARC-02] no outbound network is possible during tests', () => {
    expect(() => fetch('https://example.com')).toThrow('Outbound network call attempted');
  });
});
