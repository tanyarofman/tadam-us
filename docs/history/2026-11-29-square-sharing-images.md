# Square Pinterest covers and article sharing images

Ilan requested square Pinterest previews, matching article-specific 1200 × 630 OG artwork, and only a title plus illustrations in the images. He also requested the blog demo box above Save on Pinterest. This follows his approval to merge PR #97 and publish the website updates.

- Replaced the visible covers on all 45 published articles with 1024 × 1024 square JPEGs. The old portrait URLs remain available for cached links, but are no longer selected by article pages or the publishing queue.
- Added 45 matching wide artwork adaptations in `public/blog-images`. Open Graph, Twitter and BlogPosting schema use each article's own wide image. Other pages retain their default sharing image.
- Moved the existing demo CTA before the Pinterest card in the shared article template.
- Generated 55 square source PNGs (45 article covers plus ten launch variants) and 45 wide previews with built-in image generation. No logo, subtitle, URL or CTA was added to raster artwork. Original generated sources are preserved. Exact prompts and local review gallery are in `/Users/leibov/Documents/ChatGPT/Shtoot/output/pinterest/2026-11-29-refresh`.
- After explicit deletion approval, replaced the old unpublished Pin and four drafts with five square Pins, confirmed in Pinterest's Scheduled Pins list for November 30 to December 4, 2026, at the UI's displayed 06:00 PM. The local queue and publishing ledger record the new IDs, links and boards.
- Updated the existing weekly automation to start December 7 at 09:00 Asia/Jerusalem, then every Monday. The first batch was run manually on November 29, so there is no duplicate run November 30.
- Existing topic boards are retained. They had no published artwork to replace; the new scheduled Pins will supply their previews as they publish.

Validation: all square and wide contact sheets reviewed; Astro check passed with zero errors and warnings (one existing hint); production build passed. The explicit `npm run test:sharing` build check verifies all 45 published pages' OG/Twitter/schema URLs, dimensions, Pinterest Save links and demo-before-Pinterest order. Hidden draft articles are excluded.
