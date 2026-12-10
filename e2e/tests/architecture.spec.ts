import { test, expect } from '@playwright/test';
import { resetDemo, addToCart, unlockPresenter, recall } from './helpers';

test.beforeEach(async ({ request }) => { await resetDemo(request); });

test('[SYS-ARC-01] rules are enforced by the server, not only the screen', async ({ request }) => {
  const s = 'direct-api';
  expect((await request.post(`/api/cart/${s}/items`, { data: { productId: 'ec', qty: 1 } })).status()).toBe(409);
  await request.post(`/api/cart/${s}/items`, { data: { productId: 'hz', qty: 1 } });
  const noAck = await request.post('/api/orders', { data: { session: s, destination: 'Berlin', allergenAck: [] } });
  expect((await noAck.json()).reason).toBe('ALLERGEN_ACK_REQUIRED');
  const hot = await request.post('/api/orders', { data: { session: s, destination: 'Seville', allergenAck: ['milk', 'nuts'] } });
  expect((await hot.json()).reason).toBe('HEAT_BLOCKED');
  expect((await request.post('/api/cart/x/items', { data: { productId: 'md', qty: 1 } })).status()).toBe(404);
});

test('[SYS-ARC-02] the shop calls no outside service while shopping', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', r => { if (new URL(r.url()).hostname !== 'localhost') outside.push(r.url()); });
  await addToCart(page, 'gh');
  await page.goto('/#/cart');
  await page.getByLabel('Deliver to').selectOption('Lisbon');
  await page.getByRole('checkbox', { name: /contains soy/ }).check();
  await page.getByRole('button', { name: /^Pay/ }).click();
  await expect(page.getByText(/is confirmed/)).toBeVisible();
  expect(outside).toEqual([]);
});

test('[SYS-ARC-03] the presenter panel needs the passcode', async ({ page, request }) => {
  await page.goto('/#/presenter');
  await page.getByLabel('Passcode').fill('wrong');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('alert')).toHaveText('Wrong passcode');
  await expect(page.getByRole('heading', { name: /Presenter panel/ })).toHaveCount(0);
  expect((await request.put('/api/presenter/recall/B-2231', { data: { recalled: true } })).status()).toBe(401);
  await unlockPresenter(page);
});

test('[SYS-ARC-04] requirement IDs appear on screen only when switched on', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a.card').first()).toBeVisible();
  await expect(page.getByTestId('req-chip')).toHaveCount(0);
  await unlockPresenter(page);
  await page.getByRole('switch', { name: 'Requirement-ID overlay' }).click();
  await page.goto('/');
  const ec = page.getByRole('link', { name: /Ecuador 85%/ });
  await expect(ec.getByTestId('req-chip').filter({ hasText: 'SYS-REC-03' })).toBeVisible();
  await page.goto('/#/presenter');
  await page.getByRole('switch', { name: 'Requirement-ID overlay' }).click();
  await page.goto('/');
  await expect(page.locator('a.card').first()).toBeVisible();
  await expect(page.getByTestId('req-chip')).toHaveCount(0);
});

test('[SYS-ARC-05] reset restores the demo baseline', async ({ page, request }) => {
  const t = await resetDemo(request);
  await recall(request, t, 'B-2207', false);
  await addToCart(page, 'gh');
  await unlockPresenter(page);
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await expect(page.getByText('Demo data reset')).toBeVisible();
  await expect(page.getByRole('switch', { name: /Recall B-2207/ })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByLabel('Seville forecast')).toHaveValue('34');
  await page.goto('/#/cart');
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
});
