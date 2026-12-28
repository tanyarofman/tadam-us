# The private dashboard: tadamevents.com/analytics

For Tanya and Ilan only. In English, behind one shared password. Asked for by Tanya on 2026-12-22.

| Part | File |
|---|---|
| Page (holds no numbers), script, styles | `src/pages/analytics.astro`, `src/scripts/analytics-dashboard.ts`, `src/styles/analytics.css` |
| API: sign-in, data, live | `netlify/functions/analytics.mjs` |
| Password, cookie, limit on guesses | `netlify/lib/analytics-auth.mjs` |
| What is asked and how it is counted | `netlify/lib/analytics-report.mjs` |
| Google sign-in and requests | `netlify/lib/google-data.mjs` |
| Tests, with invented numbers | `tests/analytics-dashboard.test.mjs`, `tests/browser/analytics-dashboard.spec.ts` |

## How fresh it is

- "Right now" asks again every 30 seconds while the tab is visible. The rest asks every 10 minutes.
- Answers are cached in Netlify Blobs (store `analytics`), so two open tabs do not double the requests to Google.
- The main numbers are complete days up to yesterday. Google itself can take a day or two to settle them, and Search Console is two or three days late.
- If Google fails, the last saved numbers stay with a notice.

## Reading the numbers

- "Before" always means the same number of days right before the chosen period. Its dates are written in the line next to the filters, which stays under the header while the page scrolls (on a phone only that line stays), and under the title of every card with a Before column. The Google search cards have their own, earlier dates, because Search Console is two or three days late (Tanya, 2026-12-28).
- "Without Direct" is the default. In December 2026 most Direct visits lasted a few seconds and looked automated. Some are real people, so "All traffic" is one click away.
- The steps inside /create are measured since 2026-12-22. Earlier periods show zeros for them.
- Orders before 2026-12-04 were the team's tests and are not counted. GA4 purchase events up to 2026-12-03 were tests too.
- Order counts carry no names, emails or stories.
- "Before buttons had names (until Dec 7)": GA4 keeps a button's name only since `placement` was registered on 2026-12-06, and never fills in older clicks. The row leaves the 28-day view in early January 2027. "Unnamed button on /page/" means a button is missing `data-source`; a test checks that none is.
- "Unknown (not recorded)" replaces GA4's "(not set)" for a source or first page that Google itself did not record. It cannot be recovered.
- The exit offer (on in production since 2026-12-28, see `docs/exit-offer.md`) sends three events: `exit_offer_shown`, `exit_offer_claim`, `exit_offer_dismiss`, each with `variant` (site, blog, create, checkout). A purchase made with it carries `coupon: exit-offer-25`, and `create_checkout_open` carries `offer: exit`. The dashboard shows them in the card "Exit offer", right after the creator funnel in "From visitor to order": people who saw it and took it (from the events, by the traffic filter), then orders that reached the checkout with the offer and orders paid with its discount (from the saved orders, all traffic), and how many closed it. The card says whether the offer is on. Under it, "Where the pop-up showed" breaks the same people down by place (site pages, blog articles, the game creator, after closing the checkout); for this `variant` was registered in GA4 as the event-scoped custom dimension "Exit offer place" on 2026-12-28, and GA4 keeps the place only from then.
- "Paid", the last step of the creator funnel, is everyone who bought: GA4's `purchase` event is sent for a full-price order and for an order with the exit offer alike. The line under the funnel says how many of them used the offer (GA4's "Order coupon" starts with `exit-offer`).
- "Visits from AI assistants" counts clicks from an answer. Clicks from Google's AI answers count as google, and an assistant that hides where the visitor came from counts as Direct.

## Setup (once)

The dashboard reads Google with Tanya's own approval, limited to two read-only scopes. A service account was tried first; on 2026-12-23 both GA4 and Search Console refused to add a new one ("email not found"), an hour after it was created.

1. The Google Cloud project is `tadam-analytics` (made 2026-12-23), with the [Google Analytics Data API](https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com?project=tadam-analytics) and the [Search Console API](https://console.cloud.google.com/apis/library/searchconsole.googleapis.com?project=tadam-analytics) turned on.
2. In [Google Auth Platform](https://console.cloud.google.com/auth/overview?project=tadam-analytics): an external app, published ("In production"). While an app is in "Testing", Google ends the approval after 7 days.
3. Under [Clients](https://console.cloud.google.com/auth/clients?project=tadam-analytics), a client of type Desktop app. Download its JSON file.
4. Run `node tools/connect-analytics.mjs`. It asks for the page's password, finds the file, opens Google's approval page (tick both boxes), checks both sources, and saves everything in Netlify (production only).
5. Deploy. Then delete the downloaded file.

The approval, the password and the session secret live only in Netlify. Never commit them. The approval can read every Analytics and Search Console property of that Google account; the code asks only for tadamevents.com. To end it, remove the app in [Google Account connections](https://myaccount.google.com/connections). If the dashboard says Google is not answering, run step 4 again and deploy.

## Password

Sign-in attempts are limited per hour, from one address and in total. Changing `ANALYTICS_PASSWORD` signs everyone out (takes effect on the next deploy). When the limit is used up, new sign-ins wait up to an hour; open sessions keep working for 30 days.
