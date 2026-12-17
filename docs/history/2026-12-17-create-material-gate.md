# 2026-12-17: /create needs enough material, new pins

Branch `feat/blog-make-it-theirs`, not committed or deployed yet (waits for Tanya's approval, one deploy).

## Decided (Tanya)

- No empty games: the creator must not let a customer finish without material for at least 8 questions, ideally 12.
- The new pins are published at once, not scheduled. 11 are live on heytadam (`docs/pinterest/new-pins-2026-12-17.md`).

## Built on /create

- Material meter on the story screens; host, order and payment are blocked below 8 questions (`MATERIAL` in `src/content/create.ts`, `tooLittle()` in `src/scripts/create.ts`).
- A line under each answer says how many questions it can make; "idk", "skip" and very short text do not count.
- "That's enough, add photos" appears once there is enough for 8.
- "From $99 ... You pay only at the end." on the first screen.
- The first screen no longer fades in (on the live site it took about 2 seconds to be fully visible on a headless iPhone).

## Second round, same day: 6 steps and new copy (Tanya)

She asked for fewer steps (about 6), more example ideas inside the flow, spicier questions and a copy upgrade.

- Steps: who, easy questions (3 cards), juicy questions (3 cards + "anything we should have asked"), photos and question count, host, review and pay. The preview screen does not count as a step.
- Each of the 9 question sets in `src/content/create.ts` was rewritten; every card has tap-to-add idea starters. Starters left empty do not count.
- Replaces the 2026-11-26 rule of one question per screen. Old drafts keep their answers (retired ids move into "anything else").
- References: 21st.dev Suggestions (chips), Mobbin Numo prompt cards and Mimo suggestion chips, Pinterest "Quiz App Exploration".

## Also on the branch (same day)

Name input on the blog game card, early `/create` link in articles, question toggle on the two landing pages, larger blog text in a narrower column, 11 square pin covers.

## Open

- The counting is a guess from text length and list items (`points()`); check it against real orders.
- Firefox browser tests were not run (not installed on this Mac). Chromium desktop and mobile and WebKit mobile pass.
- The weekly Pinterest automation's ledger (another machine) does not know about the 11 pins.
