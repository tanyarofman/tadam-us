# English game writing and review

Use this guide before writing or reviewing an English customer game. It includes
the owner's November 30, 2026 script feedback. It applies to manual production;
the legacy Hebrew creator has a separate writing prompt and different limits.
Keep customer scripts, identifying details and private editor links out of Git.

## Plan the question mix before writing

Use the shared creator's `questionMix` policy, including its availability caps,
even when composing a game manually. The implementation is
`server/creator-plan.ts` in the shared game backend, not this marketing/editor repo.

| Total questions | Personal photos, up to | Movie Ghosts, up to | Songs, up to | Interest-based general trivia |
| --- | ---: | ---: | ---: | ---: |
| 6–8 | 1 | 1 | 1 | 1 |
| 9–10 | 2 | 1 | 1 | 1 |
| 11 | 2 | 2 | 2 | 2 |
| 12 | 3 | 2 | 2 | 2 |

Cap each medium by the distinct eligible customer material **first**, then fill
remaining slots with personal questions. Movies include named TV series and
animation. Songs must be supplied songs or verified recordings by a supplied
favorite artist/band. A TV preference alone does not establish a favorite song.
The uploaded custom-host portrait does not count as a personal gallery photo.

For a rich 12-question brief, preserve at least five grounded personal rounds.
Only if the capped mix leaves fewer than five, reduce three photos to two, then
reduce two Movie Ghosts rounds to one if still necessary. This is conditional;
it is not a default permission to use only one movie round in every rich brief.

For example, with no personal photos, three named screen preferences, one named
song and ample personal facts, use **7 personal + 2 Movie Ghosts + 1 song + 2
general**. A 12-round draft with 8 personal + 1 movie + 1 song + 2 general misses
a required movie round unless an actual asset failure has been documented.

An absent catalog asset is a preparation task, not evidence that the customer's
movie is unavailable. Source an authentic still, prepare the invisible-body
version while retaining clothes/props, and check both. Only an actual exhausted
media-preparation failure warrants a grounded replacement. Do not invent a second
favorite song or duplicate a song just to hit a quota.

Record planned and actual counts with the private draft, plus the reason for any
exception. Check this before delivering an editor link. Count general and personal
rounds separately even though both are stored as `type: text` in the English editor.

## Apply the owner's editing preferences

- Write for a host speaking to a room. Use natural full phrases, contractions,
  occasional direct address and short reactions. Avoid a succession of terse
  answer fragments or polished but impersonal jokes. Do not force the same
  "The answer is" opening into every reveal.
- Make the comedy about the celebrant and the people in the room. A movie reveal
  can connect its plot to a familiar party situation; a collecting question can
  end with a joke addressed to the parents. Prefer concrete, recognizable social
  situations over abstract punchlines. Keep comic exaggeration recognizable as
  comedy rather than inventing biographical facts.
- Allow a more mischievous, affectionate roast when the owner's brief or edits
  support it. Familiar teen humor and an occasional silly bodily-function
  distractor are permitted in that tone. Do not generalize this into humiliation,
  appearance jokes, or the default tone for every family, age or event.
- Distractors need not all be near-identical items in a narrow category. Everyday
  alternatives can make a preference question more relatable; an occasional
  deliberately absurd or cross-generational option can be part of the joke.
  Keep choices understandable and avoid making the correct one obvious every time.
- An occasional "All of the above" is allowed when all named choices are verified
  favorites and the owner wants that inclusive format. This is an English manual
  authoring exception to the older shared prompt's blanket ban. Make the stem
  explicitly ask for the complete answer so individual true options do not create
  ambiguous scoring. Do not use it to avoid writing credible distractors generally.
- Keep transitions short and varied. "Next", "Moving on", a question number,
  and an occasional music cue are enough. Not every transition needs a thematic
  setup or another joke. The last round has no outgoing transition.
- Avoid explaining visible mechanics unnecessarily. A Movie Ghosts question can
  ask which movie is shown without first announcing that the actor vanished.
- Keep simple numeric options in ascending order. Balance correct positions
  across the whole game rather than scrambling one naturally ordered list.
- End with specific wishes and a callback to the celebrant's interests or the
  party's running joke. A warm ending can still have a punchline.

These are preferences inferred from the owner's deliberate edits, not permission
to copy another person's stories, relationships, habits or favorite media.

## Review edited scripts carefully

Read the current submitted revision, not just the original stored script or a
local snapshot. Compare opening, ending, questions, options, correct indices,
reveals, transitions and media. Preserve the owner's wording and chosen humor;
separate stylistic preferences from accidental grammar, duplicated words, and
unverified factual additions. Report proposed copyedits instead of silently
rewriting an already submitted script. No new narration or video follows from a
review request alone.

Check subject/verb agreement, missing words, doubled words, awkward clauses,
answer ambiguity, source accuracy, repeated jokes and spoilers across rounds.
A new media round should not reuse a title already disclosed as the answer to
an earlier question. Prefer another eligible title or revise sequencing explicitly.

Use `validateScript` from `shared/game-rules.mjs` for the English editor limits:
title 51; opening 280; ending 307; question 97; option 32; reveal 215; transition
26 characters. Always retain four choices and a valid zero-based correct index.
These limits differ from the older Hebrew creator. Check media URLs and YouTube
identity, availability and saved start time separately from writing quality.
