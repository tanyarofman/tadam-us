# 2026-12-19: Post-event thank-you email

Tanya approved building only this item from the guest-loop proposal. No end-screen QR, no referral code, no Paddle or pricing change.

## What it does
- `netlify/functions/post-event-email.mjs` runs daily (15:00 UTC) and calls `runPostEvent` in `netlify/lib/post-event.mjs`.
- A paid order gets one email 1 day after its event date (up to 7 days after, so enabling it late never mails old events). Copy thanks the organizer, asks for an optional short review **by reply** and invites an optional guest-reaction video to hey@tadamevents.com. It states that nothing is published without asking first. Same branded layout as the order confirmation.
- Idempotent: a claim record `<orderId>/post-event.json` is written (only if new) before sending, updated with `sentAt` after, and deleted on failure so the next run retries. Resend idempotency key `post-event/<orderId>` as a second guard.
- Skipped: unpaid or needs-review, complimentary orders (`complimentary-email-exemption`), no email, no usable date. Test orders live in the `orders-test` store, which the function never reads.
- Off switch: sends nothing unless `POST_EVENT_EMAIL_ENABLED` is exactly `true`. It is off until Tanya sets it.

## Decisions I made (change if wrong)
- The event date is stored on the order as `event-date` (YYYY-MM-DD, set by the /create wizard). If missing, fall back to **payment date + 30 days (Tanya, 2026-12-19)** (`paidAt`); no date at all means no email.
- Complimentary orders are skipped. Ilan's exemption stays as is; they are his own orders, so a review request seemed wrong. Easy to include if Tanya wants.
- Review by reply, no page or backend. Any quote used later needs explicit consent.

## Env vars
- `POST_EVENT_EMAIL_ENABLED=true` (new, set when ready). `RESEND_API_KEY` and optional `CUSTOMER_EMAIL_FROM` already exist.

## Checks
Tests `tests/post-event.test.mjs` (70 tests pass), `npm run build` passes. Preview: `docs/seo/offsite/post-event-email-preview.html` (logo loads from the live site, so it is blank offline). Test send, not yet done: `RESEND_API_KEY=... node tools/email/post-event-preview.mjs --send <test address>` (sample order only).

## Open
- Tanya: set the switch when real orders exist. Complimentary orders: none exist, so they stay skipped. No test send was made; the preview was reviewed instead.
