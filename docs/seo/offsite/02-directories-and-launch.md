# Directory listings, Product Hunt and builder-story drafts

Checked 2026-12-19. Every claim below comes from the site (`src/content/copy.en.ts`, `src/config/pricing.ts`, the compare page) or is a `[bracket]` for Tanya or Ilan to fill with something true. No customer counts, ratings, awards, press or founder backstory are invented.

## Product facts to reuse (single source of truth)
| Field | Value | Source |
|---|---|---|
| Name | Tadam! | site |
| URL | https://tadamevents.com/ | `astro.config.mjs` |
| What it is | A personal live trivia game show for events. Your stories, photos and inside jokes become the game; a host on the big screen asks the questions and tells the story behind each answer; guests play from their phones. | homepage |
| Players join | Scan a QR code on the screen, in the phone's browser, nothing to download | FAQ |
| Length | About 10 to 15 minutes | FAQ |
| Delivery | Private game link by email within 24 hours of payment; edit questions before you play | FAQ, `pricing.ts` |
| Remote guests | Share the big screen on Zoom, Google Meet or Microsoft Teams; guests at home join from their phones | FAQ |
| Hosts | A cast of invented characters; custom host from your own photos with the higher package; real person's face or voice only with explicit permission | FAQ |
| Pricing model | One-time purchase per game, no subscription; two packages; see the live pricing section. Paddle is the merchant of record | `pricing.ts`, `/terms` |
| Refund | Full refund within 14 days for any reason | FAQ, `/refunds` |
| Privacy | Content used only to make your game; not sold or used for ads; deleted when the link expires | FAQ, `/privacy` |
| Try first | 3 playable demos of fictional events | homepage |
| Good for | Birthdays and milestones, rehearsal dinners and weddings, bridal and couples showers, bachelorette parties, anniversaries, retirements, office holiday parties, family reunions, bar and bat mitzvahs, sweet sixteens | FAQ |
| Contact | hey@tadamevents.com (email only) | `site.ts` |
| Assets | Demo video `/demo/tadam-tom-demo-16x9.mp4` (93 s) with poster; hero clips; square 1:1 covers in `public/pinterest/` | repo |

Not used: any country or business details beyond the public email, the game backend, customer names. Testimonials exist (three supplied by Ilan) but a directory does not need them; if a directory asks for reviews, use only those three verbatim and with the supplied dates.

---

## AlternativeTo

