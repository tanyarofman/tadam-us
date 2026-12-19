# Product proposal: the post-event guest loop

**Status: proposal only. No code was written. It needs Tanya's approval** (and Ilan's for the game player side). Plan section 5, item 1: every game is shown to 20 to 100 guests at the best moment of the party; today nothing turns that into a visit, a review or a referral. The plan calls this the number one organic channel and says to close it first.

## What it is
Three connected pieces:
1. **End screen with a QR code.** When a game finishes, the big screen and the guests' phones show "Want this at your event?" with a QR code and a short link that carries a UTM tag, plus the host's credit. Guests can tap it from their phone.
2. **Post-event email to the organizer.** A thank-you sent after the event asking for a review and, if they are willing, a short video or a photo, with a clear consent line. No incentives that buy a review (reviews must not be paid for; a thank-you gift is stated separately and not conditional on a positive review).
3. **Referral code.** The email includes a personal code the organizer can pass to a friend. A friend using the code gets a benefit; the organizer gets a reward after the friend's purchase passes the refund window. Reward design is Tanya's decision (see choices).

## Why it fits
Guests already hold a phone and are excited at the end. The organizer is happiest right after the event. Both moments are free, targeted and measured. Existing facts it builds on: the game ends with a leaderboard on the shared screen; orders store a "source" field; Resend sends order and delivery emails; the order ID is the customer-facing game ID.

## Flow
```
Game ends (leaderboard) -> end screen: QR + short link (utm_source=game-end&utm_medium=qr&utm_campaign=guest-loop)
Guest scans -> landing: /?utm... (homepage demo) or a small "Want this at your event?" page
Event date + X hours -> email to organizer (utm_source=post-event&utm_medium=email)
   -> review link, optional video upload (consent line), referral code
Friend uses code at /create -> order stores code -> organizer reward after the 14-day refund window
```

## What code would change (listing only)
Verify each against the real code before estimating; the player has two parts.

| Area | Files (current repo) | Change |
|---|---|---|
| Game end screen | `src/scripts/game-player.ts`, `src/pages/game-player/index.astro`, the host and play routes in `netlify/functions/game-route.mjs`. **The game itself runs in an embedded older game backend (an iframe), so the end screen may live outside this repository.** | Needs a decision with Ilan: add the end screen in the shared game backend, or overlay a "game finished" panel from the wrapper if the game posts a finish event we can listen for. First step is a spike to find out whether such an event exists. |
| QR and short link | new small helper in `src/lib/`, possibly a redirect in `netlify.toml` | Generate a QR for a fixed URL with the UTM above (a static image is enough; no per-guest data). |
| Landing target | `src/pages/index.astro` or a new `/play-at-your-event/` page | A light page that explains the product in three lines and links to the demo. Optional. |
| Post-event email | `netlify/lib/notify.mjs`, `netlify/lib/orders.mjs`, `netlify/lib/game-ready.mjs`, a scheduled function (Netlify scheduled functions) | Store an event date on the order (the creation flow collects the event details; confirm the field), schedule the email for the day after, send through Resend with the existing branded template style (see `docs/history/2026-11-30-ready-email-payment-style.md`). Needs an unsubscribe/opt-out line and a "do not send" flag. |
| Review and video collection | `src/lib/reviews.ts`, `src/components/Testimonials.astro` stay as is; add a submission form (`/review/<token>`) that stores the text, rating, optional upload and an explicit publish-permission checkbox | Do not publish anything without that checkbox. Reviews must feed the existing Game review schema only after Tanya or Ilan approves each one. Never fabricate or edit a review. |
| Referral code | `src/scripts/create.ts`, `src/components/create/Flow.astro`, `netlify/functions/order.mjs`, `netlify/functions/paddle-webhook.mjs`, Paddle discount codes | A `ref` field on the order next to `source`; a code input in the creation flow; Paddle checkout discount or a manual reward process. Codes must be random and non-guessable. |
| Analytics | `src/lib/analytics.ts` | Events: `guest_loop_qr_scan` (via UTM landing), `review_request_sent`, `review_submitted`, `referral_code_used`. |
| Privacy and terms | `src/pages/privacy.astro`, `src/pages/terms.astro` and the drafts in `docs/paddle/` | Cover: the post-event email and its opt-out, review and video collection with consent, referral code data. A lawyer should review the changes before launch (the legal pages are already marked for review). |
| Paddle review | `docs/paddle/` | Check whether marketing emails and the referral reward change anything for Paddle's merchant-of-record terms. |

## Choices for Tanya and Ilan
1. **Approve building it at all.** If yes, start with piece 1 plus a manual post-event email, so no new infrastructure is needed.
2. **Where the end screen lives** (shared game backend or wrapper). Owner: Ilan.
3. **Referral reward** for the organizer, and what the friend gets. Options mirror file 3: a discount for the friend and a free game or credit for the organizer, or a cash reward. Prefer non-cash for now.
4. **Review request wording:** ask for an honest review, never a good one. No incentive conditional on a positive review. Confirm the legal and platform rules before offering any thank-you gift.
5. **Video:** organizer-supplied clips only, with written permission from everyone visible (guests included). Do not use the footage in ads without separate consent.
6. **Email timing:** day after the event, one reminder maximum.

## Risks and limits
- **Consent and spam rules:** a post-event email to a buyer about their own order is transactional-adjacent, but a review request and referral offer are marketing; include opt-out and the business address required by CAN-SPAM, and follow GDPR and PECR rules for EU and UK buyers.
- **Review integrity:** never offer payment for a review, never edit one, never publish without permission. The site already shows three supplied reviews; do not add placeholders.
- **Guest privacy:** the QR is the same for everyone; no tracking of individual guests. Do not collect guests' data on the end screen.
- **Attribution blind spots:** where cookie consent is declined, orders will say "unknown"; the code and UTM will still partly work.
- **Paddle:** refunds within 14 days must reverse the referral reward.
- **Effort:** first piece (QR on the end screen) is small if the player can be changed, larger if the end screen lives in the other backend; the email and referral pieces are medium. Estimate after the spike.

## Measure
Visits from `utm_source=game-end`, create starts and paid orders by that source, review submission rate, referral code redemptions, and refunds on referred orders.
