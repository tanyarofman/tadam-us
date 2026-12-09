# tadamevents.com: landing page copy (draft)

Adapted from the current English site (`src/content/copy.en.ts`) for a self-serve product sold through Paddle. Rules kept: parents addressed as "you" (plural sense), no em-dashes, generic hosts only, never real people. What changed and why is at the end.

## Meta

- **Title:** Tadam! A personal trivia game show for your party
- **Description:** Turn your stories and photos into a live trivia game show with a host on the big screen. Guests play from their phones. Create yours in minutes.

## Nav

How it works · Hosts · Pricing · FAQ · **Create yours**

## Hero

- **Headline:** The moment everyone will remember.
- **Sub:** Your stories, photos and inside jokes become a live trivia game show, with a host on the big screen and every guest playing from their phone.
- **Primary button:** Create yours
- **Secondary button:** Play the demo
- **Note under the buttons:** Guests join from their phones, no app needed

## Events strip

Birthdays · Bar and Bat Mitzvahs · Sweet Sixteen · Weddings · Anniversaries · Bachelor and Bachelorette Parties · Retirement Parties · Graduation Parties · Baby Showers · Family Reunions · Holiday Parties · Office Parties · Team Building

## Scene: the moment

- **Headline:** Every party has a moment when everyone is waiting for something.
- **Follow-up:** Then the lights dim, the screen wakes up, and the host takes the stage.

## How it works

**Headline:** Create your game in minutes.

1. **Tell us about the guest of honor.** Type or record the stories, nicknames and inside jokes, and add a few photos.
2. **Pick a host and a voice.** Choose from our cast of ready-made hosts.
3. **Review your questions.** We draft the questions from your stories. Edit, swap or delete any of them.
4. **Pay and get your link.** Your game arrives by email within 24 hours, as a private link.
5. **Play at the party.** Open the link on a TV or projector. Guests scan the code and play from their phones.

## Scene: the game

- **Headline:** Scan, play, and everyone answers together.
- **Follow-up:** In the end, everyone finds out who the real champions are.

## Hosts

- **Headline:** There's a host for every party.
- **Sub:** Pick the face and the voice of your game from our cast of hosts.
- **Image alts:** "Host: a classic host in a blue suit", "Host: a young, smiling host in a purple jacket", "Host: an animated character in a purple suit"

(Removed from the current site: the custom host "based on the aunt from America, the CEO". Hosts are invented characters only.)

## Pricing

- **Headline:** One price, the whole show.
- **Price card:**
  - (Superseded 2026-11-26: two packages, Basic $99 and VIP $149; see `src/config/pricing.ts`.) **$99** per game. In Europe you pay the same price in euros, converted at checkout. Taxes are calculated at checkout.
  - A game built from your stories and photos
  - Your choice of host and voice
  - Every guest plays from their phone, no app needed
  - Live leaderboard and a winner at the end
  - Edit the questions before you pay
  - Your private game link works for 30 days
  - Full refund within 14 days of purchase
  - **Button:** Create yours
- **Small print:** Payments are processed by Paddle, our merchant of record.

## What you need at the party

A TV or projector connected to a computer, an internet connection, and someone to pause the music for about 10 minutes. Guests don't download anything.

## FAQ

**How does it work?**
Tell us about the guest of honor, pick a host, review the questions and pay. Your game arrives by email as a private link. At the party, open the link on the big screen and guests join by scanning the code.

**Can we see an example first?**
Of course. Tom's game shows you the host, the questions and the guests' experience. Open it on a computer and join from your phone with the code on the screen.

**How long does the game take?**
About 10 to 15 minutes. Long enough to get everyone excited, and short enough for the party to keep its pace.

**What do we need at the party?**
A TV or projector, an internet connection and a few minutes of everyone's attention. Guests scan the code on the screen and play in their phone's browser.

**How soon do we get the game?**
Within 24 hours of payment. Create it at least two days before the party to be safe.

**How long can we play it?**
Your private link works for 30 days from delivery. After that, the game and everything you uploaded are deleted.

**Who sees our photos and stories?**
Only you and the guests you share the game link with. We use your content only to make your game. We never sell it, never use it for advertising, and delete it after 30 days. See our [privacy policy](/privacy).

**Can we get a refund?**
Yes. You can ask for a full refund within 14 days of purchase. See our [refund policy](/refunds).

**Can the host look or sound like someone we know?**
No. All our hosts are invented characters. We don't create hosts that copy a real person's face or voice.

**Which parties is it right for?**
Birthdays, bar and bat mitzvahs, weddings, anniversaries, graduations, retirements, office parties and family reunions. The questions are built around your guest of honor and your crowd.

## Closing CTA

- **Headline:** So, who's Tadam worthy?
- **Button:** Create yours

## Footer

- Links: How it works · Pricing · FAQ · Terms of Service · Privacy Policy · Refund Policy · Contact (hey@tadamevents.com)
- Line: © 2026 Tadam! Payments processed by Paddle.com. (no legal name in the footer since 2026-12-09)
- No country or address in the footer (Tanya, 2026-11-24: no connection to Israel on the site). The legal name stays, because Paddle checks it against the account.

## What changed from heytadam.com/en, and why

| Current /en | New site | Why |
|---|---|---|
| "Talk to us" / Messenger / "We build, you enjoy" | "Create yours" / wizard / "Create your game in minutes" | Paddle sells software, not done-for-you services |
| Prices hidden | $99 visible | Paddle requires visible prices |
| "Create a host based on the aunt from America, the CEO" | Invented hosts only | Paddle restricts impersonation of real people |
| "The game is yours to keep, play again and again" | "Your link works for 30 days" | Matches the 30-day deletion |
| Lead form | Removed (the wizard replaces it) | One clear path to buy |
| Israeli event list (holiday toasts, etc.) | US/EU events (graduation, baby shower, retirement) | Audience |
| "© Tadam!" | Legal name + "Payments processed by Paddle.com" | Paddle requires the legal name |
