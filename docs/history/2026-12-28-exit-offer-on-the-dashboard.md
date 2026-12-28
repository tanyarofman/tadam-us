# 2026-12-28: the exit offer on the dashboard

Branch `feat/analytics-exit-offer`, after PR 157 (the exit offer itself) was merged the same day. The offer was still off in production while this was built.

## Asked by Tanya
- Add the exit offer to `/analytics`, "somewhere in the flow"; the place was left to Claude.
- Then: break it down by the pop-up's place, and make sure the end of the Create funnel counts everyone who paid, with the discount or without, as a number of people.

## Decided and built
- A card "Exit offer" right after the creator funnel in "From visitor to order". It is a second way to an order, so it sits next to the funnel, not inside it: the funnel's steps stay the path to an order and keep feeding "What stands out".
- Four steps: saw the offer, took it (people, from GA4, by the traffic filter), reached checkout, paid with it (orders, from the saved orders, all traffic). No share is shown between "took" and "reached checkout", because one counts people and the other orders. Below: how many closed it, and the period before with its dates. A label says On or Off.
- "Where the pop-up showed": the same people by place (site pages, blog articles, game creator, after closing the checkout). For this `variant` was registered in GA4 on 2026-12-28 as the event-scoped custom dimension "Exit offer place" (Tanya asked for it). GA4 keeps the place only from that day.
- "Paid", the last step of the creator funnel, already counted every buyer: the `purchase` event is sent with and without the offer. A line under the funnel now says how many of them used the offer, read from GA4's "Order coupon".
- The three offer events also show in "Right now".
- Details in `../analytics.md`.

## Turned on, the same evening
- After the PR was opened, Tanya said she wants the offer on now and not to wait. `PUBLIC_EXIT_OFFER=on` was set for production in Netlify and PR 158 was merged in the same step, so one production deploy carried both (merge `e065552`).
- Checked on the live site without sending an order: see "Checked on the live site" in `../exit-offer.md`.

## Open
- A real payment with the discount on the live site has not happened yet. Watch the first one (the order's Discount line in the team email, and the function log).
- Checked with invented numbers only. The real numbers show after this is live, and the offer's numbers only after the offer is turned on.
- "Order coupon" could not be checked against a real purchase with the offer, because there is none yet. Check the line under the funnel on the first one.
