import {esc,FONT,customerEmailLayout} from './email-layout.mjs';
import {longDate,safeTitle,sendResend} from './notify.mjs';

// Post-event thank-you email (Tanya approved this one item of the guest-loop proposal, 2026-12-19).
// Sent once per paid order, 1 day after the event date. It thanks the organizer, asks for a short review BY REPLY
// (there is no review backend, and nothing is shown on the site without the organizer's explicit consent), and
// invites an optional short video of guest reactions to hey@tadamevents.com. No referral code, QR or discount.
//
// Netlify environment variables:
//   POST_EVENT_EMAIL_ENABLED   must be exactly "true" to send anything. Off (unset) by default: the off switch.
//   RESEND_API_KEY, CUSTOMER_EMAIL_FROM   as for the order confirmation (notify.mjs).

const DAY = 86400000;
/** Send from 1 day after the event; never later than 7 days after (so enabling the switch late cannot mail old events). */
export const SEND_AFTER_DAYS = 1;
export const SEND_UNTIL_DAYS = 7;
/** An order with no valid event date falls back to the payment date plus this many days. */
export const FALLBACK_DAYS_AFTER_PAYMENT = 30;

export const postEventEnabled = (env = process.env) => env.POST_EVENT_EMAIL_ENABLED === 'true';

const validDate = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !Number.isNaN(new Date(`${v}T00:00:00Z`).getTime());

/** The day we treat as the event day (UTC midnight, ms), and where it came from; null if neither date is usable. */
export function eventDay(order) {
  if (validDate(order['event-date'])) return {ms: Date.parse(`${order['event-date']}T00:00:00Z`), source: 'event-date'};
  const paid = Date.parse(order.paidAt || '');
  if (!Number.isNaN(paid)) {
    const d = new Date(paid);
    return {ms: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + FALLBACK_DAYS_AFTER_PAYMENT * DAY, source: 'paid-at'};
  }
  return null;
}

/** Why an order gets no email, or "" when it is due. `now` is a Date. */
export function skipReason(order, now) {
  if (!order || order.status !== 'paid') return 'not-paid';
  if (order.paymentSource === 'complimentary-email-exemption') return 'complimentary';
  if (!order.email || !/^[^@\s]+@[^@\s]+$/.test(order.email)) return 'no-email';
  const day = eventDay(order);
  if (!day) return 'no-date';
  const age = (now.getTime() - day.ms) / DAY;
  if (age < SEND_AFTER_DAYS) return 'too-early';
  if (age >= SEND_UNTIL_DAYS + 1) return 'too-late';
  return '';
}

const MAIL = 'hey@tadamevents.com';
const reviewMailto = order => `mailto:${MAIL}?subject=${encodeURIComponent(`Our Tadam! game (order ${order['order-id']})`)}`;

export function postEventText(order) {
  const clean = safeTitle(order['game-title']);
  return [
    'Hi,',
    '',
    `We hope ${clean ? `"${clean}"` : 'your game'} was a great part of your event. Thank you for choosing Tadam!`,
    '',
    'Two small things, both optional:',
    '1. A short review. Reply to this email with a sentence or two about how it went. We will never publish your words, name or photo anywhere without asking you first.',
    `2. A short video of your guests' reactions. If you filmed one, email it to ${MAIL}. Again, we only use it if you tell us we can.`,
    '',
    'And if something did not go well, tell us. We read every reply.',
    '',
    'The Tadam! team',
    'https://tadamevents.com',
  ].join('\n');
}

