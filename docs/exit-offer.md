# The exit offer: a pop-up with 25% off for a visitor who is leaving

Ilan's idea, planned and built with Tanya on 2026-12-28. Plan (Hebrew): `plans/2026-12-28-exit-offer-plan.html`. Design mockup: `mockups/exit-offer.html`.

**It is off.** Nothing shows and the server gives no discount until `PUBLIC_EXIT_OFFER=on` is set in Netlify (builds and functions) and the site is redeployed. To turn it off again, remove the variable and redeploy: the pop-up leaves the pages and passes already given out stop working.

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

## Not checked yet (needs the Paddle sandbox on a deploy preview)

- That Paddle accepts the discount sent with the transaction in this shape (`discount: { description, type: "percentage", amount: "25" }`).
- That the overlay accepts `customer` (the email) together with `transactionId`.
- That Paddle.js reports `checkout.closed` when the overlay is closed.
- That pressing Pay a second time (after closing the checkout) saves the order again on the preview: the first real run of the conditional save.
- That the webhook's `details.totals.discount` arrives as in the docs. The prices include tax (Tanya, 2026-12-28: the price shown is what the customer pays), so where Paddle takes tax out of the price, the discount amount in the team email may come out a little under $24.75. The customer's price is not affected.

## Measuring

GA4 events `exit_offer_shown`, `exit_offer_claim`, `exit_offer_dismiss` with `variant`; purchases with `coupon: exit-offer-25`. Agreed test: one month, then compare paid orders and revenue per visitor with the month before, and check how many buyers would have paid full price (those who took the offer at the checkout step).
