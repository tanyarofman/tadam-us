# The exit offer: a pop-up with 25% off for a visitor who is leaving

Ilan's idea, planned and built with Tanya on 2026-12-28. Plan (Hebrew): `plans/2026-12-28-exit-offer-plan.html`. Design mockup: `mockups/exit-offer.html`.

**It is on in production since 2026-12-28** (Tanya's decision, the day it was merged). The switch is `PUBLIC_EXIT_OFFER=on` in Netlify (builds and functions), set for the production and deploy-preview contexts; without it nothing shows and the server gives no discount. To turn it off, remove the production value and redeploy: the pop-up leaves the pages and passes already given out stop working.

## What a visitor sees

- **When:** once per browser every 30 days, after 15 seconds on the site, never for a browser that bought a game.
  - On a computer: the mouse leaves the page through its top edge (toward the tabs). The page cannot see a tab being closed, so this is the nearest signal; closing with the keyboard is missed.
  - On any device: the Paddle checkout on /create was closed without paying.
  - Phones have no other trigger in this first version.
- **Where:** every page on the main layout except /terms, /privacy, /refunds, /analytics, the 404 page and /create/thanks. Never on the game or editor pages. Never over another dialog, the cookie banner or the checkout.
- **What:** 25% off one game (Basic or VIP), held for 48 hours. The blog version shows the percent only, because blog pages never carry prices.
- **After "Create your game":** a small tag in the bottom corner says until when the price is saved, and the order card on /create shows the list price, the discount, the new total and the time it is held until. When the time ends, the card says so and shows the full price.

## How the discount is given

1. The pop-up first asks `/api/offer` for a pass: a signed text that holds only the time it ends (48 hours). No pass, no pop-up, so it never shows a price the server will not give.
2. The pass is kept in the browser (`localStorage["tadam-exit-offer"]`) and sent with the order.
3. `/api/order` checks the pass. A pass that ended is refused before anything is saved (the page then shows the full price). A good one is written on the order (`offer`), and the server itself creates the Paddle transaction with the 25% discount and returns its id.
4. The browser opens that transaction. The buyer cannot add, change or remove a discount there. There is no code to type or leak.
5. The Paddle webhook writes the discount on the order and in the team email ("Discount: 24.75 USD (exit offer, 25% off)"). The order is marked "needs-review" when the discount is on a transaction this server did not make for the order and its current package (the id and package are kept on the order), when it is larger than 25%, or when it was paid more than two hours after the hold ended.

| Part | File |
|---|---|
| The numbers: percent, hours held, days of quiet, seconds before it can open | `shared/exit-offer.mjs` |
| Words | `src/content/exit-offer.ts` |
| Pop-up and tag (markup, styles) | `src/components/ExitOffer.astro` |
| When it opens, what the buttons do | `src/scripts/exit-offer.ts` |
| What the browser remembers | `src/lib/exit-offer.ts` |
| Order card and checkout | `src/components/create/Flow.astro`, `src/scripts/create.ts` |
| The switch | `src/config/checkout.ts` (`EXIT_OFFER_ON`) |
| Pass, discounted transaction, reading a paid discount | `netlify/lib/exit-offer.mjs`, `netlify/functions/offer.mjs`, `netlify/functions/order.mjs`, `netlify/functions/paddle-webhook.mjs` |
| Tests | `tests/exit-offer.test.mjs`, `tests/browser/exit-offer.spec.ts` |

## Settings in Netlify

- `PUBLIC_EXIT_OFFER=on`: the switch.
- `PADDLE_API_KEY` and `PADDLE_WEBHOOK_SECRET`: already set for the paid game extras. The pass is signed with a key derived from the webhook secret, so there is no new secret.
- `PADDLE_EXIT_DISCOUNT_ID` (optional): a discount created in Paddle (`dsc_…`). Without it the server sends the 25% with the transaction and nothing has to be created in Paddle.

## Run it locally

The "tadam-offer" entry in `.claude/launch.json` starts the site on http://localhost:8889 with the offer on and placeholder keys. The pop-up, the tag and the order card work; paying does not (the keys are not real, so the page shows "We could not apply your 25% off just now").

Sending the same order a second time fails locally with "storage": the local storage emulator gives no versions, and `/api/order` saves only onto a version it can compare. Netlify's real storage gives them (the complimentary order and the game editor rely on the same thing).

Browser tests: `TEST_URL=http://localhost:8889 npx playwright test tests/browser/exit-offer.spec.ts`. They skip on a server without the offer.

## Checked with a sandbox payment (2026-12-28, deploy preview 157)

Order TD-7REVCRI70, Basic, paid by Tanya with Paddle's test card:

- Paddle accepts the discount sent with the transaction (`discount: { description, type: "percentage", amount: "25" }`) and charges $74.25 for Basic.
- The overlay opens the transaction the server made, and the payment completes.
- Pressing Pay again after closing the checkout works: the order is saved again on Netlify's real storage and a new transaction is added to it. Each press makes a new Paddle transaction (four for this order); the unpaid ones stay in Paddle as unfinished and can be ignored.
- The webhook's `details.totals.discount` is the full 25% of the price shown ($24.75), the order is saved as paid with "24.75 USD (exit offer, 25% off)", and the team email has the Discount line. Paddle's own receipt says "$74.25 (inc. tax), $24.75 discount applied".

## Checked on the live site (2026-12-28, right after it was turned on)

In a test browser, with analytics blocked and no order sent: the pop-up opened on the homepage after 15 seconds when the mouse left through the top, with $74.25 instead of $99 and $111.75 instead of $149; "Create your game with 25% off" led to /create, the tag said until when the price is saved, and the first screen said "From $99 $74.25". `POST /api/offer` answers 200.

## Not checked yet

- **A real payment with the discount on the live site.** The same live Paddle key already creates transactions for the paid game extras, but a transaction with the discount was paid only in the sandbox. If Paddle refuses it, the buyer sees an error on the payment screen and the function log says "the exit offer checkout could not be created". Watch the first one.
- That Paddle.js reports `checkout.closed` when the overlay is closed. It matters on phones, where a closed checkout is what opens the pop-up. On a computer nothing visible depends on it once the offer was taken.
- That the overlay fills in the email from `customer` (nobody looked at it during the test).
- VIP with the offer ($111.75) was not paid in the sandbox, only Basic.

## Testing a PR's webhook in the sandbox

Paddle's sandbox has one notification destination, and it points at one deploy preview by address (since 2026-12-28: `deploy-preview-157`). A payment made on another preview is handled by the webhook code of the preview the destination points at. Before testing a webhook change, edit that destination's URL in the Paddle sandbox (Developer tools > Notifications) to the new preview's `/api/paddle-webhook`. Edit it, do not make a new one, so the secret in Netlify stays valid. To see which preview handled a payment: `netlify logs --deploy-id <id> --source functions --function paddle-webhook`.

Sandbox receipts from Paddle go only to addresses on the sandbox account's own domain; any other address is forwarded to the account's main address. In live they go to the customer.

## Measuring

GA4 events `exit_offer_shown`, `exit_offer_claim`, `exit_offer_dismiss` with `variant`; purchases with `coupon: exit-offer-25`. Agreed test: one month, then compare paid orders and revenue per visitor with the month before, and check how many buyers would have paid full price (those who took the offer at the checkout step).
