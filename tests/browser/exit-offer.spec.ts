import { test, expect, type Page } from '@playwright/test';

// The exit offer is off unless the site is built with PUBLIC_EXIT_OFFER=on (src/config/checkout.ts), so these tests
// skip on a server without it. Locally: the "tadam-offer" entry in .claude/launch.json, then TEST_URL=http://localhost:8889.
const PASS = 'x1.test.pass.signature';
const TXN = 'txn_01hv8wptq8987qeep44cyrewp9';
const STORY = 'Painting, basketball, postcards, pancakes, hiking, sushi, karaoke.';
const dialog = (page: Page) => page.locator('[data-exit-offer]');
const leaveTop = (page: Page) => page.evaluate(() => { document.documentElement.dispatchEvent(new MouseEvent('mouseleave', { clientY: -4 })); });
const stored = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('tadam-exit-offer') || '{}'));

/** The offer server, and a visitor who has been on the site for a minute unless `fresh`. */
async function setup(page: Page, { fresh = false, offerStatus = 200 } = {}) {
  let asked = 0;
  await page.route('**/api/offer', route => { asked++; return route.fulfill(offerStatus === 200 ? { json: { token: PASS, expiresAt: Date.now() + 48 * 3_600_000, percent: 25 } } : { status: offerStatus, json: { error: 'off' } }); });
  if (!fresh) await page.addInitScript(() => sessionStorage.setItem('tadam-exit-start', String(Date.now() - 60_000)));
  return { asked: () => asked };
}
async function open(page: Page, path: string) {
  await page.goto(path);
  test.skip((await dialog(page).count()) === 0, 'the exit offer is off on this server');
}
const passReady = (page: Page) => expect.poll(async () => (await stored(page)).token).toBe(PASS);

/** /create at the payment step with a finished game, a fake Paddle and a recording /api/order. */
async function atPayment(page: Page, orderReply: () => { status?: number; json: object }) {
  const orders: string[] = [];
  await page.addInitScript(story => {
    if (!localStorage.getItem('tadam-create-v1')) localStorage.setItem('tadam-create-v1', JSON.stringify({ v: 1, questionCount: 8, step: 5, sub: 0, eventId: 'birthday', name: 'Alex', title: 'Alex Birthday Party Quiz!', host: 'ido', answers: { 'b-about': story, 'b-favorites': story, 'b-people': story, 'b-quirk': story, extra: story }, photos: {} }));
  }, STORY);
  await page.route('**/api/order', route => { orders.push(route.request().postData() || ''); return route.fulfill(orderReply()); });
  await page.route('https://cdn.paddle.com/**', route => route.fulfill({ contentType: 'text/javascript', body: 'window.__opened=[];window.Paddle={Environment:{set(){}},Initialize(o){window.__paddle=o},Checkout:{open(a){window.__opened.push(a)}}};' }));
  await open(page, '/create/#s5-0');
  await page.locator('#o-email').fill('test@example.com');
  return { orders, opened: () => page.evaluate(() => (window as any).__opened || []), close: () => page.evaluate(() => (window as any).__paddle.eventCallback({ name: 'checkout.closed' })) };
}
const pay = (page: Page) => page.locator('[data-order-pay]:visible, [data-bar-next]:visible').first().click();

