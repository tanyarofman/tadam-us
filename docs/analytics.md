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

- "Without Direct" is the default. In December 2026 most Direct visits lasted a few seconds and looked automated. Some are real people, so "All traffic" is one click away.
- The steps inside /create are measured since 2026-12-22. Earlier periods show zeros for them.
- Orders before 2026-12-04 were the team's tests and are not counted. GA4 purchase events up to 2026-12-03 were tests too.
- Order counts carry no names, emails or stories.

## Setup (once)

1. In [Google Cloud](https://console.cloud.google.com/projectcreate) create a project, and turn on the [Google Analytics Data API](https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com) and the [Search Console API](https://console.cloud.google.com/apis/library/searchconsole.googleapis.com).
2. Create a [service account](https://console.cloud.google.com/iam-admin/serviceaccounts) with no roles. Under Keys, add a JSON key. It downloads a file.
3. Add the service account's email as Viewer in [GA4 property access](https://analytics.google.com/analytics/web/?authuser=1#/a417440298p565812876/admin/suiteusermanagement/property), and as a Restricted user in [Search Console users](https://search.google.com/u/1/search-console/users?resource_id=sc-domain%3Atadamevents.com).
4. Run `node tools/connect-analytics.mjs ~/Downloads/<key file>.json`. It checks both, asks for the page's password, and saves everything in Netlify (production only).
5. Deploy. Then delete the downloaded file.

The key, the password and the session secret live only in Netlify. Never commit them.

## Password

Sign-in attempts are limited per hour, from one address and in total. Changing `ANALYTICS_PASSWORD` signs everyone out (takes effect on the next deploy). When the limit is used up, new sign-ins wait up to an hour; open sessions keep working for 30 days.