Submit as a **new application**, then list it as an alternative to Kahoot! and Jackbox Games. Free. The official FAQ says a submitted app is reviewed and approved ([AlternativeTo FAQ](https://alternativeto.net/faq)). Third-party notes say they reject unreleased or very thin products; Tadam is live with a visible purchase flow, which helps. Dofollow status of the link is disputed; do not count on link value, count on the "alternative" searches.

**Name:** Tadam!

**Tagline / short description (under 150 characters):**
> A personal live trivia game show for parties, made from your stories and photos, hosted on the big screen. Guests play from their phones.

**Long description (about 120 words):**
> Tadam! turns the stories, photos and inside jokes of the person you're celebrating into a live trivia game show. A host on the big screen asks each question and, once everyone has answered, tells the story behind it, so nobody has to run the game and you get to enjoy the party. Guests scan a QR code and play in their phone's browser, with nothing to download, and a live leaderboard keeps the room competing. A game takes about 10 to 15 minutes. You send your material, receive a private game link by email within 24 hours, and can edit the questions before the party. It also works over Zoom, Google Meet or Microsoft Teams for guests at home. One-time purchase per game, no subscription.

**Category / type:** Web (browser based), commercial, one-time payment. Categories: Trivia and quiz games; Party games; Event entertainment.

**Alternative to (select):** Kahoot!, Jackbox Games. Optional: Quizizz, Mentimeter (only if the form lets you tie them honestly; Tadam is not a polling or classroom tool).

**Tags:** trivia, quiz, party game, live game show, birthday, wedding, event entertainment, multiplayer, big screen, personalized.

**"How is it different" note for the form or first comment (honest, no attacks):**
> Kahoot is a great quiz builder when you want to write and run the quiz yourself. Jackbox is great for replayable party packs. Tadam is for one celebration: the game is built from the guest of honor's own stories, and a host on the screen runs it.

**Screenshots to prepare (from existing assets):** big screen with a question, phone view with answers, leaderboard, host cast, the demo cards. Use demo footage only; no real customer game.

**Do not:** claim ratings, user counts or "most popular"; list as an alternative to products it is not comparable to; submit twice.

---

## SaaSHub

Free listing. Third-party guides say verifying the listing gives control of description, pricing and logo, and that you must reconfirm every few months; they also say adding real competitors and verifying the domain keeps you out of the back of the queue. Treat these as notes and confirm in SaaSHub's own submission form today.

**Name:** Tadam!
**Website:** https://tadamevents.com/
**Tagline:** A personal live trivia game show for events.
**Short description (140 characters):** Turn your stories and photos into a live trivia game. A host on the screen runs it, guests play on their phones.
**Long description:** use the AlternativeTo long description above.
**Category:** Event entertainment / Online games (pick the closest available; do not invent a category).
**Pricing model on the form:** One-time purchase per game, no subscription. Free demo available. (Enter the actual current package prices from the live pricing section if the form requires numbers; they live in `src/config/pricing.ts`.)
**Competitors to name:** Kahoot!, Jackbox Games. Optional: Mentimeter, Slido, AhaSlides (partial overlap only; say "audience participation" in the note, not "same product").
**Features list (from the site):** Personal trivia built from your material; on-screen host; no app for guests; live leaderboard; 10 to 15 minute game; remote guests via video call; private link; edit questions before the party.
**Verification:** add the domain, verify via email at tadamevents.com (hey@tadamevents.com forwards to the team).

---

## Product Hunt readiness checklist

Product Hunt is free and suits a **launch of a feature or new version**, not an ongoing channel (plan section 6). The official guide says the one hard rule is not to ask people directly to upvote ([Product Hunt launch guide](https://www.producthunt.com/launch/guide)); ask them to visit and comment. Blogs disagree about account age thresholds and vote weighting, so use an established personal account and check the current guide.

**Before choosing a date**
- [ ] A real launch hook exists (a new feature or version; candidate: the AI preview before payment on /create, if it is still new; no other feature is planned). No hook, no launch.
- [ ] A personal account that is more than a few weeks old and has real activity. No brand-only account. Decide the maker's real name and photo.
- [ ] Hunter decision: self-hunt is fine. Do not pay for hunting or votes.
- [ ] Pick a day with a full day to reply to every comment. Launches go live at 12:01 am Pacific.

**Assets**
- [ ] Name, tagline, short description, topics (check Product Hunt's current character limits and image sizes in its submission form; the drafts below are kept short to fit).
- [ ] Square thumbnail (logo from the repo brand assets).
- [ ] Gallery: 3 to 5 images or a short video (the hero clips or the 93-second demo trimmed). Demo footage only.
- [ ] Link to the live demo as the first call to action ("play the demo, no sign-up").
- [ ] First comment from the maker (below).
- [ ] UTM link: `?utm_source=producthunt&utm_medium=launch&utm_campaign=<launch-name>`.

**Draft copy**
- Tagline: `A personal trivia game show for your party`
- Description (under 260 characters): `Turn your stories, photos and inside jokes into a live trivia game show. A host on the big screen runs it, guests play from their phones with nothing to download. About 10 to 15 minutes. Try the demo first.`
- Maker first comment (fill brackets with true statements only):
  > Hi, I'm Tanya Rofman, one of the people behind Tadam. [One true sentence on why you made it. Do not invent it; leave blank if unsure.] You can play a demo game without signing up. Questions about how it works, what it needs on the night or what's coming next are welcome, and I'll answer every one today. If you try the demo, tell us which part felt clunky.

**Supporters:** a short list of real people who already know the product and will leave honest comments. Send no scripts and ask for no upvotes.

**Day of:** reply to every comment within the hour, post once on your own channels with the UTM link, no cross-posting to communities that ban promotion. **After:** thank commenters, log visits and purchases by `utm_campaign`, write down what to change.

---

## Indie Hackers and BetaList outline (builder story)

The plan says an honest build story works and a promotional post does not. We do not have a founder backstory on record, and CLAUDE.md forbids inventing one. This outline therefore uses only product and site facts plus **bracketed prompts for Tanya and Ilan to answer truthfully**. Skip any section you cannot answer honestly.

**Title options:** "I built a trivia game show that runs itself at your party" / "Personal trivia for events: what we've learned building it" (use only when there are real lessons).

**Outline**
1. **The problem (true statement about parties):** the dead moments at events, and the person who ends up hosting their own party. [Add one sentence of your own on why this problem mattered to you.]
2. **What we built:** a host on the big screen asks questions made from the guest of honor's stories and tells the story behind each answer; guests play from phones; no app; 10 to 15 minutes. Embed the demo video.
3. **How it works end to end (facts):** the organizer shares stories and photos, picks a host, the game link arrives by email within 24 hours, the organizer can edit questions, then plays it on the big screen.
4. **Decisions worth sharing (all from the repo, verify before posting):** one-time price per game instead of a subscription; a refund window; invented hosts by default and explicit permission for real faces and voices; guests need no app; remote guests can join via a shared screen on Zoom, Meet or Teams.
5. **What we got wrong or are still working on:** [fill honestly, for example whether the price feels right to buyers, delivery taking up to 24 hours, limited edits. Only things that are true.]
6. **Numbers:** leave out unless Tanya provides verified numbers (events played, countries). Plan open question 1 is unanswered.
7. **Ask:** one concrete ask, for example "what would make you trust a product like this for your own event?" Link to the demo. No upvote request.

**BetaList** is for products pre-launch or early; Tadam is live, so confirm the submission form still accepts it. If it does, use the short description and the demo video. If not, skip.

**Other directories named in the plan (Uneed, Peerlist):** same short and long descriptions; use only the free tiers. Do not pay for listings without asking Tanya.

---

## Tracking
Log each submission (date, URL, status, listing link, UTM used) in the tracking sheet in `06-weekly-routine-and-utm.md`. Directory UTM: `utm_source=alternativeto|saashub|producthunt|indiehackers|betalist`, `utm_medium=directory`, `utm_campaign=listing`.
