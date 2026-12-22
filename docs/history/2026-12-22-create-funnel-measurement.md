# 2026-12-22: analytics dashboard and /create funnel measurement

Branch `fix/create-funnel-measurement`. Tanya approved the release on 2026-12-22.

## Asked (Tanya)

- A dashboard that shows what happens on the site: an HTML snapshot of Dec 1 to 21 that does not refresh. It stays on her computer and is not in the repository.
- "Fix the measurement": `create_start` had stopped firing, and the reports did not show at which step people leave /create.

## Fixed

- `create_start` depended on a `data-go` button that no longer exists. It is now sent when the visitor picks an event and moves on to the name screen.
- New events, one per later screen: `create_reach_questions`, `create_reach_juicy`, `create_reach_photos`, `create_reach_host`, `create_reach_payment`. Separate names, so GA4 shows the drop-off without a new custom dimension.
- Each is sent once per page load, only on forward movement. Page load, refresh, going back and a restored draft do not count.
- Definitions: `docs/seo/utm.md`. Test: `tests/browser/create-funnel-events.spec.ts`.

## Open

- Past visits cannot be filled in: the new events count from the release on.
- `create_start` now means something slightly different from before, so don't compare it with the numbers from early December.
- Session recordings (PostHog) were left for later: they need an account, a privacy policy update and a cookie banner update.
