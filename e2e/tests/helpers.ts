import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { PASSCODE } from '../playwright.config';

export async function presenterToken(request: APIRequestContext): Promise<string> {
  const r = await request.post('/api/presenter/login', { data: { passcode: PASSCODE } });
  expect(r.ok()).toBeTruthy();
  return (await r.json()).token;
}
const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

export async function resetDemo(request: APIRequestContext): Promise<string> {
  const t = await presenterToken(request);
  expect((await request.post('/api/presenter/reset', { headers: auth(t) })).ok()).toBeTruthy();
  return t;
}
export const recall = (request: APIRequestContext, t: string, batch: string, recalled = true) =>
  request.put(`/api/presenter/recall/${batch}`, { headers: auth(t), data: { recalled } });
export const setForecast = (request: APIRequestContext, t: string, destination: string, tempC: number) =>
  request.put('/api/presenter/forecast', { headers: auth(t), data: { destination, tempC } });
export const setRegulator = (request: APIRequestContext, t: string, on: boolean) =>
  request.put('/api/presenter/regulator', { headers: auth(t), data: { on } });

/** Adds bars to this browser's cart through the product page, as a shopper would. */
export async function addToCart(page: Page, id: string, times = 1) {
  await page.goto('about:blank'); // fresh document: WebKit mis-hit-tests after same-document hash jumps
  await page.goto(`/#/p/${id}`);
  for (let i = 0; i < times; i++) {
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Added to cart' })).toBeVisible();
  }
}

export async function unlockPresenter(page: Page) {
  await page.goto('/#/presenter');
  await page.getByLabel('Passcode').fill(PASSCODE);
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('heading', { name: /Presenter panel/ })).toBeVisible();
}
