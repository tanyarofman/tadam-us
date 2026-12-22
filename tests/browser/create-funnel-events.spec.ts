import { test, expect, type Page } from '@playwright/test';

const FUNNEL = /^create_(start|reach_)/;
const STORY = 'Alex loves painting on weekends, plays basketball every Tuesday, collects old postcards and makes the best pancakes.';
const next = (page: Page) => page.locator('[data-bar-next]').click();
const step = (page: Page, n: number) => expect(page.locator(`section[data-step="${n}"]`)).toBeVisible();
/** The funnel events sent since the page loaded (gtag.js never loads locally, so a stand-in records them). */
const sent = (page: Page) => page.evaluate(() => (window as any).__sent as string[]).then(all => all.filter(e => FUNNEL.test(e)));

test.beforeEach(({ page }) => page.addInitScript(() => {
  (window as any).__sent = [];
  (window as any).gtag = (kind: string, name: string) => { if (kind === 'event') (window as any).__sent.push(name); };
}));

test('each screen of the creator is counted once, in order, and only when moving on', async ({ page }) => {
  await page.goto('/create/?new');
  await step(page, 1);
  expect(await sent(page)).toEqual([]);
  await page.locator('[data-event="birthday"]').click();
  await step(page, 2);
  expect(await sent(page)).toEqual(['create_start']);
  await page.locator('#f-name').fill('Alex');
  await next(page);
  await step(page, 3);
  await page.locator('[data-bar-back]').click();
  await step(page, 2);
  await next(page);
  expect(await sent(page)).toEqual(['create_start', 'create_reach_questions']);
  for (let i = 0; i < 2; i++) {
    for (const box of await page.locator('.in-textarea').all()) await box.fill(STORY);
    await next(page);
  }
  await next(page);
  await step(page, 4);
  const all = ['create_start', 'create_reach_questions', 'create_reach_juicy', 'create_reach_photos', 'create_reach_host'];
  expect(await sent(page)).toEqual(all);
  await next(page);
  // with the preview on for this build there is one more screen before payment
  if (await page.locator('section[data-step="4"]').isVisible()) await next(page);
  await step(page, 5);
  expect(await sent(page)).toEqual([...all, 'create_reach_payment']);
  // a refresh restores the screen, and going back from it is not progress
  await page.reload();
  await step(page, 5);
  await page.locator('[data-bar-back]').click();
  await step(page, 4);
  expect(await sent(page)).toEqual([]);
});

test('an article link with an event already picked counts the start on Next', async ({ page }) => {
  await page.goto('/create/?event=birthday');
  await step(page, 1);
  expect(await sent(page)).toEqual([]);
  await next(page);
  await step(page, 2);
  expect(await sent(page)).toEqual(['create_start']);
});
