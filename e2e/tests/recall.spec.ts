import { test, expect } from '@playwright/test';
import { resetDemo, addToCart, recall } from './helpers';

test('[SYS-REC-01] a recalled batch stops selling within 5 seconds', async ({ page, request }) => {
  const t = await resetDemo(request);
  await page.goto('/');
  const card = page.getByRole('link', { name: /Ghana 72% dark/ });
  await expect(card).toContainText('Deforestation-free');
  // a second tablet already has the bar in its cart and pays right after the recall
  await request.post('/api/cart/other-tablet/items', { data: { productId: 'gh', qty: 1 } });
  const started = Date.now();
  await recall(request, t, 'B-2231');
  const order = await request.post('/api/orders', { data: { session: 'other-tablet', destination: 'Berlin', allergenAck: ['soy'] } });
  expect(order.status()).toBe(409);
  expect(await order.json()).toEqual({ reason: 'RECALLED_BATCH', detail: 'B-2231' });
  await expect(card).toContainText('Recalled · B-2231', { timeout: 5000 });
  expect(Date.now() - started).toBeLessThan(5000);
});

test('[SYS-REC-02] recalled items are removed from carts with a notice', async ({ page, request }) => {
  const t = await resetDemo(request);
  await addToCart(page, 'hz');
  await addToCart(page, 'bl');
  await page.goto('/#/cart');
  await expect(page.getByRole('button', { name: /^Pay/ })).toContainText('€13.10');
  await recall(request, t, 'B-2250');
  await expect(page.getByText('House blend 70% was removed: batch B-2250 was recalled.')).toBeVisible({ timeout: 5000 });
  await expect(page.getByRole('button', { name: /^Pay/ })).toContainText('€6.90');
});

test('[SYS-REC-03] the product shows its recall status and cannot be added', async ({ page, request }) => {
  await resetDemo(request);
  await page.goto('/');
  await expect(page.getByRole('link', { name: /Ecuador 85%/ })).toContainText('Recalled · B-2207');
  await page.goto('/#/p/ec');
  await expect(page.getByText('Recalled · B-2207')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add to cart' })).toHaveCount(0);
});
