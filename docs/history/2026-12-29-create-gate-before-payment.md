# 2026-12-29: /create asks for 8 questions before payment, not before the hosts

Branch `feat/create-gate-before-payment`. Built and checked locally, approved for release by Tanya the same day.

## Why

- The analytics suggested that visitors stopped at the photos screen, where nobody could continue below 8 questions. The sample was very small, so this is a probable cause and not a proven one.

## Changed (Tanya approved the direction)

- Everyone can see the hosts, the preview screen and the prices. The 2026-12-17 rule stays, but is asked for on the review screen: below 8 questions the pay button reads "Add more stories" and leads to the first empty question, and no order is sent.
- With too little written, the preview screen shows its existing invitation to add a story.
- Photos were already optional in the code. The screen now says "(optional)".
- "Edit my stories" and "Add a story" on the preview screen now open the screen with the first empty question. Before, they could land on the photos screen.

## The question meter (Tanya, same day: the number of questions was not visible enough)

- The bottom bar on the story and photo screens has 12 lights, one per question: 8 are the minimum, 9 to 12 are dashed and marked VIP. They light up while typing, under a headline that counts ("4 of 8 questions covered") and a line that says how much is missing.
- Each answer says what it is worth: "Worth up to 3 questions", then "+1", "+2" or "+3 questions".
- More than 8 questions needs VIP, so the copy says so next to the 12.
- References: Segmented Progress Questionnaire on 21st.dev; TikTok's "0/20" review counter and Dimensional's profile completion with a next step, on Mobbin. The other galleries and Pinterest were not searched for this small part.
- Mobile QA (320 to 430px, a phone on its side, a tablet): a text box that gets the focus now scrolls clear of the taller bar, and "Saved" is hidden on the payment step under 390px, where it touched "Add more stories". Emulated phones only, not a real device with its keyboard open.

## Open

- The check runs in the browser only, as before; the server does not count material.
- Existing test failures, also on the code before this change: "create gallery accepts videos" in `game-editor.spec.ts`, and four tests in `create-flow.spec.ts` when `PUBLIC_GAME_PREVIEW=on` (they do not expect the extra screen).
- After release: compare `create_reach_host` and `create_reach_payment` with the days before. More people reaching payment is expected and is not more orders.
