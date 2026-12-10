import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, beforeEach } from 'vitest';
import { api, ApiError } from '../src/api';
import { Checkout } from '../src/screens/Checkout';
import { gh, hz, bl, cartWith, quote } from './fixtures';

vi.mock('../src/api', async (orig) => {
  const m = await orig<typeof import('../src/api')>();
  return { ...m, api: { ...m.api, cart: vi.fn(), quote: vi.fn(), placeOrder: vi.fn(), setQty: vi.fn(), removeItem: vi.fn() } };
});
const temps: Record<string, number> = { Berlin: 18, Lisbon: 30, Seville: 34 };
beforeEach(() => {
  vi.mocked(api.cart).mockResolvedValue(cartWith([[gh, 2]]));
  vi.mocked(api.quote).mockImplementation(async d => quote(d, temps[d]));
  vi.mocked(api.placeOrder).mockReset();
});

it('[SW-HEAT-04] banner shows condition, temperature and surcharge above the pay button', async () => {
  const user = userEvent.setup();
  render(<Checkout session="s1" />);
  await user.selectOptions(await screen.findByLabelText('Deliver to'), 'Lisbon');
  const banner = await screen.findByRole('status', { name: 'Shipping' });
  expect(banner).toHaveTextContent('Insulated packaging');
  expect(banner).toHaveTextContent('30 °C');
  expect(banner).toHaveTextContent('+€3.50');
  const pay = screen.getByRole('button', { name: /^Pay/ });
  expect(banner.compareDocumentPosition(pay) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(pay).toHaveTextContent('€15.30');
});

it('[SW-HEAT-02] blocked destination disables delivery and offers store pickup', async () => {
  const user = userEvent.setup();
  render(<Checkout session="s1" />);
  await user.selectOptions(await screen.findByLabelText('Deliver to'), 'Seville');
  expect(await screen.findByRole('status', { name: 'Shipping' })).toHaveTextContent('Too hot to ship');
  await user.click(screen.getByRole('checkbox', { name: /contains soy/i }));
  expect(screen.getByRole('button', { name: /^Pay/ })).toBeDisabled();
  await user.click(screen.getByRole('checkbox', { name: /store pickup/i }));
  expect(screen.getByRole('button', { name: /^Pay/ })).toBeEnabled();
});

it('[SW-ALG-03] pay stays disabled until every declared allergen is acknowledged', async () => {
  const user = userEvent.setup();
  vi.mocked(api.cart).mockResolvedValue(cartWith([[hz, 1]]));
  vi.mocked(api.placeOrder).mockResolvedValue({ orderNo: 'CT-10001', totalCents: 690 });
  render(<Checkout session="s1" />);
  const pay = await screen.findByRole('button', { name: /^Pay/ });
  expect(pay).toBeDisabled();
  await user.click(screen.getByRole('checkbox', { name: /contains milk/i }));
  expect(pay).toBeDisabled();
  await user.click(screen.getByRole('checkbox', { name: /contains nuts/i }));
  expect(pay).toBeEnabled();
  await user.click(pay);
  expect(api.placeOrder).toHaveBeenCalledWith({ session: 's1', destination: 'Berlin', pickup: false, allergenAck: ['milk', 'nuts'] });
  expect(await screen.findByText(/CT-10001/)).toBeInTheDocument();
});

it('[SW-REC-03] removed recalled item shows a notice on the line', async () => {
  vi.mocked(api.cart).mockResolvedValue(cartWith([[gh, 1]], [{ productId: 'bl', name: bl.name, reason: 'RECALLED_BATCH', detail: 'B-2250' }]));
  render(<Checkout session="s1" />);
  expect(await screen.findByText(/House blend 70% was removed: batch B-2250 was recalled/)).toBeInTheDocument();
});

it('[SW-ALG-04] checkout lines show allergen badges', async () => {
  vi.mocked(api.cart).mockResolvedValue(cartWith([[hz, 1]]));
  render(<Checkout session="s1" />);
  const line = await screen.findByRole('listitem', { name: /Hazelnut milk/ });
  expect(within(line).getAllByTestId('allergen-badge').map(b => b.textContent)).toEqual(['milk', 'nuts', 'may: soy']);
});

it('[SW-REC-02] refusal at payment is explained and the cart refreshed', async () => {
  const user = userEvent.setup();
  vi.mocked(api.placeOrder).mockRejectedValue(new ApiError(409, 'RECALLED_BATCH', 'B-2231'));
  render(<Checkout session="s1" />);
  await user.click(await screen.findByRole('checkbox', { name: /contains soy/i }));
  const calls = vi.mocked(api.cart).mock.calls.length;
  await user.click(screen.getByRole('button', { name: /^Pay/ }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Batch B-2231 was recalled');
  expect(vi.mocked(api.cart).mock.calls.length).toBeGreaterThan(calls);
});
