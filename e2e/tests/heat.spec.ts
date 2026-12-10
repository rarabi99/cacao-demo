import { test, expect } from '@playwright/test';
import { resetDemo, addToCart, setForecast } from './helpers';

test.beforeEach(async ({ request }) => { await resetDemo(request); });

test('[SYS-HEAT-01] above 25 °C the order ships insulated for €3.50 more', async ({ page }) => {
  await addToCart(page, 'gh', 2);
  await page.goto('/#/cart');
  await page.getByLabel('Deliver to').selectOption('Lisbon');
  await expect(page.getByRole('status', { name: 'Shipping' })).toHaveText(/Insulated packaging · forecast 29 °C · \+€3\.50/);
  await page.getByRole('checkbox', { name: /contains soy/ }).check();
  await expect(page.getByRole('button', { name: /^Pay/ })).toHaveText('Pay €15.30');
  await page.getByRole('button', { name: /^Pay/ }).click();
  await expect(page.getByText(/Total €15\.30/)).toBeVisible();
});

test('[SYS-HEAT-02] above 32 °C delivery is blocked and store pickup is offered', async ({ page }) => {
  await addToCart(page, 'gh');
  await page.goto('/#/cart');
  await page.getByLabel('Deliver to').selectOption('Seville');
  await expect(page.getByRole('status', { name: 'Shipping' })).toContainText('Too hot to ship · forecast 34 °C');
  await page.getByRole('checkbox', { name: /contains soy/ }).check();
  await expect(page.getByRole('button', { name: /^Pay/ })).toBeDisabled();
  await page.getByRole('checkbox', { name: /store pickup/ }).check();
  await page.getByRole('button', { name: /^Pay/ }).click();
  await expect(page.getByText(/Order CT-\d{5} is confirmed/)).toBeVisible();
});

test('[SYS-HEAT-03] shipping condition is shown before payment and follows the forecast', async ({ page, request }) => {
  const t = await resetDemo(request);
  await addToCart(page, 'gh');
  await page.goto('/#/cart');
  const banner = page.getByRole('status', { name: 'Shipping' });
  await expect(banner).toContainText('Standard shipping · forecast 18 °C');
  const [b, p] = await Promise.all([banner.boundingBox(), page.getByRole('button', { name: /^Pay/ }).boundingBox()]);
  expect(b!.y).toBeLessThan(p!.y);
  await setForecast(request, t, 'Berlin', 30);
  await expect(banner).toContainText('Insulated packaging · forecast 30 °C · +€3.50', { timeout: 5000 });
});
