/**
 * Event hubs: /events/ (the index) and /events/<id>/ (one per kind of event).
 * Each hub links its use-case pages (the money pages), its blog articles and the demo.
 * `articles` lists blog slugs by hand; `npm run check:links` fails if a published article is in no hub.
 * `pending: true` marks a link to a page another branch builds (see docs/history/2026-12-19-trust-hubs-footer.md);
 * remove the flag once that page is on main. The build does not read it; it is a reminder for the merge order.
 */
export interface HubPage {
  href: string;
  label: string;
  /** One plain sentence on what the page is for. */
  blurb: string;
  pending?: boolean;
}
export interface Hub {
  id: string;
  /** Short name used in nav, cards and breadcrumbs. */
  name: string;
  seoTitle: string;
  description: string;
  h1: string;
  /** The direct answer under the H1 (at most 50 words). */
  answer: string;
  /** Value of /create/?event= when it exists for this hub, otherwise omitted. */
  pages: HubPage[];
  articles: string[];
}

export const HUBS: Hub[] = [
  {
    id: "weddings",
    name: "Weddings and showers",
    seoTitle: "Wedding, Shower and Bachelorette Game Ideas | Tadam!",
    description: "Games, quizzes and trivia for the wedding weekend: reception, rehearsal dinner, bridal shower, bachelorette or hen party, and engagement parties.",
    h1: "Wedding, Shower and Bachelorette Game Ideas",
    answer: "Everything for the wedding weekend in one place: reception and rehearsal dinner games, shower and bachelorette ideas, and quizzes about the couple. A personalized Tadam! game about the couple fits any of them.",
    pages: [
      { href: "/wedding-trivia-game/", label: "Wedding trivia game", blurb: "A trivia game about the couple, hosted on the big screen.", pending: true },
      { href: "/bridal-shower-game/", label: "Bridal shower game", blurb: "A game about the bride that every guest can play.", pending: true },
      { href: "/bachelorette-party-game/", label: "Bachelorette party game", blurb: "A party game about the bride-to-be, played from phones.", pending: true },
      { href: "/anniversary-game/", label: "Anniversary game", blurb: "A trivia game built from the couple's story.", pending: true },
    ],
    articles: [
      "wedding-reception-games", "wedding-trivia-questions", "rehearsal-dinner-ideas", "mr-and-mrs-quiz-questions", "newlywed-game-questions", "wedding-shoe-game-questions",
      "bridal-shower-games", "bridal-shower-trivia-questions", "couples-shower-games", "engagement-party-ideas", "engagement-party-games",
      "bachelorette-party-games", "hen-party-games", "stag-do-ideas", "stag-and-doe-games", "50th-anniversary-party-ideas",
    ],
  },
  {
    id: "birthdays",
    name: "Birthdays",
    seoTitle: "Birthday Party Ideas and Games for Every Age | Tadam!",
    description: "Birthday party ideas and games by age, from 18th to 90th, plus theme parties and games for adults. Find your milestone and plan the party.",
    h1: "Birthday Party Ideas and Games for Every Age",
    answer: "Pick the birthday you are planning for: ideas and games from the 18th to the 90th, plus theme parties and games for adults. A personalized Tadam! game about the birthday person works at every age.",
    pages: [
      { href: "/birthday-trivia-game/", label: "Birthday trivia game", blurb: "A live trivia game about the birthday person.", pending: true },
    ],
    articles: [
      "18th-birthday-ideas", "21st-birthday-ideas", "25th-birthday-ideas", "30th-birthday-ideas", "35th-birthday-ideas", "40th-birthday-party-ideas", "45th-birthday-ideas",
      "50th-birthday-party-ideas", "55th-birthday-ideas", "60th-birthday-party-ideas", "65th-birthday-ideas", "70th-birthday-party-ideas", "75th-birthday-ideas",
      "80th-birthday-party-ideas", "90th-birthday-party-ideas", "sweet-16-party-ideas", "birthday-party-ideas-for-adults",
      "birthday-party-games-for-adults", "80s-theme-party", "90s-theme-party", "2000s-theme-party", "pass-the-parcel-tasks",
    ],
  },
  {
    id: "work",
    name: "Work and retirement",
    seoTitle: "Team Building, Office Party and Retirement Ideas | Tadam!",
    description: "Team building activities, office party games, all-hands ideas, virtual trivia for remote teams and retirement party ideas.",
    h1: "Team Building, Office Party and Retirement Ideas",
    answer: "Ideas for teams and workplaces: team building, office parties, all-hands meetings, remote and hybrid trivia, and retirement parties. A personalized Tadam! game works on one big screen or on a video call.",
    pages: [
      { href: "/team-building-trivia/", label: "Corporate events", blurb: "Live trivia for company events, in person or remote.", pending: true },
      { href: "/office-holiday-party-game/", label: "Office holiday party game", blurb: "A trivia game about your own team for any holiday party." },
      { href: "/retirement-party-game/", label: "Retirement party game", blurb: "A game built from the retiree's career and stories." },
    ],
    articles: [
      "team-building-activities-for-work", "team-trivia-for-work", "virtual-team-building-activities", "virtual-trivia-games-for-work",
      "all-hands-meeting-ideas", "office-christmas-party-games", "retirement-party-ideas", "icebreaker-questions",
    ],
  },
  {
    id: "family-holidays",
    name: "Family and holidays",
    seoTitle: "Family Gathering and Holiday Party Games | Tadam!",
    description: "Games and trivia for family reunions, baby showers, graduations and the holidays: Christmas, Hanukkah, Thanksgiving, New Year's Eve and more.",
    h1: "Family Gathering and Holiday Party Games",
    answer: "Games for the gatherings that bring several generations together: family reunions, graduations, baby showers and the holiday season. A personalized Tadam! game about your own family is the one everyone talks about.",
    pages: [
      { href: "/family-reunion-game/", label: "Family reunion game", blurb: "A trivia game about your own family, for every generation.", pending: true },
      { href: "/bar-bat-mitzvah-game/", label: "Bar and bat mitzvah game", blurb: "A trivia game about the guest of honor for the whole party.", pending: true },
    ],
    articles: [
      "family-reunion-games", "graduation-party-games", "baby-shower-games", "christmas-games-for-family", "christmas-trivia-questions",
      "christmas-quiz-questions", "hanukkah-games", "hanukkah-trivia", "thanksgiving-family-games", "friendsgiving-games",
      "new-years-eve-games", "new-years-trivia-questions", "valentines-day-party-ideas", "valentines-day-trivia-questions",
      "galentines-party-ideas", "super-bowl-party-games", "super-bowl-trivia-questions",
      "mothers-day-quiz-questions",
    ],
  },
  {
    id: "trivia-questions",
    name: "Trivia questions",
    seoTitle: "Trivia Questions and Quiz Ideas for Any Party | Tadam!",
    description: "Ready-to-use trivia questions: general knowledge, movies, music, family, pub quiz and how well do you know me. Then make a game about your own guests.",
    h1: "Trivia Questions and Quiz Ideas for Any Party",
    answer: "Free trivia questions by topic: general knowledge, film, music, family and pub quiz rounds. When you want questions about your own guests instead, a personalized Tadam! game builds them from your stories.",
    pages: [
      { href: "/party-trivia-game/", label: "Party trivia game", blurb: "How a personalized party trivia game works." },
      { href: "/examples/", label: "Example games and questions", blurb: "Sample questions and host scripts by event.", pending: true },
    ],
    articles: [
      "general-knowledge-trivia-questions", "movie-trivia-questions", "film-quiz-questions", "music-trivia-questions", "family-trivia-questions",
      "pub-quiz-questions", "how-well-do-you-know-me-questions",
    ],
  },
];

export const hubById = (id: string) => HUBS.find((h) => h.id === id);
/** The hub a blog article belongs to (first match). */
export const hubForArticle = (slug: string) => HUBS.find((h) => h.articles.includes(slug));

/** Planned money pages that other branches build; the footer and the hubs link to them. */
export const COMPARE_PAGES = [
  { href: "/compare/jackbox-kahoot/", label: "Tadam vs Jackbox vs Kahoot" },
  { href: "/compare/kahoot-alternative/", label: "Kahoot alternative", pending: true },
  { href: "/compare/jackbox-alternative/", label: "Jackbox alternative", pending: true },
  { href: "/compare/diy-trivia-vs-tadam/", label: "DIY trivia vs Tadam", pending: true },
  { href: "/compare/hire-a-trivia-host/", label: "Hire a trivia host?", pending: true },
] as const;
