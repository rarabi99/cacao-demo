import { render, screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, beforeEach } from 'vitest';
import { api } from '../src/api';
import { Catalog } from '../src/screens/Catalog';
import { gh, hz, ec } from './fixtures';

vi.mock('../src/api', async (orig) => {
  const m = await orig<typeof import('../src/api')>();
  return { ...m, api: { ...m.api, products: vi.fn() } };
});
const products = vi.mocked(api.products);
beforeEach(() => { products.mockReset(); products.mockResolvedValue([gh, hz, ec]); });

it('[SW-SHOP-02] card shows name and EUR price and links to the product page', async () => {
  render(<Catalog />);
  const card = await screen.findByRole('link', { name: /Ghana 72% dark/ });
  expect(within(card).getByText('€5.90')).toBeInTheDocument();
  expect(card).toHaveAttribute('href', '#/p/gh');
});

it('[SW-ALG-04] contains [milk, nuts] + mayContain [soy] gives three badges, one marked "may"', async () => {
  render(<Catalog />);
  const card = await screen.findByRole('link', { name: /Hazelnut milk/ });
  const badges = within(card).getAllByTestId('allergen-badge');
  expect(badges.map(b => b.textContent)).toEqual(['milk', 'nuts', 'may: soy']);
  expect(badges.filter(b => b.dataset.kind === 'may')).toHaveLength(1);
});

it('[SW-REC-01] recalled product shows "Recalled · B-2207"', async () => {
  render(<Catalog />);
  const card = await screen.findByRole('link', { name: /Ecuador 85%/ });
  expect(within(card).getByText('Recalled · B-2207')).toBeInTheDocument();
});

it('[SW-ALG-01] allergen chips set the exclude list; no match shows how to clear the filter', async () => {
  const user = userEvent.setup();
  render(<Catalog />);
  await screen.findByRole('link', { name: /Ghana/ });
  products.mockResolvedValue([]);
  await user.click(screen.getByRole('button', { name: 'No milk' }));
  expect(products).toHaveBeenLastCalledWith(['milk']);
  expect(screen.getByRole('button', { name: 'No milk' })).toHaveAttribute('aria-pressed', 'true');
  await user.click(screen.getByRole('button', { name: 'No soy' }));
  expect(products).toHaveBeenLastCalledWith(['milk', 'soy']);
  expect(await screen.findByText(/No bars match/)).toBeInTheDocument();
  products.mockResolvedValue([gh]);
  await user.click(screen.getByRole('button', { name: 'Clear filter' }));
  expect(products).toHaveBeenLastCalledWith([]);
  expect(await screen.findByRole('link', { name: /Ghana/ })).toBeInTheDocument();
});

it('[SW-REC-04] catalog refreshes every 3 seconds', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  try {
    render(<Catalog />);
    await screen.findByRole('link', { name: /Ghana/ });
    const n = products.mock.calls.length;
    await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
    expect(products.mock.calls.length).toBe(n + 1);
  } finally { vi.useRealTimers(); }
});