export function postEventHtml(order) {
  const clean = safeTitle(order['game-title']);
  const title = clean ? `&ldquo;${esc(clean)}&rdquo;` : 'your game';
  const p = (t, m = '0 0 16px') => `<p style="margin:${m};font:17px/1.5 ${FONT};color:#00176a;">${t}</p>`;
  const item = (n, t) => `<tr><td width="40" valign="top" style="padding:0 0 14px;"><div style="width:30px;height:30px;line-height:30px;border-radius:15px;background:#ffe600;color:#00176a;font:bold 16px/30px ${FONT};text-align:center;">${n}</div></td><td valign="top" style="padding:4px 0 14px;font:16px/1.5 ${FONT};color:#00176a;">${t}</td></tr>`;
  const card = `<p style="margin:0 0 8px;font:bold 14px/1.4 ${FONT};letter-spacing:1px;text-transform:uppercase;color:#e836a1;">Thank you</p>
<h1 class="h1" style="margin:0 0 16px;font:bold 32px/1.15 ${FONT};color:#00176a;">We hope it was a great night!</h1>
${p(`Hi, we hope ${title} was a great part of your event. Thank you for choosing Tadam!`, '0 0 24px')}
<h2 style="margin:0 0 14px;font:bold 22px/1.2 ${FONT};color:#00176a;">Two small things, both optional</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${item(1, '<strong>A short review.</strong> Reply to this email with a sentence or two about how it went. We will never publish your words, name or photo anywhere without asking you first.')}${item(2, `<strong>A short video of your guests' reactions.</strong> If you filmed one, email it to <a href="mailto:${MAIL}" style="color:#00176a;">${MAIL}</a>. Again, we only use it if you tell us we can.`)}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px;border-top:1px solid #e3e8fb;"><tr><td style="padding-top:24px;font:17px/1.5 ${FONT};color:#00176a;">If something did not go well, tell us. <strong>We read every reply.</strong></td></tr></table>
<p style="margin:24px 0 0;font:bold 17px/1.5 ${FONT};color:#00176a;">The Tadam! team</p>`;
  return customerEmailLayout({
    pageTitle: 'Thank you from Tadam!',
    preheader: 'Thank you for choosing Tadam! A quick review is optional.',
    card, actionLabel: 'Tell us how it went', actionUrl: reviewMailto(order),
  });
}

export async function sendPostEventEmail(order, env = process.env) {
  const key = env.RESEND_API_KEY;
  if (!key) return {ok: false, status: 0, error: 'RESEND_API_KEY is not set'};
  return sendResend(key, {
    from: env.CUSTOMER_EMAIL_FROM || 'Tadam! <hey@tadamevents.com>',
    to: [order.email], reply_to: MAIL,
    subject: 'Thank you from Tadam!',
    text: postEventText(order), html: postEventHtml(order),
  }, `post-event/${order['order-id']}`, env);
}

/**
 * Walks the orders and sends each due email once. A claim record (`<id>/post-event.json`, written only if new)
 * is made before sending, so two overlapping runs cannot both send; it is deleted if the send fails so the next
 * run retries (Resend's idempotency key also covers a retry after an unseen success).
 */
export async function runPostEvent({store, send = sendPostEventEmail, now = new Date(), env = process.env, log = () => {}}) {
  const result = {sent: 0, failed: 0, skipped: {}};
  if (!postEventEnabled(env)) return {...result, disabled: true};
  for await (const page of store.list({paginate: true})) {
    for (const blob of page.blobs) {
      if (!blob.key.endsWith('/order.json')) continue;
      const order = await store.get(blob.key, {type: 'json'});
      const reason = skipReason(order, now);
      if (reason) { result.skipped[reason] = (result.skipped[reason] || 0) + 1; continue; }
      const id = order['order-id'];
      const claimKey = `${id}/post-event.json`;
      const claim = await store.setJSON(claimKey, {claimedAt: now.toISOString()}, {onlyIfNew: true});
      if (claim?.modified === false) { result.skipped.already = (result.skipped.already || 0) + 1; continue; }
      const sent = await send(order, env);
      if (!sent.ok) {
        await store.delete(claimKey);
        result.failed++; log(`Post-event email for ${id} failed: HTTP ${sent.status} ${sent.error}`);
        continue;
      }
      await store.setJSON(claimKey, {sentAt: now.toISOString(), dateSource: eventDay(order).source});
      result.sent++;
    }
  }
  return result;
}
