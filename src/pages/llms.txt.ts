/**
 * /llms.txt: a plain summary of Tadam! for AI assistants (ChatGPT, Gemini, Perplexity, Claude...),
 * with links to every blog article. Regenerated on each build from copy.en.ts and the blog.
 */
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { COPY } from "../content/copy.en";
import { PRICING, fillPrices } from "../config/pricing";

export const GET: APIRoute = async ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const posts = (await getCollection("blog", (p) => !p.data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
  const faq = COPY.faq.items
    .map((f) => `- ${f.q} ${fillPrices(f.a)}`)
    .join("\n");

  const body = `# Tadam!

> Tadam! is a personalized live trivia game show for events. You create it online in minutes from your stories, photos and inside jokes, a host runs the game on the big screen, and every guest plays from their phone, with no app to download. A game takes about 10 to 15 minutes. It costs ${fillPrices("{base}")} for the Basic package or ${fillPrices("{vip}")} for VIP, one-time.

Organizers tell the game creator about the guest of honor, add stories and photos, pick a ready-made host, and review and edit the drafted questions. After payment (processed by Paddle, the merchant of record), the game arrives by email as a private link within ${PRICING.deliveryHours} hours and works for ${PRICING.linkDays} days (Basic) or ${PRICING.vipLinkDays} days (VIP). Guests scan a QR code and answer in their phone's browser; a live leaderboard shows who knows the guest of honor best, and the winner is revealed at the end. Full refund within ${PRICING.refundDays} days of purchase.

## Who it's for
- ${COPY.eventsStrip.items.join(", ")}
- Companies and teams: office holiday parties, team building, offsites, farewell and retirement parties, welcoming new hires
- Families and friends: birthdays, showers, anniversaries, reunions and holiday gatherings

## How it works
${COPY.scene4.steps.map((s, i) => `${i + 1}. ${s.title} ${fillPrices(s.text)}`).join("\n")}

## Frequently asked questions
${faq}

## Pages
- [Home](${abs("/")}): what Tadam is, how it works, the hosts and the FAQ
- [Demo video](${abs("/#demo")}): a recording of a real game
- [Playable demo](${abs("/tom-demo")}): open it on a computer and join from your phone
- [Party trivia game](${abs("/party-trivia-game/")}): how a personalized party trivia game works and how to make one about someone
- [Tadam vs Jackbox vs Kahoot](${abs("/compare/jackbox-kahoot/")}): a fair comparison of the three and which fits which event
- [Kahoot alternative for weddings and parties](${abs("/compare/kahoot-alternative/")}): Kahoot and Tadam compared for celebrations
- [Jackbox alternative for big groups](${abs("/compare/jackbox-alternative/")}): Jackbox and Tadam compared on players, hosting and personal content
- [Mentimeter, Slido or Tadam](${abs("/compare/mentimeter-slido/")}): presenter tools versus a hosted celebration game
- [DIY trivia vs Tadam](${abs("/compare/diy-trivia-vs-tadam/")}): making your own party trivia or using a hosted game
- [Hire a trivia host or use Tadam](${abs("/compare/hire-a-trivia-host/")}): a live host versus an on-screen host
- [Blog](${abs("/blog/")}): party ideas, games and trivia for birthdays, weddings and showers, teams and holidays
- [Terms of Service](${abs("/terms")}), [Privacy Policy](${abs("/privacy")}), [Refund Policy](${abs("/refunds")})

## Articles
${posts.map((p) => `- [${p.data.title}](${abs(`/blog/${p.id}/`)}): ${p.data.answer}`).join("\n")}
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
