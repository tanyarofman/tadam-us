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
- A Bing search for "tadamevents.com trivia game" returned no results at all, so it says nothing about indexing. Last confirmed Bing reading: no pages indexed on 2026-12-07.
- Backlinks: 14 links from 8 domains.
- Spend: about $0.26.

## Open (Tanya)
- Check Bing indexing in Bing Webmaster Tools.
- Off-site mentions: the kit in `../seo/offsite/` (AlternativeTo, SaaSHub, community answers) is not posted as far as the records show.
- A "best personalized party trivia games" list article, headings first.
- Whether heytadam.com/en/ should point to tadamevents.com (a change in the other repository).
- Repeat the same questions in about a month.
