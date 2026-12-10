import type { Product, Cart, ShippingQuote } from '../src/api';

const origin = (b: string) => ({ steps: ['Kuapa Kokoo co-op, Ghana', 'Fermentation, Kumasi', 'Factory, Zurich', `Batch ${b}`, 'Your box'], verifiedAt: '2026-11-02' });
export const gh: Product = { id: 'gh', name: 'Ghana 72% dark', priceCents: 590, contains: ['soy'], mayContain: [], batch: 'B-2231', recalled: false, origin: origin('B-2231') };
export const hz: Product = { id: 'hz', name: 'Hazelnut milk 45%', priceCents: 690, contains: ['milk', 'nuts'], mayContain: ['soy'], batch: 'B-2244', recalled: false, origin: origin('B-2244') };
export const ec: Product = { id: 'ec', name: 'Ecuador 85% intense', priceCents: 650, contains: [], mayContain: ['milk'], batch: 'B-2207', recalled: true, origin: origin('B-2207') };
export const bl: Product = { id: 'bl', name: 'House blend 70%', priceCents: 620, contains: ['soy'], mayContain: ['milk', 'nuts'], batch: 'B-2250', recalled: false, origin: origin('B-2250'),
  originShare: [{ country: 'Ghana', percent: 60 }, { country: 'Ecuador', percent: 40 }] };

export const cartWith = (lines: [Product, number][], removed: Cart['removed'] = []): Cart => ({
  session: 's1', removed,
  items: lines.map(([p, qty]) => ({ productId: p.id, name: p.name, qty, priceCents: p.priceCents, contains: p.contains, mayContain: p.mayContain })),
  totalCents: lines.reduce((s, [p, q]) => s + p.priceCents * q, 0),
});

export const quote = (destination: string, tempC: number): ShippingQuote => {
  const condition = tempC > 32 ? 'blocked' : tempC > 25 ? 'insulated' : 'standard';
  return { destination, tempC, condition, surchargeCents: condition === 'insulated' ? 350 : 0, alternatives: condition === 'blocked' ? ['other-date', 'pickup'] : [] };
};
