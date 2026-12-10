import type { Db } from './db.js';

// Demo baseline. Implements: SW-ARC-07
const PRODUCTS = [
  { id: 'gh', name: 'Ghana 72% dark', price: 590, contains: ['soy'], may: [], farm: 'Kuapa Kokoo co-op, Ghana', ferm: 'Fermentation, Kumasi', batch: 'B-2231', recalled: 0,
    origins: [{ id: 'OB-GH-31', country: 'Ghana', share: 100, verified: 1, at: '2026-11-02' }] },
  { id: 'hz', name: 'Hazelnut milk 45%', price: 690, contains: ['milk', 'nuts'], may: ['soy'], farm: 'Fortaleza farms, Ecuador', ferm: 'Fermentation, Guayaquil', batch: 'B-2244', recalled: 0,
    origins: [{ id: 'OB-EC-44', country: 'Ecuador', share: 100, verified: 1, at: '2026-10-28' }] },
  { id: 'ec', name: 'Ecuador 85% intense', price: 650, contains: [], may: ['milk'], farm: 'Esmeraldas co-op, Ecuador', ferm: 'Fermentation, Quito', batch: 'B-2207', recalled: 1,
    origins: [{ id: 'OB-EC-07', country: 'Ecuador', share: 100, verified: 1, at: '2026-10-15' }] },
  { id: 'bl', name: 'House blend 70%', price: 620, contains: ['soy'], may: ['milk', 'nuts'], farm: 'Ghana and Ecuador farms', ferm: 'Fermentation, two sites', batch: 'B-2250', recalled: 0,
    origins: [{ id: 'OB-GH-50', country: 'Ghana', share: 60, verified: 1, at: '2026-11-04' }, { id: 'OB-EC-50', country: 'Ecuador', share: 40, verified: 1, at: '2026-11-01' }] },
  { id: 'md', name: 'Madagascar 68%', price: 640, contains: [], may: ['nuts'], farm: 'Sambirano valley farms, Madagascar', ferm: 'Fermentation, Ambanja', batch: 'B-2260', recalled: 0,
    origins: [{ id: 'OB-MD-60', country: 'Madagascar', share: 100, verified: 0, at: null }] },
];
const FORECASTS: [string, number][] = [['Seville', 34], ['Berlin', 18], ['Lisbon', 29]];

export function seed(db: Db): void {
  const p = db.prepare('INSERT INTO products VALUES (?,?,?,?,?,?,?,?,?)');
  const b = db.prepare('INSERT INTO batches VALUES (?,?,?)');
  const o = db.prepare('INSERT INTO origin_batches VALUES (?,?,?,?,?,?)');
  PRODUCTS.forEach((x, i) => {
    p.run(x.id, i, x.name, x.price, JSON.stringify(x.contains), JSON.stringify(x.may), x.farm, x.ferm, 'Factory, Zurich');
    b.run(x.batch, x.id, x.recalled);
    for (const ob of x.origins) o.run(ob.id, x.batch, ob.country, ob.share, ob.verified, ob.at);
  });
  const f = db.prepare('INSERT INTO forecasts VALUES (?,?)');
  for (const [d, t] of FORECASTS) f.run(d, t);
  db.prepare("INSERT INTO settings VALUES ('regulatorRule', 'off')").run();
}
