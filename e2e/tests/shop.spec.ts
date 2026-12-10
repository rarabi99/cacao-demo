import { test, expect } from '@playwright/test';
import { resetDemo, addToCart, unlockPresenter } from './helpers';

test.beforeEach(async ({ request }) => { await resetDemo(request); });

test('[SYS-SHOP-01] catalog shows the bars with name and price', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('a.card');
  await expect(cards).toHaveCount(4);
  await expect(page.getByRole('link', { name: /Ghana 72% dark, €5\.90/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /House blend 70%, €6\.20/ })).toBeVisible();
});

test('[SYS-SHOP-02] shopper adds, changes and removes cart items', async ({ page }) => {
  await addToCart(page, 'gh', 2);
  await addToCart(page, 'hz');
  await page.getByRole('link', { name: /Cart, 3 items/ }).click();
  await expect(page.getByRole('button', { name: /^Pay/ })).toContainText('€18.70');
  await page.getByRole('button', { name: 'One less Ghana 72% dark' }).click();
  await expect(page.getByRole('button', { name: /^Pay/ })).toContainText('€12.80');
  await page.getByRole('button', { name: 'Remove Hazelnut milk 45%' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expect(page.getByRole('button', { name: /^Pay/ })).toContainText('€5.90');
});

test('[SYS-SHOP-03] checkout with simulated payment returns an order number', async ({ page }) => {
  await addToCart(page, 'gh');
  await page.goto('/#/cart');
  await expect(page.getByText(/card/i).filter({ hasText: 'no card details' })).toBeVisible();
  await expect(page.locator('input[autocomplete^="cc-"], input[name*="card" i]')).toHaveCount(0);
  await page.getByRole('checkbox', { name: /contains soy/ }).check();
  await page.getByRole('button', { name: /^Pay/ }).click();
  await expect(page.getByText(/Order CT-\d{5} is confirmed/)).toBeVisible();
});

test('[SYS-SHOP-04] [SW-SHOP-05] every screen fits the tablet with 44 px touch targets', async ({ page }) => {
  await addToCart(page, 'hz');
  const check = async (where: string) => {
    await page.waitForLoadState('networkidle');
    const r = await page.evaluate(() => {
      const small: string[] = [];
      for (const el of document.querySelectorAll<HTMLElement>('button, a, input, select')) {
        const target = (el instanceof HTMLInputElement && el.type === 'checkbox' && el.closest('label')) || el;
        const b = target.getBoundingClientRect();
        if (b.width === 0 && b.height === 0) continue;
        if (b.width < 44 || b.height < 44) small.push(`${el.tagName} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(b.width)}x${Math.round(b.height)}`);
      }
      return { small, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    expect(r.small, `small targets on ${where}`).toEqual([]);
    expect(r.overflow, `horizontal scroll on ${where}`).toBeLessThanOrEqual(0);
  };
  await page.goto('/'); await expect(page.locator('a.card').first()).toBeVisible(); await check('catalog');
  await page.goto('/#/p/bl'); await expect(page.getByRole('region', { name: 'Allergens' })).toBeVisible(); await check('product');
  await page.goto('/#/cart'); await expect(page.getByRole('button', { name: /^Pay/ })).toBeVisible(); await check('cart');
  await page.getByLabel('Deliver to').selectOption('Seville'); await expect(page.getByText('Too hot to ship')).toBeVisible(); await check('cart, blocked');
  await unlockPresenter(page); await check('presenter');
});
