# Missing share images for 15 articles (2026-12-18)

13 published articles and 2 drafts (`bar-mitzvah-attractions`,
`st-patricks-day-trivia-questions`) had no `public/blog-images/<slug>-og.jpg`,
so shared links showed the generic site image and `npm run test:sharing` failed.

- Added 15 landscape covers (1200 x 630), recomposed from each square cover.
- Added 4 square covers (1024 x 1024): `all-hands-meeting-ideas`,
  `bar-mitzvah-attractions`, `stag-and-doe-games`, `st-patricks-day-trivia-questions`.
- Generated with Gemini (`gemini-3-pro-image-preview`), resized with sharp. Mark
  the four new squares "AI modified" if they are pinned.

Choices to know about:

- `virtual-trivia-games-for-work`: the landscape title is only "Virtual Trivia
  Games for Work", because the full title names Zoom, Teams and Google Meet. The
  square, already pinned on 2026-12-17, still has the full title.
- `bar-mitzvah-attractions`: the title is shortened to "Bar Mitzvah Ideas: 25
  Entertainment Ideas".
- `90s-theme-party`: the landscape shows a generic game console. The one in the
  published square resembles a real product.
- `valentines-day-trivia-questions`: fewer objects than the square, where some
  are cut off at the edge.

Open: Tanya's approval of the contact sheet, then push, PR and one release.
After the release, refresh links already shared with the Facebook Sharing
Debugger and LinkedIn Post Inspector, which cache the old image.
