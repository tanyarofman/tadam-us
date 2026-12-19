import { test, expect, type Page } from '@playwright/test';

const draft = (answers: Record<string, string>) => ({ v: 1, questionCount: 8, step: 3, sub: 0, eventId: 'shower', name: 'kjhlhjb', answers, photos: {} });
const seed = (page: Page, value: object) => page.evaluate(v => localStorage.setItem('tadam-create-v1', JSON.stringify(v)), value);
const resume = (page: Page) => page.locator('[data-resume]');
async function clean(page: Page) {
  await expect(page.locator('section[data-step="1"]')).toBeVisible();
  await expect(page.locator('#f-name')).toHaveValue('');
  await expect(page.locator('[data-intake]')).not.toContainText('kjhlhjb');
}

// One page of every kind that links to the creator.
for (const path of ['/', '/about/', '/blog/', '/blog/60th-birthday-party-ideas/', '/compare/diy-trivia-vs-tadam/', '/compare/jackbox-kahoot/', '/wedding-trivia-game/', '/events/birthdays/', '/examples/', '/compare/hire-a-trivia-host/']) {
  test(`Create link on ${path} starts a clean game`, async ({ page }) => {
    await page.goto(path);
    await seed(page, draft({}));
    const link = page.locator('a[href^="/create"]').first();
    const event = new URL((await link.getAttribute('href'))!, 'http://x').searchParams.get('event');
    await link.evaluate((a: HTMLAnchorElement) => a.click());
    await page.waitForURL(/\/create\b/);
    await clean(page);
    await expect(resume(page)).toBeHidden();
    // An article's link picks its own event, not the one in the old draft.
    await expect(page.locator('[data-event][aria-checked="true"]')).toHaveCount(event ? 1 : 0);
    if (event) await expect(page.locator(`[data-event="${event}"]`)).toHaveAttribute('aria-checked', 'true');
  });
}

test('written stories are set aside and can be continued; refresh keeps the current game', async ({ page }) => {
  await page.goto('/about/');
  await seed(page, draft({ extra: 'Grandma danced on the table.' }));
  await page.goto('/create/');
  await clean(page);
  await page.reload();
  await clean(page);
  await resume(page).click();
  await expect(page.locator('section[data-step="3"]')).toBeVisible();
  await expect(page.locator('[data-intake]')).toContainText('kjhlhjb');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('tadam-create-v1')!).answers.extra)).toBe('Grandma danced on the table.');
  expect(await page.evaluate(() => localStorage.getItem('tadam-create-saved-v1'))).toBeNull();
  await page.reload();
  await expect(page.locator('section[data-step="3"]')).toBeVisible();
});

test('the back button returns to the game in progress', async ({ page }) => {
  await page.goto('/create/?new');
  await page.locator('[data-event="birthday"]').click();
  await page.locator('#f-name').fill('Alex');
  await page.goto('/refunds/');
  await page.goBack();
  await expect(page.locator('#f-name')).toHaveValue('Alex');
});

test('uploads come back with the saved game', async ({ page }) => {
  await page.goto('/create/?new');
  await page.locator('[data-event="birthday"]').click();
  await page.locator('#f-name').fill('Alex');
  for (let i = 0; i < 3; i++) await page.locator('[data-bar-next]').click();
  await page.locator('[data-gallery-input]').setInputFiles('public/favicon-192.png');
  await expect(page.locator('.in-gallery__card img')).toBeVisible();
  await expect.poll(() => page.evaluate(() => new Promise(r => { const o = indexedDB.open('tadam-create-media', 1); o.onsuccess = () => { const g = o.result.transaction('draft').objectStore('draft').get('media'); g.onsuccess = () => { r(g.result?.photos.length); o.result.close(); }; }; }))).toBe(1);
  await page.goto('/about/');
  await page.goto('/create/');
  await resume(page).click();
  await expect(page.locator('.in-gallery__card img')).toBeVisible();
});
