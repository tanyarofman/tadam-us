// The server side of the exit offer (shared/exit-offer.mjs, docs/plans/2026-12-28-exit-offer-plan.html).
//
// There is no discount code a visitor could type or pass on. Instead:
//   1. /api/offer hands the browser a signed pass that ends after EXIT_OFFER.holdHours.
//   2. /api/order checks the pass and, when it is good, creates the Paddle transaction itself with the discount on it.
//      The browser only opens that transaction, with adding and removing discounts turned off.
//   3. The Paddle webhook records the discount on the order, and flags any discount this site did not give,
//      one larger than the offer, and one paid well after the hold ended.
//
// On: PUBLIC_EXIT_OFFER=on in Netlify (it also puts the pop-up in the pages at build time), plus the keys the site
// already has: PADDLE_API_KEY (creates transactions for the paid game extras) and PADDLE_WEBHOOK_SECRET.
// Off: remove PUBLIC_EXIT_OFFER and redeploy. Passes already given out stop working at once.
// Optional: PADDLE_EXIT_DISCOUNT_ID (dsc_...) uses a discount set up in Paddle instead of one written here.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { EXIT_OFFER } from '../../shared/exit-offer.mjs';
import { fail } from './games.mjs';
import { paddleApi } from './game-payments.mjs';
import { priceOfPackage } from './orders.mjs';

export const exitOfferEnabled = (env = process.env) =>
  env.PUBLIC_EXIT_OFFER === 'on' && Boolean(env.PADDLE_API_KEY) && Boolean(env.PADDLE_WEBHOOK_SECRET);

/** The signing key is made from the webhook secret, so the offer needs no secret of its own to set up. */
const sign = (body, env) =>
  createHmac('sha256', createHmac('sha256', env.PADDLE_WEBHOOK_SECRET).update('tadam-exit-offer-v1').digest()).update(body).digest('base64url');

/** A pass for one browser: when it ends, a random id, and a signature only this site can make. */
export function issueOffer(env = process.env, now = Date.now()) {
  if (!exitOfferEnabled(env)) return null;
  const expiresAt = now + EXIT_OFFER.holdHours * 3_600_000;
  const body = `x1.${expiresAt.toString(36)}.${randomBytes(9).toString('base64url')}`;
  return { token: `${body}.${sign(body, env)}`, expiresAt, percent: EXIT_OFFER.percent };
}

/** The pass's end time when it is ours and still running; otherwise null. */
export function readOffer(token, env = process.env, now = Date.now()) {
  if (!exitOfferEnabled(env)) return null;
  const parts = String(token || '').split('.');
  if (parts.length !== 4 || parts[0] !== 'x1') return null;
  const expected = Buffer.from(sign(parts.slice(0, 3).join('.'), env));
  const given = Buffer.from(parts[3]);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const expiresAt = parseInt(parts[1], 36);
  return Number.isFinite(expiresAt) && expiresAt > now ? { expiresAt } : null;
}

/** What /api/order keeps on the order when the pass is good. */
export const orderOffer = (offer) => ({ kind: 'exit', percent: EXIT_OFFER.percent, expiresAt: new Date(offer.expiresAt).toISOString() });

/** Creates the Paddle transaction for one game with the offer on it and returns its id for the checkout. */
export function offerCheckout(env = process.env, request = fetch) {
  const api = paddleApi(env, request);
  return async ({ orderId, pkg }) => {
    const priceId = priceOfPackage(pkg, env);
    if (!priceId) throw fail(503, 'Payment setup is not ready.');
    const saved = env.PADDLE_EXIT_DISCOUNT_ID || '';
    const discount = /^dsc_[a-z0-9]{26}$/.test(saved)
      ? { discount_id: saved }
      : { discount: { description: `Exit offer: ${EXIT_OFFER.percent}% off one game`, type: 'percentage', amount: String(EXIT_OFFER.percent) } };
    const tx = await api('/transactions', {
      items: [{ price_id: priceId, quantity: 1 }],
      collection_mode: 'automatic',
      custom_data: { orderId, package: pkg, offer: 'exit' },
      ...discount,
    });
    if (!/^txn_[a-z0-9]{26}$/.test(tx?.id || '')) throw fail(502, 'Checkout could not be created.');
    return tx.id;
  };
}

/**
 * What /api/order keeps after it made a discounted transaction: its id and the package it was made for, so the
 * webhook can tell it from any other transaction, and from one made for a package the order no longer has.
 */
export const withOfferTransaction = (offer, transactionId, pkg) => ({
  ...offer,
  transactions: [...(offer?.transactions ?? []), { id: transactionId, package: pkg }].slice(-10),
});

/**
 * Writes the new transaction on the saved order, but only onto the order as this request left it: still awaiting
 * payment, from the same browser, same package, offer still on it. The write is conditional on the version just
 * read, so a payment or another submission that lands in between is never overwritten.
 * False means the order moved on and the transaction must not be handed to the browser.
 */
export async function attachOfferTransaction(store, key, { tokenHash, pkg, transactionId }) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const current = await store.getWithMetadata(key, { type: 'json' });
    const order = current?.data;
    if (!current?.etag) return false; // no version to compare: nothing is assumed
    if (!order || order.status !== 'awaiting-payment' || order.tokenHash !== tokenHash || order.package !== pkg || order.offer?.kind !== 'exit') return false;
    const written = await store.setJSON(key, { ...order, offer: withOfferTransaction(order.offer, transactionId, pkg) }, { onlyIfMatch: current.etag });
    if (written?.modified === true) return true;
  }
  return false;
}

/** A payment may land a little after the hold ends (the checkout was already open); later than this it is checked by a person. */
const LATE_MS = 2 * 3_600_000;

/**
 * The discount Paddle reports on a paid transaction, for the order record and the team's email.
 * `known` is true only when all of this holds, and anything else goes to a person to check:
 *   - the transaction is one this server made for the order's exit offer, for the package the order has now
 *     (by its id, kept on the order; custom_data is not trusted, because a checkout opened from a browser can set it);
 *   - the discount is not larger than the offer;
 *   - it was paid before the hold ended, give or take LATE_MS.
 */
export function paidDiscount(order, tx, now = Date.now()) {
  const totals = tx?.details?.totals || {};
  const minor = Number(totals.discount || 0);
  if (!(minor > 0) && !tx?.discount_id) return null;
  const amount = `${(minor / 100).toFixed(2)} ${totals.currency_code || tx?.currency_code || ''}`.trim();
  const offer = order?.offer;
  const ours = offer?.kind === 'exit' && Array.isArray(offer.transactions) && offer.transactions.some((made) => made?.id === tx?.id && made.package === order.package);
  if (!ours) return { known: false, text: `${amount} (not a discount from this site: check it in Paddle)` };
  const before = Number(totals.subtotal || 0);
  if (before > 0 && minor / before > offer.percent / 100 + 0.01) return { known: false, text: `${amount} (larger than the exit offer of ${offer.percent}%: check it in Paddle)` };
  const paidAt = Date.parse(tx.billed_at || tx.updated_at || '') || now;
  if (paidAt > Date.parse(offer.expiresAt) + LATE_MS) return { known: false, text: `${amount} (exit offer, ${offer.percent}% off, paid after the hold ended)` };
  return { known: true, text: `${amount} (exit offer, ${offer.percent}% off)` };
}
