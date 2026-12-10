import { test, expect } from '@playwright/test';
import { resetDemo, addToCart } from './helpers';

test.beforeEach(async ({ request }) => { await resetDemo(request); });

test('[SYS-ALG-01] declared allergens are always shown on card, product page and checkout', async ({ page }) => {
  await page.goto('/');
  const card = page.getByRole('link', { name: /Hazelnut milk/ });
  await expect(card.getByTestId('allergen-badge')).toHaveText(['milk', 'nuts', 'may: soy']);
  await addToCart(page, 'hz');
  const panel = page.getByRole('region', { name: 'Allergens' });
  await expect(panel).toContainText('Containsmilk, nuts');
  await expect(panel.locator('button, a, input, details, summary')).toHaveCount(0);
  await page.goto('/#/cart');
  await expect(page.getByRole('listitem', { name: /Hazelnut/ }).getByTestId('allergen-badge')).toHaveText(['milk', 'nuts', 'may: soy']);
});

test('[SYS-ALG-02] shopper filters out bars by allergen', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'No milk' }).click();
  await expect(page.locator('a.card')).toHaveCount(1);
  await expect(page.getByRole('link', { name: /Ghana/ })).toBeVisible();
  await page.getByRole('button', { name: 'No soy' }).click();
  await expect(page.getByText('No bars match this filter.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filter' }).click();
  await expect(page.locator('a.card')).toHaveCount(4);
});

test('[SYS-ALG-03] checkout requires acknowledgement of every declared allergen', async ({ page }) => {
  await addToCart(page, 'hz');
  await page.goto('/#/cart');
  const pay = page.getByRole('button', { name: /^Pay/ });
  await expect(pay).toBeDisabled();
  await page.getByRole('checkbox', { name: /contains milk/ }).check();
  await expect(pay).toBeDisabled();
  await page.getByRole('checkbox', { name: /contains nuts/ }).check();
  await expect(pay).toBeEnabled();
  await pay.click();
  await expect(page.getByText(/Order CT-\d{5} is confirmed/)).toBeVisible();
});
