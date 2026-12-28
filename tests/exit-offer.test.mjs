import test from 'node:test';
import assert from 'node:assert/strict';
import { EXIT_OFFER, offerCents, offerPrice, offerSaving } from '../shared/exit-offer.mjs';
import { attachOfferTransaction, exitOfferEnabled, issueOffer, readOffer, orderOffer, offerCheckout, paidDiscount, withOfferTransaction } from '../netlify/lib/exit-offer.mjs';
import { priceOfPackage, packageOfPrice } from '../netlify/lib/orders.mjs';
import { orderEmailText } from '../netlify/lib/notify.mjs';
import offerFunction from '../netlify/functions/offer.mjs';
import order from '../netlify/functions/order.mjs';
import { EXIT_COPY } from '../src/content/exit-offer.ts';

const ON = { PUBLIC_EXIT_OFFER: 'on', PADDLE_API_KEY: 'pdl_test_key', PADDLE_WEBHOOK_SECRET: 'whsec_test' };
const HOUR = 3_600_000;
const TXN = 'txn_01hv8wptq8987qeep44cyrewp9';

test('the offer price is 25% off the list price, to the cent', () => {
  assert.equal(EXIT_OFFER.percent, 25);
  assert.equal(offerCents(99), 7425);
  assert.equal(offerPrice(99), '$74.25');
  assert.equal(offerPrice(149), '$111.75');
  assert.equal(offerSaving(99), '$24.75');
  assert.equal(offerPrice(100), '$75');
});

test('the offer is off unless the switch and both Paddle keys are set', () => {
  assert.equal(exitOfferEnabled(ON), true);
  for (const missing of Object.keys(ON)) assert.equal(exitOfferEnabled({ ...ON, [missing]: '' }), false, missing);
  assert.equal(exitOfferEnabled({ ...ON, PUBLIC_EXIT_OFFER: 'true' }), false);
  assert.equal(issueOffer({ ...ON, PUBLIC_EXIT_OFFER: '' }), null);
});

test('a pass holds for 48 hours and then stops working', () => {
  const now = Date.UTC(2026, 11, 28, 12);
  const pass = issueOffer(ON, now);
  assert.equal(pass.percent, 25);
  assert.equal(pass.expiresAt, now + 48 * HOUR);
  assert.deepEqual(readOffer(pass.token, ON, now + 47 * HOUR), { expiresAt: pass.expiresAt });
  assert.equal(readOffer(pass.token, ON, now + 48 * HOUR), null);
  assert.equal(orderOffer(pass).expiresAt, '2026-12-30T12:00:00.000Z');
});

test('a changed, foreign or switched-off pass is refused', () => {
  const now = Date.now();
  const pass = issueOffer(ON, now);
  const [v, exp, id, sig] = pass.token.split('.');
  const later = (now + 9999 * HOUR).toString(36);
  assert.equal(readOffer([v, later, id, sig].join('.'), ON, now), null, 'a longer hold with the old signature');
  assert.equal(readOffer([v, exp, id, sig.slice(0, -2) + 'AA'].join('.'), ON, now), null, 'a changed signature');
  assert.equal(readOffer(pass.token, { ...ON, PADDLE_WEBHOOK_SECRET: 'another-site' }, now), null, 'signed with another key');
  assert.equal(readOffer(pass.token, { ...ON, PUBLIC_EXIT_OFFER: '' }, now), null, 'the offer was turned off');
  for (const junk of ['', 'x1', 'x1.a.b', 'x2.' + [exp, id, sig].join('.'), null, undefined]) assert.equal(readOffer(junk, ON, now), null);
  assert.notEqual(issueOffer(ON, now).token, pass.token, 'every pass is different');
});

test('/api/offer answers only POST, and 503 while the offer is off', async () => {
  assert.equal((await offerFunction(new Request('http://localhost/api/offer'))).status, 405);
  const res = await offerFunction(new Request('http://localhost/api/offer', { method: 'POST' }));
  assert.equal(res.status, 503);
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('/api/order refuses a pass that is not good before saving anything', async () => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ 'order-id': 'TD-TEST123', email: 'test@example.com', package: 'basic', token: 'a-valid-test-token-123456789', 'brief-json': JSON.stringify({ questionCount: 8, host: 'ido' }), offer: 'x1.zzz.abc.def' })) fd.set(k, v);
  const res = await order(new Request('http://localhost/api/order', { method: 'POST', body: fd }), {});
  assert.equal(res.status, 409);
  assert.equal((await res.json()).error, 'offer-expired');
});

