# 2026-12-22: live analytics dashboard

- Tanya asked for the December snapshot as a live page at tadamevents.com/analytics, in English, with more metrics, behind a password, for her and Ilan only.
- Built with the site's own functions and a read-only Google service account. No new paid service.
- Default view leaves out Direct traffic; all traffic is one click away. Details and setup: `docs/analytics.md`.
- Added beyond the snapshot: live visitors, the /create steps, AI assistants, visit times, pages read without a Create click, Create buttons by place, searches close to the first page, saved orders, and automatic plain-English findings.
- Design references: 21st.dev Creator Dashboard, Realtime Visitors and Live Visitors Map; Mobbin screens of Plausible (funnel), Searchable (AI traffic) and Base44 (analytics).
- Open: the Google key, which only Tanya can create, and then one production deploy.
