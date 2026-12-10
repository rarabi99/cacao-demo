import { test, expect } from '@playwright/test';
import { resetDemo, setRegulator } from './helpers';

test.beforeEach(async ({ request }) => { await resetDemo(request); });

test('[SYS-ORI-01] only verified deforestation-free bars are listed', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('a.card')).toHaveCount(4);
  await expect(page.getByText('Madagascar')).toHaveCount(0);
  await page.goto('/#/p/md');
  await expect(page.getByText('This bar is not available.')).toBeVisible();
  expect((await request.get('/api/products/md')).status()).toBe(404);
});

test('[SYS-ORI-02] product page shows the journey from farm to box', async ({ page }) => {
  await page.goto('/#/p/gh');
  await expect(page.getByRole('list', { name: 'Origin journey' }).getByRole('listitem'))
    .toHaveText(['Kuapa Kokoo co-op, Ghana', 'Fermentation, Kumasi', 'Factory, Zurich', 'Batch B-2231', 'Your box']);
});

test('[SYS-ORI-03] product page shows the verification date', async ({ page }) => {
  await page.goto('/#/p/gh');
  await expect(page.getByText('Deforestation-free, verified 2 Nov 2026')).toBeVisible();
});

test('[SYS-ORI-04] with the regulator rule on, blends show their origin share', async ({ page, request }) => {
  const t = await resetDemo(request);
  await page.goto('/#/p/bl');
  await expect(page.getByRole('region', { name: 'Allergens' })).toBeVisible();
  await expect(page.getByRole('img', { name: /origin share/ })).toHaveCount(0);
  await setRegulator(request, t, true);
  await expect(page.getByRole('img', { name: 'Cocoa origin share: Ghana 60%, Ecuador 40%' })).toBeVisible({ timeout: 5000 });
  await page.goto('/#/p/gh');
  await expect(page.getByRole('region', { name: 'Allergens' })).toBeVisible();
  await expect(page.getByRole('img', { name: /origin share/ })).toHaveCount(0);
});
