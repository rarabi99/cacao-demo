import type { Product, Cart, ShippingQuote, Reason } from '../../api/src/types';
export type { Product, Cart, ShippingQuote, Reason };

export class ApiError extends Error {
  constructor(public status: number, public reason: Reason | string, public detail?: string) { super(reason); }
}

async function call<T>(method: string, url: string, body?: unknown, token?: string): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.reason ?? 'ERROR', data.detail);
  return data as T;
}

export const DESTINATIONS = ['Berlin', 'Lisbon', 'Seville'] as const;

export const api = {
  products: (exclude: string[] = []) => call<Product[]>('GET', '/api/products' + (exclude.length ? `?exclude=${exclude.join(',')}` : '')),
  product: (id: string) => call<Product>('GET', `/api/products/${encodeURIComponent(id)}`),
  settings: () => call<{ regulatorRule: boolean }>('GET', '/api/settings'),
  cart: (session: string) => call<Cart>('GET', `/api/cart/${session}`),
  addToCart: (session: string, productId: string, qty = 1) => call<Cart>('POST', `/api/cart/${session}/items`, { productId, qty }),
  setQty: (session: string, productId: string, qty: number) => call<Cart>('PATCH', `/api/cart/${session}/items/${productId}`, { qty }),
  removeItem: (session: string, productId: string) => call<Cart>('DELETE', `/api/cart/${session}/items/${productId}`),
  quote: (destination: string) => call<ShippingQuote>('POST', '/api/shipping/quote', { destination }),
  placeOrder: (o: { session: string; destination: string; pickup: boolean; allergenAck: string[] }) =>
    call<{ orderNo: string; totalCents: number }>('POST', '/api/orders', o),
  presenter: {
    login: (passcode: string) => call<{ token: string }>('POST', '/api/presenter/login', { passcode }),
    state: (t: string) => call<PresenterState>('GET', '/api/presenter/state', undefined, t),
    forecast: (t: string, destination: string, tempC: number) => call('PUT', '/api/presenter/forecast', { destination, tempC }, t),
    recall: (t: string, batch: string, recalled: boolean) => call('PUT', `/api/presenter/recall/${batch}`, { recalled }, t),
    regulator: (t: string, on: boolean) => call('PUT', '/api/presenter/regulator', { on }, t),
    reset: (t: string) => call('POST', '/api/presenter/reset', undefined, t),
  },
};

export interface PresenterState {
  forecasts: { destination: string; tempC: number }[];
  batches: { batch: string; productId: string; name: string; recalled: boolean }[];
  regulatorRule: boolean;
}
