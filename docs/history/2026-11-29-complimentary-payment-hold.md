# Complimentary payment hold, November 29, 2026

Ilan requested a continuous ten-second hold on Pay to skip Paddle, consider the
event paid and continue the existing order workflow. He chose availability on
the live site only when the entered email is leibov@gmail.com, and explicitly
declined an inbox code after being told that entering an address does not prove
identity. This is an intentional email-only business exemption, not admin
authentication. The server checks the stored order email, plus the browser's
existing order token; typing the allowlisted address can qualify anyone.

Both payment buttons support the hold, including keyboard activation. Short
clicks keep the normal checkout. Leaving the button, cancelling a touch, blurring
the page or changing the email cancels the hold. A countdown overlay keeps the
button's text node and dimensions stable, avoiding lost clicks in mobile Safari.

The complimentary-order endpoint conditionally marks the stored order paid with
zero collected, explicit complimentary provenance and a non-Paddle reference.
It invokes the existing team/customer notifications and supports retry after a
notification failure without creating another order. Real paid or review-required
orders cannot be overwritten. Customer emails for this path do not claim a
charge or promise a Paddle receipt. Production and preview stores remain separate.

Validation: build and Astro check, 20 unit checks (including authorization by
stored email/token, duplicate requests, retry and email copy), and 28 browser
cases across desktop Chromium/Firefox and mobile Chromium/WebKit. Browser tests
intercept orders, payment and notifications; no actual orders, charges or emails
were created. Updated PR #87 preview. The implementation supports production
when the create-flow PR is published; this iteration does not merge that PR.

Confirmation spacing follow-up: added 24px between the “Back to the site” button
and the order/contact links beneath it, on desktop and mobile. Build passes.