test.describe('with a mouse', () => {
  test.skip(({ isMobile }) => isMobile, 'phones have no mouse to leave the page with');

  test('opens once when the mouse leaves through the top, closes with Esc, and stays away', async ({ page }) => {
    await setup(page);
    await open(page, '/birthday-trivia-game/');
    await passReady(page);
    await page.evaluate(() => { document.documentElement.dispatchEvent(new MouseEvent('mouseleave', { clientY: 400 })); });
    await expect(dialog(page)).not.toBeVisible();

    await leaveTop(page);
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page).getByRole('heading', { name: 'Get 25% off your game' })).toBeFocused();
    await expect(dialog(page)).toContainText('Basic$74.25 instead of $99');
    await expect(dialog(page)).toContainText('VIP$111.75 instead of $149');
    await expect(dialog(page)).toContainText('Full refund within 14 days');

    await page.keyboard.press('Escape');
    await expect(dialog(page)).not.toBeVisible();
    await leaveTop(page);
    await expect(dialog(page)).not.toBeVisible();
    await page.reload();
    await leaveTop(page);
    await expect(dialog(page)).not.toBeVisible();
    await expect(page.locator('[data-xo-chip]')).toBeHidden();
    expect((await stored(page)).claimedAt).toBeUndefined();
  });

  test('waits for 15 seconds on the site, and stays shut when the server has no offer', async ({ page }) => {
    const server = await setup(page, { fresh: true });
    await open(page, '/birthday-trivia-game/');
    await leaveTop(page);
    await expect(dialog(page)).not.toBeVisible();
    expect(server.asked()).toBe(0);

    await page.unroute('**/api/offer');
    await page.route('**/api/offer', route => route.fulfill({ status: 503, json: { error: 'off' } }));
    await page.evaluate(() => sessionStorage.setItem('tadam-exit-start', String(Date.now() - 60_000)));
    const refused = page.waitForResponse('**/api/offer');
    await page.reload();
    await refused;
    await leaveTop(page);
    await expect(dialog(page)).not.toBeVisible();
  });

  test('the blog version shows the percent and no price; taking it leads to Create with the price held', async ({ page }) => {
    await setup(page);
    await open(page, '/blog/');
    await passReady(page);
    await leaveTop(page);
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page).locator('.xo-stub')).toContainText('25%');
    expect(await dialog(page).evaluate(el => (el as HTMLElement).innerText)).not.toContain('$');

    await dialog(page).getByRole('button', { name: 'Create your game with 25% off' }).click();
    await expect(page).toHaveURL(/\/create/);
    expect((await stored(page)).claimedAt).toBeGreaterThan(0);

    await page.goto('/birthday-trivia-game/');
    await expect(page.locator('[data-xo-chip]')).toContainText('25% off saved until');
    await leaveTop(page);
    await expect(dialog(page)).not.toBeVisible();
  });

  test('never on the legal pages or the thanks page', async ({ page }) => {
    await setup(page);
    await open(page, '/');
    for (const path of ['/terms/', '/privacy/', '/refunds/', '/create/thanks/']) {
      await page.goto(path);
      await expect(dialog(page)).toHaveCount(0);
    }
  });

  test('a game in progress gets the "saved" wording and stays on the page', async ({ page }) => {
    await setup(page);
    const shop = await atPayment(page, () => ({ json: { ok: true } }));
    await passReady(page);
    await leaveTop(page);
    await expect(dialog(page).getByRole('heading', { name: 'Your game is saved. Finish it for 25% off.' })).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Keep going with 25% off' }).click();
    await expect(page).toHaveURL(/#s5-0$/);
    await expect(page.locator('[data-price]')).toHaveText('$74.25');
    expect(shop.orders).toHaveLength(0);
  });
});

test('a held price shows on the order and is paid through a checkout the server made', async ({ page }) => {
  await setup(page);
  await page.addInitScript(pass => localStorage.setItem('tadam-exit-offer', JSON.stringify({ token: pass, expiresAt: Date.now() + 3_600_000, issuedAt: Date.now(), shownAt: Date.now(), claimedAt: Date.now() })), PASS);
  const shop = await atPayment(page, () => ({ json: { ok: true, orderId: 'TD-TEST123', transactionId: TXN } }));
  await expect(page.locator('[data-order-item-price]')).toHaveText('$99');
  await expect(page.locator('[data-offer-saving]')).toHaveText('-$24.75');
  await expect(page.locator('[data-price]')).toHaveText('$74.25');
  await expect(page.locator('[data-price-was]')).toHaveText('Was $99');
  await expect(page.locator('[data-offer-note]')).toContainText('Your 25% off is held until');

  // both package cards show the new price next to the old one
  await expect(page.locator('[data-pkg-price="basic"]')).toHaveText('$74.25');
  await expect(page.locator('[data-pkg-was="basic"]')).toHaveText('Was $99');
  await expect(page.locator('[data-pkg-price="vip"]')).toHaveText('$111.75');
  await expect(page.locator('[data-pkg-was="vip"]')).toHaveText('Was $149');

  // VIP: every number on the order follows the package
  await page.locator('[data-pkg][value="vip"]').check({ force: true });
  await expect(page.locator('[data-order-item-price]')).toHaveText('$149');
  await expect(page.locator('[data-offer-saving]')).toHaveText('-$37.25');
  await expect(page.locator('[data-price]')).toHaveText('$111.75');
  await expect(page.locator('[data-price-was]')).toHaveText('Was $149');
  await expect(page.locator('[data-order-pay]')).toHaveText('Pay $111.75');
  await page.locator('[data-pkg][value="basic"]').check({ force: true });
  await expect(page.locator('[data-order-pay]')).toHaveText('Pay $74.25');

  await pay(page);
  await expect.poll(async () => (await shop.opened()).length).toBe(1);
  expect(shop.orders[0]).toContain(`name="offer"\r\n\r\n${PASS}`);
  expect(shop.orders[0]).toContain('name="package"\r\n\r\nbasic');
  const [checkout] = await shop.opened();
  expect(checkout.transactionId).toBe(TXN);
  expect(checkout.items).toBeUndefined();
  expect(checkout.settings.allowDiscountRemoval).toBe(false);
  expect(checkout.settings.showAddDiscounts).toBe(false);
});

