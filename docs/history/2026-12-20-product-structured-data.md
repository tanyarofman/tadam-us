# Product structured data fix (2026-12-20)

Search Console emailed two reports about tadamevents.com: Merchant listings (missing `image`, critical; missing `shippingDetails` and `hasMerchantReturnPolicy`) and Product snippets (missing `review` and `aggregateRating`, both optional).

## Cause
The event landing page template `src/components/pages/UseCasePage.astro` (live 2026-12-19) declares a `Product` with two offers but had none of these fields. The homepage uses `Game`, not `Product`, and is not affected.

## Fixed
- `image`: the game on the big screen and the branded share image.
- `src/lib/offer-terms.ts`: the 14-day full refund from `/refunds`, and free email delivery within 24 hours. Numbers come from `src/config/pricing.ts`; countries are the site's markets (US, CA, GB, IE, DE, NL).
- `returnMethod` is left out: the game is digital and nothing is sent back.
- Test: `tests/build/product-schema.test.mjs` (run after `npm run build`) checks every `Product` in the built site.

## Left as is
`review` and `aggregateRating` stay out of these pages, because the customer testimonials are shown only on the homepage and markup should match what the page shows. Both are optional, so Search Console keeps listing them as non-critical. Adding the testimonials to the event pages would allow adding them.

## Open
After the deploy: press "Validate fix" in Search Console for Merchant listings.
