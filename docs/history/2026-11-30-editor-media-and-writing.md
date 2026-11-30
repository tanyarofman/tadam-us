# Editor media and English game-writing feedback

The owner asked for a better-looking file chooser and photo previews that fill
their boxes. The editor's native picker now has a yellow pill button, matching
typography, a 48px target and the existing keyboard/focus behavior. Photos use
centered cover cropping in a 16:9 box (capped at the existing 270px maximum
height), with no image border or letterboxing. Video preview behavior is retained.

Compared the owner's submitted English game revision against its generated
baseline. The private comparison stays outside Git. The new `docs/game-writing.md`
records the reusable lessons: conversational delivery, affectionate event-specific
roasts, relatable and occasional comic distractors, concise transitions, naturally
ordered numbers, specific callbacks, and an occasional carefully worded inclusive
answer. Grammar slips and duplicated words are review items, not style rules.
CLAUDE.md and the game-editor guide link to it for future manual production.

Also clarified the shared question-mix policy: cap photos, screen preferences and
songs by the supplied material first, then reduce media only if needed to retain
five personal rounds. A 12-question brief with no gallery photos, at least two
named screen preferences and one song needs 7 personal, 2 Movie Ghosts, 1 song and
2 general rounds. TV and animation qualify. A missing prepared catalog pair is
not a reason to omit a round without attempting media preparation.

The submitted customer revision was read only. No script, order, payment, edit
credit, production media, email, or shared Hebrew backend was changed.

Validation: Astro check passed with zero errors/warnings and the existing
Person.astro hint; the 58-page production build passed. Existing upload,
replacement and persistence browser coverage passed in desktop Chromium/Firefox
and mobile Chromium/WebKit. Additional desktop Chromium and mobile WebKit checks
confirmed loaded cover-cropped images, no image borders or horizontal overflow,
the styled file button, and keyboard activation of the file picker. Both layouts
were visually inspected.

Prepared on a branch for PR/deploy-preview review. Production merge remains a
separate explicit release instruction under the repository workflow.
