import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, beforeEach } from 'vitest';
import { api } from '../src/api';
import { ProductPage } from '../src/screens/Product';
import { gh, hz, ec } from './fixtures';

vi.mock('../src/api', async (orig) => {
  const m = await orig<typeof import('../src/api')>();
  return { ...m, api: { ...m.api, product: vi.fn(), settings: vi.fn(), addToCart: vi.fn() } };
});
beforeEach(() => {
  vi.mocked(api.settings).mockResolvedValue({ regulatorRule: false });
  vi.mocked(api.addToCart).mockResolvedValue({ session: 's1', items: [], removed: [], totalCents: 0 });
});
const show = (p: typeof gh) => { vi.mocked(api.product).mockResolvedValue(p); return render(<ProductPage id={p.id} session="s1" />); };

it('[SW-ALG-02] allergen panel is visible on load and has no interactive control', async () => {
  show(hz);
  const panel = await screen.findByRole('region', { name: 'Allergens' });
  expect(panel).toBeVisible();
  expect(within(panel).getByText('Contains')).toBeInTheDocument();
  expect(within(panel).getByText('milk, nuts')).toBeInTheDocument();
  expect(within(panel).getByText('May contain')).toBeInTheDocument();
  expect(within(panel).getByText('soy')).toBeInTheDocument();
  expect(panel.querySelectorAll('button, a, input, details, summary, select')).toHaveLength(0);
});

it('[SW-ORI-03] origin journey shows the five steps in order', async () => {
  show(gh);
  const list = await screen.findByRole('list', { name: 'Origin journey' });
  expect(within(list).getAllByRole('listitem').map(li => li.textContent)).toEqual(
    ['Kuapa Kokoo co-op, Ghana', 'Fermentation, Kumasi', 'Factory, Zurich', 'Batch B-2231', 'Your box']);
});

it('[SW-ORI-04] verification 2026-11-02 shows "verified 2 Nov 2026"', async () => {
  show(gh);
  expect(await screen.findByText('Deforestation-free, verified 2 Nov 2026')).toBeInTheDocument();
});

it('[SW-REC-01] recalled product shows the badge and no add-to-cart button', async () => {
  show(ec);
  expect(await screen.findByText('Recalled · B-2207')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /add to cart/i })).toBeNull();
});

it('[SW-SHOP-03] add to cart sends the product to the session cart', async () => {
  const user = userEvent.setup();
  show(gh);
  await user.click(await screen.findByRole('button', { name: /add to cart/i }));
  expect(api.addToCart).toHaveBeenCalledWith('s1', 'gh', 1);
  expect(await screen.findByText(/Added to cart/)).toBeInTheDocument();
});

import { bl } from './fixtures';

it('[SW-ORI-05] blend shows the origin share bar only when the regulator rule is on', async () => {
  vi.mocked(api.settings).mockResolvedValue({ regulatorRule: true });
  show(bl);
  const bar = await screen.findByRole('img', { name: 'Cocoa origin share: Ghana 60%, Ecuador 40%' });
  expect(within(bar).getByText('Ghana 60%')).toBeInTheDocument();
});

it('[SW-ORI-05] with the regulator rule off the share bar is absent', async () => {
  show(bl);
  await screen.findByRole('region', { name: 'Allergens' });
  await new Promise(r => setTimeout(r, 20));
  expect(screen.queryByRole('img', { name: /origin share/ })).toBeNull();
});

it('[SW-ORI-05] single-origin bars never show the share bar', async () => {
  vi.mocked(api.settings).mockResolvedValue({ regulatorRule: true });
  show(gh);
  await screen.findByRole('region', { name: 'Allergens' });
  await new Promise(r => setTimeout(r, 20));
  expect(screen.queryByRole('img', { name: /origin share/ })).toBeNull();
});
