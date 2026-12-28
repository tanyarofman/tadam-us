import { test, expect, type Page } from '@playwright/test';
// @ts-ignore plain JavaScript helpers
import { fakeGoogle, NOW } from '../helpers/analytics-google.mjs';
// @ts-ignore
import { buildLive, buildReport } from '../../netlify/lib/analytics-report.mjs';

async function serve(page: Page, { signedIn = true } = {}) {
  let session = signedIn;
  const asked: string[] = [];
  await page.route('**/api/analytics/**', async (route) => {
    const url = new URL(route.request().url());
    const action = url.pathname.split('/').pop();
    asked.push(action + url.search);
    if (action === 'login') {
      session = route.request().postDataJSON().password === 'example';
      return route.fulfill({ status: session ? 200 : 401, json: {} });
    }
    if (action === 'logout') { session = false; return route.fulfill({ json: {} }); }
    if (!session) return route.fulfill({ status: 401, json: { error: 'signed-out' } });
    const google = fakeGoogle();
    if (action === 'live') return route.fulfill({ json: await buildLive(google, NOW) });
    const report = await buildReport(google, { range: Number(url.searchParams.get('range')), segment: url.searchParams.get('segment'), orders: [], now: NOW });
    return route.fulfill({ json: report });
  });
  return asked;
}

test('the numbers show only after the right password, and sign out hides them', async ({ page }) => {
  await serve(page, { signedIn: false });
  await page.goto('/analytics/');
  await expect(page.locator('[data-gate]')).toBeVisible();
  await expect(page.locator('[data-app]')).toBeHidden();
  await page.getByLabel('Password', { exact: true }).fill('wrong');
  await expect(page.locator('#password')).toHaveAttribute('type', 'password');
  await page.getByLabel('Show password').check();
  await expect(page.locator('#password')).toHaveAttribute('type', 'text');
  await expect(page.locator('#password')).toHaveValue('wrong');
  await page.getByRole('button', { name: 'Open' }).click();
  await expect(page.locator('[data-login-error]')).toHaveText('Wrong password.');
  await page.getByLabel('Password', { exact: true }).fill('example');
  await page.getByRole('button', { name: 'Open' }).click();
  await expect(page.locator('[data-now]')).toHaveText('4');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.locator('[data-gate]')).toBeVisible();
  await expect(page.locator('[data-report]')).toBeEmpty();
  await expect(page.locator('#password')).toHaveAttribute('type', 'password');
});

test('the dashboard draws, filters, stays inside the screen and treats page names as text', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const asked = await serve(page);
  await page.goto('/analytics/');
  await expect(page.locator('.kpi').first()).toContainText('190');
  await expect(page.locator('[data-live-pages]')).toContainText('<img src=x');
  await expect(page.locator('[data-live-pages] img')).toHaveCount(0);
  await page.getByRole('button', { name: 'All traffic' }).click();
  await expect(page.locator('.legend').first()).toContainText('Direct');
  await page.getByRole('button', { name: '7 days' }).click();
  await expect.poll(() => asked.at(-1)).toBe('data?range=7&segment=all');
  await expect(page.locator('[data-period]')).toContainText('Dec 15 to Dec 21');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(await page.locator('meta[name=robots]').getAttribute('content')).toContain('noindex');
  expect(await page.evaluate(() => 'gtag' in window)).toBe(false);
  expect(errors).toEqual([]);
});

test('"Before" always has its dates: next to each Before column, and in a line that stays in view', async ({ page }) => {
  await serve(page);
  await page.goto('/analytics/');
  await page.getByRole('button', { name: '7 days' }).click();
  const period = page.locator('[data-period]');
  await expect(period).toHaveText(/Dec 15 to Dec 21\s*Before\s*Dec 8 to Dec 14/);
  const actions = page.locator('.card', { has: page.getByRole('heading', { name: 'What people did' }) });
  await expect(actions.locator('.sub').first()).toHaveText('Number of people. Before: Dec 8 to Dec 14');
  await expect(actions.getByRole('columnheader', { name: 'Before' })).toHaveAttribute('title', /Dec 8 to Dec 14/);
  await expect(page.locator('.card', { has: page.getByRole('heading', { name: 'Visits per day' }) }).locator('.sub').first()).toContainText('Dec 8 to Dec 14');
  await expect(page.locator('.card', { has: page.getByRole('heading', { name: 'Top pages in Google' }) }).locator('.sub').first()).toHaveText(/^Before: \w+ \d+ to \w+ \d+$/);

  await actions.scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollBy(0, 300));
  await expect(period).toBeInViewport({ ratio: 1 });
  const [bar, header] = await Promise.all([period.boundingBox(), page.locator('.top').boundingBox()]);
  expect(bar!.y).toBeGreaterThanOrEqual(header!.y + header!.height - 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
