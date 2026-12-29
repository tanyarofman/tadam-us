# 2026-12-26: "(not set)" on the dashboard, and a first AI visibility check

Branch `claude/modest-keller-8yzmbv`. Tanya asked why the dashboard shows "(not set)", to fix it, and what is missing to get visitors from AI assistants.

## "(not set)"
- Buttons: every Create button on the site sends its name. GA4 only keeps it since `placement` was registered as a custom dimension on 2026-12-06, so older clicks have none. This is the likely source of the 3 clicks; it was not checked by date, because this session has no access to GA4.
- Sources and first pages: visits for which Google recorded no source. Not recoverable.
- Changed: clear labels instead of "(not set)", with the page name for any later button without a name; a test that every Create button has a name; a separate "Visits from AI assistants" card that always lists the five main assistants; the AI finding moved up so it is not cut from the list.

## AI visibility (DataForSEO, US, `../seo/data/ai-visibility-us-2026-12-26.csv`)
- 5 buyer questions to ChatGPT (gpt-4.1-mini with web search), Perplexity (sonar) and Google AI Mode, plus "What is Tadam (tadamevents.com)?". One run each, so a sample, not a rate.
- Cited in 1 of 15 answers: Perplexity, "best personalized trivia game for a birthday party", as "Best overall".
- Asked by name, ChatGPT and Perplexity describe the product correctly. AI Mode returned an error for that question.
- Cited most: crowdpurr.com, crowdshow.io, triviaanywhere.com, kahoot.com, mentimeter.com. Often through their own "Kahoot alternatives" lists and pages per event.
- Perplexity also cites the English page of the Israeli site (heytadam.com/en/) as Tadam, so the two compete.
- Search checks for Bing from the cloud session are useless: it serves unrelated results there, also for competitors' sites. Tanya's Site Explorer on 2026-12-26: 29 URLs indexed (0 on 2026-12-07), 111 impressions, 2 clicks, home page last crawled 2026-12-19.
- Backlinks: 14 links from 8 domains.
- Spend: about $0.40 with the Bing checks and volumes below.

## Bing, all pages sent (same day, at Tanya's request)
- Live check as bingbot: all 112 sitemap pages answer 200, no `noindex`, correct canonical, IndexNow key file live.
- All 112 addresses sent to IndexNow and to Bing's own IndexNow address; both answered 200. That means received, not indexed.

## Comparison pages
- Six exist under `/compare/`. All compare Tadam with one or two products. The pages assistants cite for "Kahoot alternatives" are lists of many options.
- US searches a month: "games like kahoot" 2,900, "games like jackbox" 1,300, "kahoot alternative" 210, "jackbox alternatives" 110, "personalized trivia game" 30, "best party trivia games" 20.
- Tanya decided to leave heytadam.com/en/ as it is.

- Headings approved by Tanya the same day. `/compare/kahoot-alternative/` was rewritten at the same address as "Games Like Kahoot for Parties: 7 Options Compared": Tadam, Crowdshow, Crowdpurr, Jackbox, AhaSlides, Mentimeter, and slides and paper. Facts read on the official sites that day, logged in `../seo/sources.md`.

## Open (Tanya)
- AlternativeTo: submitted 2026-12-26 with Tanya's approval, free queue, status "Waiting for review". Future page: https://alternativeto.net/software/tadam-2/ (visible only to Tanya until approved, don't share or submit again). Alternatives added: Kahoot! and The Jackbox Party Pack. Listed price $99 to $149, release date 2026-11-26. The site says most apps in the free queue wait a very long time; paid review is $25 or $35 and was declined. Status check: scheduled task on 2027-01-26, 10:00.
- SaaSHub: submitted by Tanya 2026-12-29 as "Tadam Events" ("Tadam" was taken), Free queue, 1 to 12 weeks. Competitors: Kahoot!, Crowdpurr, AhaSlides, Quizizz, Mentimeter, Sli.do. Categories: Polls And Quizzes, Realtime Feedback, Interactive Presentations, Games, Event Management, Quiz Maker. Tanya registered an account and the listing was filled the same day at her request: logo, one image, $99 one-off starting price, description, release date 2026-11-26, three features, Web platform and three Q&A answers. Left empty on purpose: country, founders, the story, technologies and customers. Product verified 2026-12-29, approval pending. Page (opens without signing in): https://www.saashub.com/tadam-events SaaSHub asks that people, not AI agents, submit products.
- The rest of the kit in `../seo/offsite/` (community answers, partners, press) is not posted as far as the records show.
- Google indexing for `/compare/kahoot-alternative/`: requested 2026-12-26 in Search Console, added to the priority crawl queue.
- Bing Site Explorer: scheduled task on 2027-01-09, 09:30.
- Repeat the same questions in about a month.