test('the discounted checkout is one game at its catalog price with 25% off, made by the server', async () => {
  const calls = [];
  const request = async (url, init) => { calls.push({ url, body: JSON.parse(init.body), auth: init.headers.Authorization }); return new Response(JSON.stringify({ data: { id: TXN } })); };
  const id = await offerCheckout(ON, request)({ orderId: 'TD-TEST123', pkg: 'vip' });
  assert.equal(id, TXN);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://sandbox-api.paddle.com/transactions');
  assert.equal(calls[0].auth, 'Bearer pdl_test_key');
  assert.deepEqual(calls[0].body, {
    items: [{ price_id: priceOfPackage('vip', ON), quantity: 1 }],
    collection_mode: 'automatic',
    custom_data: { orderId: 'TD-TEST123', package: 'vip', offer: 'exit' },
    discount: { description: 'Exit offer: 25% off one game', type: 'percentage', amount: '25' },
  });
  assert.equal(packageOfPrice(calls[0].body.items[0].price_id), 'vip', 'the webhook reads the same price back as VIP');
});

test('a discount saved in Paddle is used by its id, and production never uses sandbox prices', async () => {
  let body;
  const request = async (_url, init) => { body = JSON.parse(init.body); return new Response(JSON.stringify({ data: { id: TXN } })); };
  const live = { ...ON, PUBLIC_PADDLE_ENV: 'production', PUBLIC_PADDLE_PRICE_BASIC: 'pri_01livebasic0000000000000000', PADDLE_EXIT_DISCOUNT_ID: 'dsc_01hv8wptq8987qeep44cyrewp9' };
  await offerCheckout(live, request)({ orderId: 'TD-TEST123', pkg: 'basic' });
  assert.equal(body.discount_id, live.PADDLE_EXIT_DISCOUNT_ID);
  assert.equal(body.discount, undefined);
  assert.equal(body.items[0].price_id, 'pri_01livebasic0000000000000000');
  await assert.rejects(offerCheckout(live, request)({ orderId: 'TD-TEST123', pkg: 'vip' }), { status: 503 });
});

test('a Paddle error or an odd answer fails loudly instead of opening a full-price checkout', async () => {
  await assert.rejects(offerCheckout(ON, async () => new Response('{}', { status: 400 }))({ orderId: 'TD-TEST123', pkg: 'basic' }), { status: 502 });
  await assert.rejects(offerCheckout(ON, async () => new Response(JSON.stringify({ data: { id: 'nope' } })))({ orderId: 'TD-TEST123', pkg: 'basic' }), { status: 502 });
});

test('the webhook accepts the discount only on a transaction this server made, in time and no larger than the offer', () => {
  const ends = Date.UTC(2026, 11, 30, 12);
  const at = (ms) => new Date(ms).toISOString();
  const tx = { id: TXN, billed_at: at(ends - HOUR), custom_data: { offer: 'exit' }, details: { totals: { subtotal: '9900', discount: '2475', grand_total: '7425', currency_code: 'USD' } } };
  const ours = { package: 'basic', offer: withOfferTransaction({ kind: 'exit', percent: 25, expiresAt: at(ends) }, TXN, 'basic') };
  assert.deepEqual(ours.offer.transactions, [{ id: TXN, package: 'basic' }]);
  assert.equal(paidDiscount({ ...ours, package: 'vip' }, tx).known, false, 'made for Basic, and the order is VIP now');
  assert.deepEqual(paidDiscount(ours, tx), { known: true, text: '24.75 USD (exit offer, 25% off)' });

  assert.equal(paidDiscount({}, tx).known, false, 'the order never had the offer');
  assert.equal(paidDiscount({ package: 'basic', offer: { kind: 'exit', percent: 25, expiresAt: at(ends) } }, tx).known, false, 'no transaction was made for it');
  // custom_data can be set by a checkout opened from a browser, so it proves nothing
  assert.equal(paidDiscount(ours, { ...tx, id: 'txn_01aaaaaaaaaaaaaaaaaaaaaaaa' }).known, false, 'another transaction that only claims the offer');
  const bigger = paidDiscount(ours, { ...tx, details: { totals: { subtotal: '9900', discount: '4950', currency_code: 'USD' } } });
  assert.deepEqual(bigger, { known: false, text: '49.50 USD (larger than the exit offer of 25%: check it in Paddle)' });

  assert.equal(paidDiscount(ours, { ...tx, billed_at: at(ends + HOUR) }).known, true, 'the checkout was already open when the hold ended');
  assert.deepEqual(paidDiscount(ours, { ...tx, billed_at: at(ends + 3 * HOUR) }), { known: false, text: '24.75 USD (exit offer, 25% off, paid after the hold ended)' });
  assert.equal(paidDiscount(ours, { ...tx, billed_at: undefined }, ends + 3 * HOUR).known, false, 'no payment time: the time the webhook arrived counts');

  assert.equal(paidDiscount(ours, { discount_id: 'dsc_x', details: { totals: { discount: '0' } } }).known, false);
  assert.equal(paidDiscount(ours, { details: { totals: { discount: '0', grand_total: '9900' } } }), null, 'full price: nothing to record');
  assert.equal(paidDiscount({}, {}), null);
});

