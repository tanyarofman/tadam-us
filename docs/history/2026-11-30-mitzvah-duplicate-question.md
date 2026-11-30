# Mitzvah guest question and duplicate-flow audit

The November 29 prompt revision mapped both mitzvah steps 3 and 4 to Birthday
step 3 (favorites), as recorded in 2026-11-29-event-prompt-refinements.md.
This was duplicated copy configuration, not a rendering/navigation bug.

Replaced mitzvah step 4 with the Birthday guest question and a school/family
example. A new `y-guests` ID keeps guest answers separate from previously saved
`y-favorites-more` answers. The existing retired-answer migration moves those
older favorites into editable closing notes once, preserving customer drafts.

Audited all 12 effective event configurations (titles and hints), including
personalized prompts and the shared closing question. No other duplicate
questions were found. Birthday and milestone birthday intentionally share their
question set across separate event types. Related introduction/favorites/current
interests prompts remain distinct topics.

Validation: 40 unit checks passed, including uniqueness across event prompt
labels and preservation of old favorites without mislabeling them as guests.
The existing draft/personalization browser check now verifies favorites followed
by guests, guest-answer persistence, and preservation of the retired favorites.
It passed on desktop Chromium/Firefox and mobile Chromium/WebKit (4 checks).
Astro check has zero errors/warnings and one existing Person.astro hint; the
58-page production build and git diff check passed.

Prepared as a PR preview. No production release requested in this turn.
