import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import { vi, beforeEach } from 'vitest';
import { parse } from 'yaml';
import { api } from '../src/api';
import { OVERLAY_IDS, unknownIds } from '../src/overlay/ids';
import { OverlayProvider } from '../src/overlay/Overlay';
import { Catalog } from '../src/screens/Catalog';
import { Checkout } from '../src/screens/Checkout';
import { gh, ec, cartWith, quote } from './fixtures';

vi.mock('../src/api', async (orig) => {
  const m = await orig<typeof import('../src/api')>();
  return { ...m, api: { ...m.api, products: vi.fn(), cart: vi.fn(), quote: vi.fn() } };
});
beforeEach(() => {
  localStorage.clear();
  vi.mocked(api.products).mockResolvedValue([gh, ec]);
  vi.mocked(api.cart).mockResolvedValue(cartWith([[gh, 1]]));
  vi.mocked(api.quote).mockResolvedValue(quote('Berlin', 18));
});

const chipsOf = (el: HTMLElement) => within(el).queryAllByTestId('req-chip').map(c => c.textContent);

it('[SW-ARC-04] overlay is off by default: no chips are rendered', async () => {
  render(<OverlayProvider><Catalog /></OverlayProvider>);
  await screen.findByRole('link', { name: /Ghana/ });
  expect(screen.queryAllByTestId('req-chip')).toHaveLength(0);
});

it('[SW-ARC-04] switched on, chips appear on mapped elements', async () => {
  render(<OverlayProvider initial><Catalog /></OverlayProvider>);
  const card = await screen.findByRole('link', { name: /Ecuador/ });
  expect(chipsOf(card)).toEqual(expect.arrayContaining(['SYS-REC-03', 'SW-REC-01', 'SYS-SHOP-01', 'SW-SHOP-02']));
  expect(chipsOf(screen.getByRole('group', { name: 'Allergen filter' }))).toEqual(['SYS-ALG-02', 'SW-ALG-01']);
});

it('[SW-ARC-04] heat banner carries its shipping requirement IDs', async () => {
  render(<OverlayProvider initial><Checkout session="s1" /></OverlayProvider>);
  const banner = await screen.findByRole('status', { name: 'Shipping' });
  expect(chipsOf(banner.parentElement!)).toEqual(expect.arrayContaining(['SYS-HEAT-03', 'SW-HEAT-04']));
});

it('[SW-ARC-05] every ID in the overlay map exists in the requirement source', () => {
  const dir = resolve(__dirname, '../../xaltriq/source');
  const known = new Set(['stk', 'sys', 'sw', 'live-change'].flatMap(f =>
    (parse(readFileSync(resolve(dir, `${f}.yaml`), 'utf8')) as { id: string }[]).map(r => r.id)));
  expect(known.size).toBeGreaterThan(50);
  expect(unknownIds(OVERLAY_IDS, known)).toEqual([]);
  expect(unknownIds({ ...OVERLAY_IDS, bogus: ['SW-NOPE-99'] }, known)).toEqual(['bogus: SW-NOPE-99']);
});