test('a second discounted checkout for the same order is remembered next to the first, with its package', () => {
  const first = withOfferTransaction({ kind: 'exit', percent: 25 }, 'txn_a', 'basic');
  assert.deepEqual(withOfferTransaction(first, 'txn_b', 'vip').transactions, [{ id: 'txn_a', package: 'basic' }, { id: 'txn_b', package: 'vip' }]);
});

/** A store with versions, like Netlify Blobs: a conditional write fails when the version moved on. */
function fakeStore(order) {
  let version = 1;
  const store = {
    value: order,
    writes: 0,
    beforeWrite: null,
    async getWithMetadata() { return store.value ? { data: structuredClone(store.value), etag: `v${version}` } : null; },
    async setJSON(_key, value, { onlyIfMatch } = {}) {
      store.beforeWrite?.();
      if (onlyIfMatch !== `v${version}`) return { modified: false };
      store.value = value; version++; store.writes++;
      return { modified: true, etag: `v${version}` };
    },
    touch(change) { store.value = { ...store.value, ...change }; version++; },
  };
  return store;
}
const draft = () => ({ status: 'awaiting-payment', tokenHash: 'h1', package: 'basic', offer: { kind: 'exit', percent: 25, transactions: [] } });
const attach = (store, over = {}) => attachOfferTransaction(store, 'TD-TEST123/order.json', { tokenHash: 'h1', pkg: 'basic', transactionId: TXN, ...over });

test('the transaction is written only onto the order as the request left it', async () => {
  const store = fakeStore(draft());
  assert.equal(await attach(store), true);
  assert.deepEqual(store.value.offer.transactions, [{ id: TXN, package: 'basic' }]);

  for (const [why, change] of [['paid meanwhile', { status: 'paid' }], ['another browser', { tokenHash: 'h2' }], ['package changed', { package: 'vip' }], ['offer dropped', { offer: undefined }]]) {
    const moved = fakeStore({ ...draft(), ...change });
    assert.equal(await attach(moved), false, why);
    assert.equal(moved.writes, 0, why);
  }
  assert.equal(await attach(fakeStore(null)), false, 'no order');

  // a store that gives no version, or no clear answer to the write, is never taken as saved
  const noVersion = fakeStore(draft());
  noVersion.getWithMetadata = async () => ({ data: draft() });
  assert.equal(await attach(noVersion), false);
  assert.equal(noVersion.writes, 0);
  const vague = fakeStore(draft());
  vague.setJSON = async () => undefined;
  assert.equal(await attach(vague), false);
});

test('a payment that lands between the read and the write is not overwritten', async () => {
  const store = fakeStore(draft());
  store.beforeWrite = () => { store.beforeWrite = null; store.touch({ status: 'paid' }); };
  assert.equal(await attach(store), false);
  assert.equal(store.value.status, 'paid');
  assert.equal(store.writes, 0);

  // an unrelated change in between is retried on the fresh version
  const busy = fakeStore(draft());
  busy.beforeWrite = () => { busy.beforeWrite = null; busy.touch({ updatedAt: 'later' }); };
  assert.equal(await attach(busy), true);
  assert.equal(busy.value.updatedAt, 'later');
  assert.deepEqual(busy.value.offer.transactions, [{ id: TXN, package: 'basic' }]);
});

test('the team email shows the discount', () => {
  const text = orderEmailText({ 'order-id': 'TD-TEST123', status: 'paid', package: 'basic', paid: '74.25 USD', discount: '24.75 USD (exit offer, 25% off)' });
  assert.match(text, /Paid: 74\.25 USD\nDiscount: 24\.75 USD \(exit offer, 25% off\)/);
});

test('the copy follows the numbers, with no dashes and no price in the blog version', () => {
  const words = JSON.stringify(EXIT_COPY);
  assert.doesNotMatch(words, /[–—]/);
  assert.match(EXIT_COPY.site.title, /25% off/);
  assert.match(EXIT_COPY.site.sub, /48 hours/);
  assert.doesNotMatch(JSON.stringify(EXIT_COPY.blog), /\$/);
  assert.doesNotMatch(words, /tax/i, 'the prices include tax, so the offer never says "before tax"');
});