test('VIP with a held price is sent as VIP, and the first screen says the new starting price', async ({ page }) => {
  await setup(page);
  await page.addInitScript(pass => localStorage.setItem('tadam-exit-offer', JSON.stringify({ token: pass, expiresAt: Date.now() + 3_600_000, issuedAt: Date.now(), shownAt: Date.now(), claimedAt: Date.now() })), PASS);
  const shop = await atPayment(page, () => ({ json: { ok: true, orderId: 'TD-TEST123', transactionId: TXN } }));
  await page.locator('[data-pkg][value="vip"]').check({ force: true });
  await pay(page);
  await expect.poll(async () => (await shop.opened()).length).toBe(1);
  expect(shop.orders[0]).toContain('name="package"\r\n\r\nvip');
  expect((await shop.opened())[0].transactionId).toBe(TXN);

  // the first screen's "From" line (it is drawn on every step, shown on the first)
  await expect(page.locator('.in-from')).toHaveText('From Was $99 $74.25 for a complete game. You pay only at the end.');
  await expect(page.locator('[data-from-was]')).toHaveJSProperty('hidden', false);
});

test('without a held price the create page shows list prices only', async ({ page }) => {
  await setup(page);
  await atPayment(page, () => ({ json: { ok: true } }));
  await expect(page.locator('[data-pkg-price="basic"]')).toHaveText('$99');
  await expect(page.locator('[data-pkg-price="vip"]')).toHaveText('$149');
  await expect(page.locator('[data-pkg-was="basic"]')).toBeHidden();
  await expect(page.locator('[data-price-was]')).toBeHidden();
  await expect(page.locator('[data-order-pay]')).toHaveText('Pay $99');
  await expect(page.locator('[data-from-price]')).toHaveText('$99');
  await expect(page.locator('[data-from-was]')).toHaveJSProperty('hidden', true);
  await expect(page.locator('[data-pkg-was="vip"]')).toHaveJSProperty('hidden', true);
});

test('closing the checkout without paying offers 25% off that game and reopens it at the new price', async ({ page }) => {
  await setup(page);
  let held = false;
  const shop = await atPayment(page, () => ({ json: held ? { ok: true, orderId: 'TD-TEST123', transactionId: TXN } : { ok: true } }));
  await passReady(page);
  await pay(page);
  await expect.poll(async () => (await shop.opened()).length).toBe(1);
  expect((await shop.opened())[0].transactionId).toBeUndefined();
  expect(shop.orders[0]).not.toContain('name="offer"');

  held = true;
  await shop.close();
  await expect(dialog(page).getByRole('heading', { name: 'Not ready yet? Take 25% off your game.' })).toBeVisible();
  await expect(dialog(page).locator('[data-xo-row]:visible')).toHaveCount(1);
  await dialog(page).getByRole('button', { name: 'Pay $74.25 instead of $99' }).click();
  await expect(dialog(page)).not.toBeVisible();
  await expect.poll(async () => (await shop.opened()).length).toBe(2);
  expect((await shop.opened())[1].transactionId).toBe(TXN);
  expect(shop.orders[1]).toContain(`name="offer"\r\n\r\n${PASS}`);
  await expect(page.locator('[data-price]')).toHaveText('$74.25');

  // closing again does not nag a second time
  await shop.close();
  await page.waitForTimeout(700);
  await expect(dialog(page)).not.toBeVisible();
});

test('when the server says the price is no longer held, the full price returns before anything is paid', async ({ page }) => {
  await setup(page);
  await page.addInitScript(pass => { if (!localStorage.getItem('tadam-exit-offer')) localStorage.setItem('tadam-exit-offer', JSON.stringify({ token: pass, expiresAt: Date.now() + 3_600_000, issuedAt: Date.now(), shownAt: Date.now(), claimedAt: Date.now() })); }, PASS);
  const shop = await atPayment(page, () => ({ status: 409, json: { error: 'offer-expired' } }));
  await expect(page.locator('[data-price]')).toHaveText('$74.25');
  await pay(page);
  await expect(page.locator('[data-order-err]')).toHaveText('Your 25% off has ended, so the price is back to $99.');
  await expect(page.locator('[data-price]')).toHaveText('$99');
  await expect(page.locator('[data-price-was]')).toBeHidden();
  await expect(page.locator('[data-offer-line]')).toBeHidden();
  expect(await shop.opened()).toHaveLength(0);
});

test('a failed discount stops with a message instead of a full-price checkout', async ({ page }) => {
  await setup(page);
  await page.addInitScript(pass => localStorage.setItem('tadam-exit-offer', JSON.stringify({ token: pass, expiresAt: Date.now() + 3_600_000, issuedAt: Date.now(), shownAt: Date.now(), claimedAt: Date.now() })), PASS);
  const shop = await atPayment(page, () => ({ status: 502, json: { error: 'offer-checkout' } }));
  await pay(page);
  await expect(page.locator('[data-order-err]')).toContainText('We could not apply your 25% off just now.');
  expect(await shop.opened()).toHaveLength(0);
});
