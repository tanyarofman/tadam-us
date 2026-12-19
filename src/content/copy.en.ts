/**
 * All the site copy (English, for the US and Europe).
 * Rules: plain, warm American English, "you" for the organizers, no em-dashes.
 */

export const COPY = {
  /** The brand name as written in this language (logo label, page titles, structured data). */
  brand: "Tadam!",
  closing: {
    title: "So, who's Tadam worthy?",
    cta: "Create yours",
  },
  meta: {
    title: "Tadam! Personalized Trivia Game Show for Parties and Events",
    description:
      "A live trivia game show built from your guests' stories. Your host on the big screen, everyone plays from their phone. For birthdays, weddings and teams.",
    ogAlt: "Tadam! A personal game show for your event",
  },

  nav: {
    skip: "Skip to content",
  },

  hero: {
    /** Small keyword line above the H1 (organic plan, 2026-12-19): says what the product is without changing the brand headline. */
    eyebrow: "Personalized live trivia game show for parties",
    headline: "The moment everyone will remember.",
    /** The headline word that gets the magenta swoosh, and the word count before the line break (wide screens, 0 = none). */
    highlight: "remember",
    breakAfter: 0,
    sub: "Your stories, photos and inside jokes become a live trivia game show, with a host on the big screen and every guest playing from their phone.",
    ctaPrimary: "Create yours",
    ctaSecondary: "Watch the demo",
    loading: "Loading",
    nav: [
      { label: "Live Demos", href: "#demos" },
      { label: "How it Works", href: "#scene-4" },
      { label: "Our Hosts", href: "#hosts" },
      { label: "Pricing", href: "#pricing" },
      { label: "FAQ", href: "#faq" },
    ],
    navCta: "Create yours",
    navLabel: "Main navigation",
    loopLabel: "A synced demo of the game on the big screen and on a phone",
    loopCaption: "Guests join from their phones, no app needed",
  },

  eventsStrip: {
    label: "Events that Tadam! is a great fit for",
    items: [
      "Milestone Birthdays",
      "Rehearsal Dinners",
      "Bridal Showers",
      "Retirement Parties",
      "Office Holiday Parties",
      "Anniversaries",
      "Weddings",
      "Bachelorette Parties",
      "Bar and Bat Mitzvahs",
      "Team Building",
      "Family Reunions",
      "Sweet Sixteen",
    ],
  },

  scene1: {
    headline: "Every event has a moment when everyone is waiting for something.",
    highlight: "waiting",
    photoAlt: "Guests at an American Sweet Sixteen dinner sit around tables, eating and checking their phones before the game starts",
    hallLabel: "Illustration: an event hall with tables, a DJ booth and colorful lights. In the corner, bored guests on their phones.",
  },

  scene3: {
    burst: "Tadam!",
    headline: "Then the lights dim, the screen wakes up, and the host takes the stage.",
    demo: {
      label: "A demo game for Tom's 13th birthday: the big screen and the phone",
      play: "Play",
      pause: "Pause",
      unmute: "Turn sound on",
      mute: "Mute",
      fullscreen: "Full screen",
      replay: "Play again",
      hint: "Sound is off. Tap to listen.",
    },
  },

  scene4: {
    headline: "Create your game in minutes.",
    steps: [
      {
        title: "Tell us about your event.",
        text: "Type the stories, nicknames and inside jokes, and add a few photos.",
      },
      {
        title: "Pick a host and a vibe.",
        text: "Choose from our cast of ready-made hosts or create your own.",
      },
      {
        title: "Pay and play!",
        text: "Get your private game link by email within {deliveryHours} hours and edit the questions if needed.",
      },
    ],
    mock: {
      chatFrom: "Tadam! game creator",
      chatText: "Carol turns 50! She once drove to the wrong state for a wedding 😂",
      chatReply: "Love it! Add a photo and a few more stories",
      hostTitle: "Your host",
      atmosphereTitle: "Your vibe",
      boardTitle: "Carol's game",
      tiles: ["Question", "Photo", "Story", "Joke", "Question", "Host"],
    },
  },

  scene5: {
    headline: "Scan, play, and everyone answers together.",
    highlight: "together",
  },

  scene6: {
    leaderboardTitle: "Leaderboard",
    drumroll: "And the winner is...",
    players: [
      { name: "Grandma Rachel", score: 2840, winner: true },
      { name: "Maya, the best friend", score: 2710 },
      { name: "Uncle Joe", score: 2390 },
      { name: "Michel from work", score: 2150 },
      { name: "Dad", score: 1980 },
    ],
    headline: "In the end, everyone finds out who the real champions are",
  },

  scene7: {
    headline: "Want to see it for yourselves?",
    highlight: "yourselves",
    contact: "Create yours",
    cta: "Play the demo",
    buzzerLabel: "Press the buzzer to play the demo",
  },

  /**
   * Pricing section. No numbers here: prices live in src/config/pricing.ts, and {placeholders} are filled by `fillPrices`.
   * Paddle's website review needs the price visible without signing in.
   */
  pricing: {
    title: "Pick a package, get the whole show.",
    highlight: "whole show",
    perGame: "per game",
    oneTime: "One-time payment, no subscription",
    currencyLabel: "US dollars",
    sub: "Everything you need for a full game at your event.",
    packages: {
      basic: { host: "Pick a host from our cast of characters" },
      vip: { host: "Create your own custom host" },
    },
    cta: "Start Now",
  },

  demos: {
    title: "Pick an event below to play a live demo",
    highlight: "live demo",
    sub: "Fictional events. Real game-show fun. Jump in and try it for yourself.",
    cta: "Play demo",
    newTab: "opens in a new tab",
    items: [
      { title: "Monica and Chandler Wedding", event: "Wedding", image: "/demo/events/friends-logo-4ab35c8605.webp", alt: "Friends logo", href: "https://tadamevents.com/friends-demo" },
      { title: "Eleven's 18th Birthday", event: "Birthday", image: "/demo/events/stranger-things-logo-18d1838a79.webp", alt: "Stranger Things logo", href: "https://tadamevents.com/stranger-things-demo" },
      { title: "Homer's Retirement Party", event: "Retirement", image: "/demo/events/simpsons-logo-e29d7fc20f.webp", alt: "The Simpsons logo", href: "https://tadamevents.com/the-simpsons-demo" },
    ],
  },

  testimonials: {
    title: "Here's what our customers had to say!",
    items: [
      { id: "elizabeth-w", name: "Elizabeth W.", image: "/testimonials/elizabeth.webp", event: "Dad's birthday", rating: 5, reviewDate: "2026-11-21", quote: "Mom was convinced she knew everything about dad, so when she got the first question wrong, everyone laughed! Watching her finish last was the highlight of the birthday." },
      { id: "noah-h", name: "Noah H.", image: "/testimonials/noah.webp", event: "Wedding reception", rating: 5, reviewDate: "2026-10-09", quote: "It was so much more personal than traditional wedding entertainment. Every question brought back a memory or revealed a story. It was a bonding experience!" },
      { id: "susan-o", name: "Susan O.", image: "/testimonials/susan.webp", event: "Teammate's farewell party", rating: 5, reviewDate: "2026-09-14", quote: "Twenty years of office stories, inside jokes and questionable decisions turned into one competitive and hilarious game. We couldn't have planned a better farewell." },
    ],
  },

  /** Ready-made hosts; VIP also allows a custom host with the person's permission. */
  hosts: {
    titleLine1: "There's a host for",
    titleLine2: "every party.",
    sub: "Pick the face and the voice of your game from our cast of hosts",
    photosLabel: "Examples of hosts",
    alts: [
      "Host: a classic host in a blue suit",
      "Host: a young, smiling host in a purple jacket",
      "Host: an animated character in a purple suit",
      "Host: a smiling Santa Claus in a red suit",
      "Host: an original animated superhero in a teal and orange suit",
      "Host: an older woman with silver hair in a green blazer",
    ],
  },

  /**
   * FAQ. {placeholders} are filled by `fillPrices`. `link` turns its text inside the answer into a link
   * ("demo" opens the playable demo; anything else is a path on this site).
   */
  faq: {
    title: "Questions people ask us",
    items: [
      {
        q: "How much does it cost?",
        a: "The Basic package costs {base} and the VIP package costs {vip}. It's a one-time purchase, with no subscription. Outside the US you pay the equivalent in your currency, and taxes are calculated at checkout.",
      },
      {
        q: "How does it work?",
        a: "Tell us about your event and the guest of honor, then pick a host and we create the game. Your private game link arrives by email within {deliveryHours} hours, and you can edit the questions before you play. At the party, open the link on the big screen and guests join by scanning the code.",
      },
      {
        q: "Can we see an example first?",
        a: "Of course. Here are 3 demos of fictional events that let you play the games, answer questions and try the guests' experience. In the real game, participants join from their phones by scanning the QR code on the screen.",
        link: { text: "3 demos", href: "/#demos" },
      },
      {
        q: "How long does the game take?",
        a: "About 10 to 15 minutes. Long enough to get everyone excited, and short enough for the party to keep its pace.",
      },
      {
        q: "What do we need at the party?",
        a: "A TV or projector connected to a computer, an internet connection and a few minutes of everyone's attention. Guests scan the code on the screen and play in their phone's browser, with nothing to download.",
      },
      {
        q: "Can guests who aren't at the party play?",
        a: "Yes. Share the big screen on your video call (Zoom, Google Meet or Microsoft Teams), and guests at home join from their phones with the code on the screen or the game link, just like everyone in the room. They answer the same questions and appear on the same leaderboard.",
      },
      {
        q: "How is Tadam different from Kahoot or Jackbox?",
        a: "With Kahoot you build the quiz yourself, and someone has to run it: after each answer, a parent or the organizer usually steps in to tell the story behind it. In Tadam, the host on the screen does that for you. It asks each question, and once everyone has answered, it tells the story behind it, so nobody has to host and you get to enjoy the party too. Jackbox sells packs of party games with the same content for everyone, while Tadam is one game made from your guest of honor's stories and photos. See our full comparison.",
        link: { text: "full comparison", href: "/compare/jackbox-kahoot/" },
      },
      {
        q: "How soon do we get the game?",
        a: "Within {deliveryHours} hours of payment. Create it at least two days before the party to be safe.",
      },
      {
        q: "How long can we play it?",
        a: "Your private link works for {linkDays} days with Basic or {vipLinkDays} days with VIP, starting from delivery. After that, the game and everything you uploaded are deleted.",
      },
      {
        q: "Who sees our photos and stories?",
        a: "Only you and the guests you share the game link with. We use your content only to make your game, never sell it, never use it for advertising, and delete it after {linkDays} days with Basic or {vipLinkDays} days with VIP. See our privacy policy.",
        link: { text: "privacy policy", href: "/privacy" },
      },
      {
        q: "Can we get a refund?",
        a: "Yes. You can ask for a full refund within {refundDays} days of purchase, for any reason. See our refund policy.",
        link: { text: "refund policy", href: "/refunds" },
      },
      {
        q: "Can the host look or sound like someone we know?",
        a: "Yes. Choose from our cast of invented characters, or create a custom host from your own photos with VIP. To use a real person's face or voice, you must have their explicit permission first. For anyone under 18, get permission from their parent or legal guardian.",
      },
      {
        q: "What events is a trivia game good for?",
        a: "Any event where people know the guest of honor: birthdays and milestone birthdays, rehearsal dinners and weddings, bridal and couples showers, bachelorette parties, anniversaries, retirement parties, office holiday parties and team building, family reunions, bar and bat mitzvahs and sweet sixteens. The questions are built around your guest of honor and your crowd.",
      },
    ],
  },

  footer: {
    tagline: "A personal live trivia game show for your party.",
    gameLabel: "Tadam!",
    gameLinks: [
      { label: "Live Demos", href: "/#demos" },
      { label: "How it works", href: "/#scene-4" },
      { label: "Our hosts", href: "/#hosts" },
      { label: "Pricing", href: "/#pricing" },
      { label: "FAQ", href: "/#faq" },
      { label: "Party trivia game", href: "/party-trivia-game/" },
      { label: "Examples", href: "/examples/" },
      { label: "Blog", href: "/blog/" },
      { label: "About", href: "/about/" },
    ],
    /** Money pages by event (use-case pages). Built in separate branches; see docs/history/2026-12-19-trust-hubs-footer.md. */
    eventsLabel: "Games by event",
    eventsLinks: [
      { label: "Wedding trivia game", href: "/wedding-trivia-game/" },
      { label: "Birthday trivia game", href: "/birthday-trivia-game/" },
      { label: "Bar and bat mitzvah game", href: "/bar-bat-mitzvah-game/" },
      { label: "Retirement party game", href: "/retirement-party-game/" },
      { label: "Bachelorette party game", href: "/bachelorette-party-game/" },
      { label: "Bridal shower game", href: "/bridal-shower-game/" },
      { label: "Family reunion game", href: "/family-reunion-game/" },
      { label: "Anniversary game", href: "/anniversary-game/" },
      { label: "Corporate events", href: "/team-building-trivia/" },
      { label: "Office holiday party game", href: "/office-holiday-party-game/" },
    ],
    compareLabel: "Compare",
    compareLinks: [
      { label: "Tadam vs Jackbox vs Kahoot", href: "/compare/jackbox-kahoot/" },
      { label: "Kahoot alternative", href: "/compare/kahoot-alternative/" },
      { label: "Jackbox alternative", href: "/compare/jackbox-alternative/" },
      { label: "DIY trivia vs Tadam", href: "/compare/diy-trivia-vs-tadam/" },
      { label: "Hire a trivia host?", href: "/compare/hire-a-trivia-host/" },
    ],
    /** Popular articles: a link from every page helps the ones closest to Google's first page (organic report, 2026-12-02). */
    ideasLabel: "Party ideas",
    ideasLinks: [
      { label: "All events and ideas", href: "/events/" },
      { label: "Wedding and shower ideas", href: "/events/weddings/" },
      { label: "Birthday ideas by age", href: "/events/birthdays/" },
      { label: "Work and team ideas", href: "/events/work/" },
      { label: "60th birthday party ideas", href: "/blog/60th-birthday-party-ideas/" },
      { label: "40th birthday party ideas", href: "/blog/40th-birthday-party-ideas/" },
      { label: "30th birthday ideas", href: "/blog/30th-birthday-ideas/" },
      { label: "Sweet 16 party ideas", href: "/blog/sweet-16-party-ideas/" },
      { label: "Team building activities", href: "/blog/team-building-activities-for-work/" },
      { label: "Pass the parcel ideas", href: "/blog/pass-the-parcel-tasks/" },
    ],
    legalLabel: "Legal",
    legalLinks: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Refund Policy", href: "/refunds" },
    ],
    /** Reopens the cookie banner (src/components/ConsentBanner.astro). */
    cookieSettings: "Cookie settings",
    contactLabel: "Contact",
    /** The footer line is "© 2026 Tadam! Payments processed by Paddle.com." No legal name here (Tanya, 2026-12-09): it stays on /terms and /privacy. */
    copyrightName: "Tadam!",
    paddle: "Payments processed by Paddle.com.",
  },

  modal: {
    title: "Demo Video",
    close: "Close",
    videoLabel: "The Tadam! demo: a recording of the game for Tom's 13th birthday",
    cta: "Create yours",
  },

  /** The legal pages (/terms, /privacy, /refunds). Their text is in src/pages/*.astro, from the drafts in docs/paddle/. */
  legalPage: {
    back: "Back to the home page",
    /** Exactly as on the Paddle account: Paddle checks that the site and the account show the same legal name. */
    /** No country, street address or business number on this site (Tanya's decision, 2026-11-24): the US site has no connection to Israel. Contact is by email. */
    legalName: "Tanya Rofman",
    updated: "November 24, 2026",
    /** The privacy policy changed on its own date (Google Analytics added; Anthropic added for the preview, 2026-12-15). */
    privacyUpdated: "December 15, 2026",
  },

  /** Blog pages (index, article frame). The articles themselves are Markdown in src/content/blog-en/. */
  blog: {
    name: "Blog",
    headerBlog: "Blog",
    headerDemo: "Demo",
    headerCreate: "Create your game",
    headerHome: "Tadam! home page",
    headerNav: "Navigation",
    indexTitle: "The Tadam! blog | Event ideas, activities and quizzes",
    indexDescription:
      "Ideas for birthdays, weddings and showers, team events and holidays. Games that bring all the guests together, and trivia ready to play.",
    indexName: "The Tadam! blog",
    indexLead: "Ideas for events everyone remembers: birthdays, weddings and showers, team events and holidays.",
    filterLabel: "Filter articles by category",
    filterAll: "All",
    crumbs: "Breadcrumbs",
    updated: "Updated",
    answerAria: "The short answer",
    answerLabel: "In short",
    toc: "In this article",
    /** The category whose articles get the team wording in the end box. */
    teamCategory: "Companies and teams",
    /** The game card in the middle of every article and the end box (design: docs/superpowers/specs/2026-12-01-blog-game-card-design.md). */
    gameCard: {
      aria: "Try one Tadam! question",
      progress: "Question 3 of 8",
      tagline: "Your stories.",
      taglineAccent: "Their game.",
      demo: "Watch the demo",
      create: "Create your game",
      /** After the reader answers the card's question: "Now make one about the couple." */
      next: "Now make one about",
      /** The phone-only button that sticks to the bottom of an article: "Make a game about the couple" */
      sticky: "Make a game about",
      endTitle: "Make the party about",
      endTitleTeam: "Make the event about",
      endText: "A live trivia game built from your stories. Whoever knows them best wins.",
      endTextTeam: "A live trivia game built from your team's stories. Whoever knows the team best wins.",
      steps: ["Type in stories and photos", "Pick your host", "Play on the TV, guests answer by phone"],
      emailPrefix: "Questions?",
      emailLink: "Email us",
      /** One line under the short answer, above the article. */
      early: "Want one about your own people?",
      /** "Try it with their name": the card's question turns into one about the name the reader types. */
      nameLabel: "Try it with their name",
      namePlaceholder: "Type a first name",
      mineBubble: "You'd know if that's right!",
      mineNext: "Now finish the game for",
      mineCreate: "Finish the game",
      /** {name} is what the reader typed. The category picks the question. */
      mine: {
        Birthdays: { question: "What did {name} want to be at age ten?", answers: ["A vet", "A pop star", "An astronaut", "A chef"] },
        "Weddings and events": { question: "Where did {name} go on a first date?", answers: ["A bowling alley", "A food truck", "A museum", "A karaoke bar"] },
        "Holidays and family": { question: "What does {name} always do after dinner?", answers: ["Falls asleep", "Starts a game", "Eats leftovers", "Tells that story"] },
        "Companies and teams": { question: "What does {name} say in every meeting?", answers: ["Quick question", "Let's circle back", "You're on mute", "Can you see this?"] },
        Trivia: { question: "What was {name}'s first job?", answers: ["Paper route", "Lifeguard", "Barista", "Babysitter"] },
        "Bar and bat mitzvah": { question: "What did {name} want to be at age six?", answers: ["A firefighter", "A chef", "A pilot", "A zookeeper"] },
      },
    },
    /** The game card for articles without their own `gameCard` in the frontmatter, by category. */
    gameCardDefaults: {
      Birthdays: {
        host: "noa",
        subject: "the birthday star",
        question: "What did Sam spend a whole summer obsessed with?",
        answers: ["Magic tricks", "Skateboarding", "Baking bread", "Chess"],
        correct: 2,
        bubble: "Only Sam's people know that one!",
      },
      "Weddings and events": {
        host: "ido",
        subject: "the couple",
        question: "Where did Alex and Jordan have their first date?",
        answers: ["A bowling alley", "A food truck", "A museum", "A karaoke bar"],
        correct: 3,
        bubble: "Only their people know that one!",
      },
      "Holidays and family": {
        host: "lian",
        subject: "your family",
        question: "Who always falls asleep before dessert?",
        answers: ["Uncle Mike", "Grandma Rose", "Cousin Jess", "Dad"],
        correct: 0,
        bubble: "Only this family knows that one!",
      },
      "Companies and teams": {
        host: "ido",
        subject: "your team",
        question: "Who on the team once ran a marathon in a costume?",
        answers: ["Dana from sales", "Chris from IT", "Priya from HR", "The CEO"],
        correct: 1,
        bubble: "Only this team knows that one!",
      },
      Trivia: {
        host: "ido",
        subject: "the guest of honor",
        question: "What was Grandpa Joe's first car?",
        answers: ["A red pickup", "A VW Beetle", "A station wagon", "A motorcycle"],
        correct: 1,
        bubble: "No search engine knows that one!",
      },
      "Bar and bat mitzvah": {
        host: "cartoon",
        subject: "the guest of honor",
        question: "What did Ben want to be when he was six?",
        answers: ["A firefighter", "A chef", "A pilot", "A zookeeper"],
        correct: 3,
        bubble: "Only Ben's people know that one!",
      },
    },
    faqTitle: "Frequently asked questions",
    related: "More from the blog",
  },

} as const;
