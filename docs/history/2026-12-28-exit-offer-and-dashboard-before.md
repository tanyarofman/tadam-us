# 2026-12-28: "Before" on the dashboard, and the exit offer

Branch `claude/before-column-clarification-229b35`. Nothing committed, merged or deployed in this session.

## Dashboard
- Tanya asked what "Before" means. Now the line next to the filters shows the real dates of both periods and stays under the header while scrolling, and every card with a Before column says "Before: <dates>". Details in `../analytics.md`.

## Exit offer (Ilan's idea)
- Tanya asked for a plan, then a mockup, then approved building it: `../plans/2026-12-28-exit-offer-plan.html`, `../mockups/exit-offer.html`, how it works in `../exit-offer.md`.
- Decided by Tanya: **25% off** (Ilan suggested 30%). The English copy says "your game", not "their game". The prices on the site include tax: the price shown is what the customer pays, so the pop-up must not say "before tax".
- Taken from the plan as approved: Basic and VIP; the blog version shows the percent only; held 48 hours; once per browser per 30 days; phones only after a closed checkout; no email capture; built in-house; the server creates the Paddle transaction with the discount, so there is no code.
- This is a knowing exception to "no pop-ups" in Tanya's credibility checklist. Kept restrained: once, easy to close, no countdown clock, no fake urgency, the refund line stays visible.
- Built and tested locally with the switch on. It is **off by default** (`PUBLIC_EXIT_OFFER`).
- References that informed the design: the site's own DemoModal (frame and blurred backdrop); Mobbin screens from Savee (the final price visible at once), Whop (the discount as a coupon) and Uxcel (struck-through price, without its clock); the Stevnsklint and Safds pop-ups on cta.gallery (close button in the corner, one full-width button); "Pop Up Deal" on 21st.dev as visual reference only, because the site is not React.

## Open
- Tanya to approve the new English copy and the new lines in /terms (promotional discounts) and /privacy (the browser storage row).
- One PR for both changes, when Tanya asks.
- Done 2026-12-28: two sandbox payments by Tanya on the deploy preview (PR 157). The first (TD-7QENZBBEA) was handled by the old webhook of preview 102, because the sandbox destination pointed there; the destination now points at preview 157, and the second (TD-7REVCRI70) confirmed the discount, the repeated Pay and the new webhook. Details and what is still unchecked: `../exit-offer.md`.
- Then decide when to turn it on in production, and review after a month.
