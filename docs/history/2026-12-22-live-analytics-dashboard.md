# 2026-12-22: live analytics dashboard

- Tanya asked for the December snapshot as a live page at tadamevents.com/analytics, in English, with more metrics, behind a password, for her and Ilan only.
- Built with the site's own functions and read-only access to Google. No new paid service.
- Default view leaves out Direct traffic; all traffic is one click away. Details and setup: `docs/analytics.md`.
- Added beyond the snapshot: live visitors, the /create steps, AI assistants, visit times, pages read without a Create click, Create buttons by place, searches close to the first page, saved orders, and automatic plain-English findings.
- Design references: 21st.dev Creator Dashboard, Realtime Visitors and Live Visitors Map; Mobbin screens of Plausible (funnel), Searchable (AI traffic) and Base44 (analytics).
- 2026-12-23: Google refused to add a new service account to GA4 and Search Console, so Tanya chose to connect through her own Google account, read-only.
- 2026-12-25: Tanya approved the connection and set the password; both sources answered. Released with PR 151.
