/**
 * Content for the event landing pages (template: src/components/pages/UseCasePage.astro).
 * Rules: American English (the hen party section is British), no dashes in copy, no prices (the template pulls them
 * from src/config/pricing.ts), no invented reviews or numbers. Sample questions are made-up examples and are labeled so.
 * `event` is the /create wizard tile id (src/content/create.ts), as the blog's /create links use.
 */
import { PACKAGES, PRICING } from "../config/pricing";
import type { GameCardData } from "../components/blog/GameCard.astro";

export interface UseCase {
  slug: string;
  /** Wizard event id for /create/?event=<id>. */
  event: string;
  /** "wedding trivia game": used in headings, the Product name and the price FAQ. */
  noun: string;
  seoTitle: string;
  description: string;
  eyebrow: string;
  h1: string;
  answer: string;
  problemH2: string;
  problem: string[];
  step1: string;
  questionsH2: string;
  questionsLead: string;
  questions: string[];
  extra?: { id: string; h2: string; html: string[] };
  faq: { q: string; a: string }[];
  blog: { slug: string; text: string }[];
  /** Other trivia game pages worth a link (path and text). */
  related?: { href: string; text: string }[];
  gameCard: GameCardData;
  ctaTitle: string;
}

export const USE_CASES: Record<string, UseCase> = {
  wedding: {
    slug: "wedding-trivia-game",
    event: "wedding",
    noun: "wedding trivia game",
    seoTitle: "Wedding Trivia Game About the Couple | Tadam!",
    description: "A wedding trivia game built from the couple's own stories. A host runs it on the big screen and every guest plays from their phone. No app needed.",
    eyebrow: "Wedding trivia game",
    h1: "A Wedding Trivia Game About the Couple, Played by Every Guest",
    answer: "Tadam! is a wedding trivia game built from the couple's stories and photos: a host runs it on the big screen at the reception, and every guest answers from their phone, with no app to download.",
    problemH2: "How do you fill the quiet moments at a wedding?",
    problem: [
      "<strong>With something the whole room can join at once.</strong> Cocktail hour drags, the gap between dinner and the first dance feels long, and a DJ playlist cannot make 100 guests who barely know each other talk.",
      "A trivia game about the couple fixes that, because every guest has a stake: the grandmother, the college roommate and the new coworker all get to guess how the couple met, who said \"I love you\" first and who is worse at directions. Our <a href=\"/blog/wedding-reception-games/\">wedding reception games</a> guide covers the other options if you want a mix.",
    ],
    step1: "Share the story of how you met, favorite memories, inside jokes and photos. Friends and family can send questions too.",
    questionsH2: "What are good wedding trivia questions?",
    questionsLead: "The best ones are about the couple's real story, with a funny wrong answer or two.",
    questions: [
      "Who said \"I love you\" first?",
      "Where was the couple's first date?",
      "Who is more likely to be late to the airport?",
      "What did the groom order on their very first dinner together?",
      "Which song do they always sing in the car?",
      "Who made the first move: the bride or the groom?",
      "What was the proposal's one thing that went wrong?",
    ],
    faq: [
      { q: "When during a wedding should you play a trivia game?", a: "Between dinner and the toasts, or during cocktail hour. The game takes about 10 to 15 minutes, so it fills a gap without slowing the schedule." },
      { q: "Can guests who are not at the venue play?", a: "Yes. Share the big screen on a video call and remote guests join from their phones with the same code, on the same leaderboard." },
    ],
    blog: [
      { slug: "wedding-reception-games", text: "Wedding reception games guests actually enjoy" },
      { slug: "newlywed-game-questions", text: "Newlywed game questions" },
      { slug: "mr-and-mrs-quiz-questions", text: "Mr and Mrs quiz questions" },
      { slug: "rehearsal-dinner-ideas", text: "Rehearsal dinner ideas" },
      { slug: "wedding-shoe-game-questions", text: "Wedding shoe game questions" },
    ],
    gameCard: { host: "ido", subject: "the couple", question: "Who said \"I love you\" first?", answers: ["The bride", "The groom", "They said it together", "Their dog, probably"], correct: 1, bubble: "That's a personalized wedding game!" },
    ctaTitle: "Make the game about your couple",
  },

  birthday: {
    slug: "birthday-trivia-game",
    event: "birthday",
    noun: "birthday trivia game",
    seoTitle: "Birthday Trivia Game Made About the Birthday Person | Tadam!",
    description: "A personalized birthday trivia game built from the guest of honor's stories. A host runs it on the big screen, every guest plays from a phone. No app needed.",
    eyebrow: "Birthday trivia game",
    h1: "A Birthday Trivia Game About the Birthday Person",
    answer: "Tadam! is a birthday trivia game where every question is about the guest of honor: you add their stories and photos, a host runs the game on the big screen, and every guest answers from their phone, with no app.",
    problemH2: "How do you keep a birthday party from going flat?",
    problem: [
      "<strong>Give the guests something to do together that is about the person they came for.</strong> Between the food and the cake there is usually a long stretch where people split into small groups and the birthday person gets a few toasts and little else.",
      "A birthday trivia game turns the whole room toward them: who knows the birthday person best, and what is the story behind each answer? It works for any age, from a first adult birthday to a big milestone like a <a href=\"/blog/40th-birthday-party-ideas/\">40th</a> or a <a href=\"/blog/50th-birthday-party-ideas/\">50th</a>.",
    ],
    step1: "Share stories, nicknames, favorite things and photos of the birthday person. Friends and family can add questions too.",
    questionsH2: "What are good birthday trivia questions?",
    questionsLead: "Pick questions only the people in the room can answer.",
    questions: [
      "What was the birthday person's first job?",
      "Which dish do they burn every time they cook?",
      "What was their nickname in school?",
      "Which movie can they quote word for word?",
      "How many times have they said \"five more minutes\" this week?",
      "Where did they go on their most memorable trip?",
      "What is the one thing they will never admit they are bad at?",
    ],
    faq: [
      { q: "What ages is a birthday trivia game good for?", a: "Teens through grandparents. Because the questions are about the birthday person, the game works at any age, and milestone birthdays like 30th, 40th, 50th and 60th are the most popular." },
      { q: "Can it be a surprise?", a: "Yes. The organizer builds the game and only they get the link, so the birthday person sees it for the first time at the party." },
    ],
    blog: [
      { slug: "birthday-party-games-for-adults", text: "Birthday party games for adults" },
      { slug: "birthday-party-ideas-for-adults", text: "Birthday party ideas for adults" },
      { slug: "40th-birthday-party-ideas", text: "40th birthday party ideas" },
      { slug: "50th-birthday-party-ideas", text: "50th birthday party ideas" },
      { slug: "60th-birthday-party-ideas", text: "60th birthday party ideas" },
    ],
    related: [{"href": "/30th-birthday-trivia-game/", "text": "30th birthday trivia game"}, {"href": "/40th-birthday-trivia-game/", "text": "40th birthday trivia game"}, {"href": "/50th-birthday-trivia-game/", "text": "50th birthday trivia game"}, {"href": "/60th-birthday-trivia-game/", "text": "60th birthday trivia game"}],
    gameCard: { host: "football", subject: "the birthday person", question: "What was Sam's nickname in college?", answers: ["Sunshine", "The Professor", "Turbo", "Pancake"], correct: 3, bubble: "That's a personalized birthday game!" },
    ctaTitle: "Make the game about the birthday person",
  },

  barbat: {
    slug: "bar-bat-mitzvah-game",
    event: "bar-bat",
    noun: "bar and bat mitzvah game",
    seoTitle: "Bar and Bat Mitzvah Game for the Party | Tadam!",
    description: "A bar or bat mitzvah party game built from the celebrant's stories. A host runs it on the big screen and kids and grandparents play from their phones.",
    eyebrow: "Bar and bat mitzvah game",
    h1: "A Bar and Bat Mitzvah Game Everyone From Kids to Grandparents Can Play",
    answer: "Tadam! is a bar and bat mitzvah party game built from the celebrant's own stories and photos: a host runs it on the big screen, and every guest, from friends to grandparents, answers from their phone, with no app.",
    problemH2: "How do you keep both kids and grandparents involved at a bar or bat mitzvah party?",
    problem: [
      "<strong>Play one game that all ages can win.</strong> The dance floor belongs to the kids, the tables belong to the adults, and the celebrant's grandparents often watch from the side.",
      "A trivia game about the celebrant mixes the crowd: school friends know the inside jokes, cousins know the family stories, and grandparents know the baby photos. Nobody needs to be good at games, only to know the celebrant.",
    ],
    step1: "Share the celebrant's hobbies, funny stories, favorite things and photos. Family and friends can send questions too.",
    questionsH2: "What are good bar and bat mitzvah trivia questions?",
    questionsLead: "Keep them playful and mix inside jokes with family stories.",
    questions: [
      "What was the celebrant's first word?",
      "Which video game could they play for hours?",
      "What is the name of their childhood stuffed animal?",
      "What did they want to be when they grew up, at age five?",
      "Which food will they eat every day if nobody stops them?",
      "Who in the family do they get their sense of humor from?",
      "What is the best prank they ever pulled on a sibling?",
    ],
    faq: [
      { q: "Is the game suitable for kids?", a: "Yes. The questions are written for your guest list, so you keep them friendly for all ages. Kids play from their own phones, and adults can answer next to them." },
      { q: "Can the celebrant see the questions beforehand?", a: "Only if you share the link. The organizer gets the private game link and can keep it secret until the party." },
    ],
    blog: [
      { slug: "family-trivia-questions", text: "Family trivia questions" },
      { slug: "how-well-do-you-know-me-questions", text: "How well do you know me questions" },
      { slug: "birthday-party-games-for-adults", text: "Party games for adults" },
    ],
    gameCard: { host: "superhero", subject: "the celebrant", question: "What did the celebrant want to be at age five?", answers: ["A firefighter", "A dinosaur", "A chef", "A garbage truck"], correct: 3, bubble: "That's a personalized party game!" },
    ctaTitle: "Make the game about your celebrant",
  },

  office: {
    slug: "office-holiday-party-game",
    event: "toast",
    noun: "office holiday party game",
    seoTitle: "Office Holiday Party Game About Your Team | Tadam!",
    description: "An office holiday party game built from your team's own stories. A host runs it on the big screen and everyone plays from their phone. No app needed.",
    eyebrow: "Office holiday party game",
    h1: "An Office Holiday Party Game About Your Own Team",
    answer: "Tadam! is an office holiday party game built from your team's stories and photos: a host runs it on the big screen, and everyone, in the room or on a video call, answers from their phone, with no app to download.",
    problemH2: "How do you make an office holiday party fun for the whole team?",
    problem: [
      "<strong>Give the whole team one thing to do together.</strong> At most office parties people drift into the same small groups, new hires stand near the snacks, and remote coworkers watch from a video tile. Gift swaps and games that need acting skills leave some of the team out.",
      "A trivia game about the team works because nobody has to perform. Everyone knows a different piece of the year: the launch that went late, the running joke from the group chat, the person who always arrives first. Our <a href=\"/blog/office-christmas-party-games/\">office party games</a> guide has more ideas to pair it with, and the game is not tied to one holiday, so it fits any end-of-year or seasonal party.",
    ],
    step1: "Share the team's inside jokes, milestones from the year, favorite office legends and photos. Coworkers can send questions too.",
    questionsH2: "What are good questions for an office holiday party trivia game?",
    questionsLead: "Keep them friendly and about the whole team, never about one person's mistakes.",
    questions: [
      "Which coworker brings snacks to every meeting?",
      "Who has been on the team the longest?",
      "What was the name of the project that finally shipped this year?",
      "Whose desk has the most plants?",
      "Which team member once joined a video call from a car?",
      "What was the most used phrase in this year's meetings?",
      "Who is most likely to answer \"you're on mute\" first?",
    ],
    faq: [
      { q: "Can remote coworkers join the party game?", a: "Yes. Share the big screen on Zoom, Google Meet or Teams, and coworkers at home join from their phones on the same leaderboard as the people in the room." },
      { q: "Does the game fit any holiday, or only Christmas?", a: "It fits any of them. The questions are about your team, so the game works for an end-of-year party, a Christmas or Hanukkah celebration, or a summer party, and you choose the host and the tone." },
      { q: "How far ahead should we create the game?", a: `Create it at least two days before the party. The game link arrives by email within ${PRICING.deliveryHours} hours of payment, and you can edit the questions afterward.` },
    ],
    blog: [
      { slug: "office-christmas-party-games", text: "Office Christmas party games" },
      { slug: "team-trivia-for-work", text: "Team trivia for work" },
      { slug: "virtual-trivia-games-for-work", text: "Virtual trivia games for work" },
      { slug: "all-hands-meeting-ideas", text: "All-hands meeting ideas" },
      { slug: "team-building-activities-for-work", text: "Team building activities for work" },
    ],
    related: [
      { href: "/team-building-trivia/", text: "Team building trivia" },
      { href: "/retirement-party-game/", text: "Retirement party game" },
    ],
    gameCard: { host: "santa", subject: "your team", question: "Who on the team has never once said \"you're on mute\"?", answers: ["Nobody", "The newest hire", "The manager", "The one who always mutes"], correct: 0, bubble: "That's a personalized office party game!" },
    ctaTitle: "Make the game about your team",
  },

  retirement: {
    slug: "retirement-party-game",
    event: "farewell",
    noun: "retirement party game",
    seoTitle: "Retirement Party Game About the Retiree | Tadam!",
    description: "A retirement party game built from the retiree's career stories. A host runs it on the big screen and coworkers, family and friends play from their phones.",
    eyebrow: "Retirement party game",
    h1: "A Retirement Party Game About the Retiree's Career and Stories",
    answer: "Tadam! is a retirement party game built from the retiree's career stories and photos: a host runs it on the big screen, and coworkers, family and friends answer from their phones, with no app to download.",
    problemH2: "How do you make a retirement party more than speeches and cake?",
    problem: [
      "<strong>Let the guests tell the retiree's story together, as a game.</strong> A retirement party mixes people who rarely meet: coworkers from different years, family and old friends. Speeches honor the retiree, but they leave most of the room listening.",
      "A trivia game gives everyone a role. Coworkers know the office legends, family knows the person outside work, and the retiree gets to hear the room laugh at stories they had forgotten. Our <a href=\"/blog/retirement-party-ideas/\">retirement party ideas</a> guide has more ways to build the evening around it.",
    ],
    step1: "Share career milestones, office legends, hobbies and photos. Coworkers and family can send questions too.",
    questionsH2: "What are good retirement party trivia questions?",
    questionsLead: "Mix the career with the person behind it.",
    questions: [
      "In what year did the retiree start at the company?",
      "How did they answer the office phone in their first year?",
      "Which meeting snack did they never share?",
      "How many times did they say \"back in my day\" at the last team lunch?",
      "What do they plan to do on the first Monday of retirement?",
      "Which coworker did they train in the first week?",
      "What is the retiree's legendary office habit?",
    ],
    faq: [
      { q: "Can remote coworkers join?", a: "Yes. Share the big screen on Zoom, Google Meet or Teams, and coworkers at home join from their phones on the same leaderboard." },
      { q: "How far ahead should we create the game?", a: `Create it at least two days before the party. The game link arrives by email within ${PRICING.deliveryHours} hours of payment, and you can edit the questions afterward.` },
    ],
    blog: [
      { slug: "retirement-party-ideas", text: "Retirement party ideas" },
      { slug: "team-trivia-for-work", text: "Team trivia for work" },
      { slug: "all-hands-meeting-ideas", text: "All-hands meeting ideas" },
      { slug: "virtual-trivia-games-for-work", text: "Virtual trivia games for work" },
    ],
    gameCard: { host: "movie", subject: "the retiree", question: "What was the retiree's famous lunch order?", answers: ["Tuna melt", "Cold pizza", "The same salad", "Whatever was left"], correct: 2, bubble: "That's a personalized retirement game!" },
    ctaTitle: "Make the game about your retiree",
  },

  bachelorette: {
    slug: "bachelorette-party-game",
    event: "bachelor",
    noun: "bachelorette party game",
    seoTitle: "Bachelorette Party Game: How Well Do You Know the Bride | Tadam!",
    description: "A bachelorette and hen party game built from the bride's stories. A host runs it on the big screen and the whole group plays from their phones. No app.",
    eyebrow: "Bachelorette party game",
    h1: "A Bachelorette Party Game: Who Knows the Bride Best?",
    answer: "Tadam! is a bachelorette party game built from the bride's own stories and photos: a host runs it on the big screen, and every guest answers from their phone, with no app, to find out who knows her best.",
    problemH2: "How do you get a bachelorette party group laughing together?",
    problem: [
      "<strong>Start with a shared game about the bride.</strong> A bachelorette group usually mixes college friends, family and coworkers who have never met, and the first hour can feel stiff.",
      "A trivia game about the bride breaks the ice fast: everyone has a story to add, the wrong answers make people laugh, and the group has a reason to talk. It fits at a rental house, a restaurant back room or a lounge with a TV. See our <a href=\"/blog/bachelorette-party-games/\">bachelorette party games</a> guide for more ideas to mix in.",
    ],
    step1: "Share the bride's stories, her spicy secrets, favorite things and photos. The bridal party can send questions too.",
    questionsH2: "What are good bachelorette trivia questions?",
    questionsLead: "Keep them fun and a little cheeky, with a story behind each answer.",
    questions: [
      "What was the bride's worst haircut?",
      "Which of her exes does she still pretend not to remember?",
      "What was the first thing she said about the groom?",
      "Which song does she demand at every karaoke night?",
      "Where did the bride and her maid of honor meet?",
      "What is her go-to drink order?",
      "What is the bride's most embarrassing college story?",
    ],
    extra: {
      id: "hen-party",
      h2: "Is there a hen party version of the game?",
      html: [
        "<strong>Yes, it is the same game, for a hen party or a hen do.</strong> If you are organising a hen weekend in the UK, Ireland or Australia, you build it in exactly the same way: the bride's friends add their favourite stories, and the host runs the quiz on the big screen.",
        "It suits a hen party in a rented house, a pub function room or a hotel suite. Our <a href=\"/blog/hen-party-games/\">hen party games</a> guide has more ideas, and the bride can play along on her own phone like everyone else.",
      ],
    },
    faq: [
      { q: "Can the bride take part?", a: "Yes. She plays from her own phone like everyone else, or you can keep the game a surprise and have her answer questions about herself." },
      { q: "Is it only for bachelorette parties?", a: "No. The same game works for a hen party, a bridal shower or a girls' weekend, and a bachelor party works too." },
    ],
    blog: [
      { slug: "bachelorette-party-games", text: "Bachelorette party games" },
      { slug: "hen-party-games", text: "Hen party games" },
      { slug: "bridal-shower-games", text: "Bridal shower games" },
      { slug: "stag-do-ideas", text: "Stag do ideas" },
      { slug: "how-well-do-you-know-me-questions", text: "How well do you know me questions" },
    ],
    gameCard: { host: "hen", subject: "the bride", question: "Which song does the bride demand at every karaoke night?", answers: ["Dancing Queen", "Livin' on a Prayer", "Wannabe", "Hotel California"], correct: 1, bubble: "That's a personalized bachelorette game!" },
    ctaTitle: "Make the game about your bride",
  },

  bridalshower: {
    slug: "bridal-shower-game",
    event: "wedding",
    noun: "bridal shower game",
    seoTitle: "Bridal Shower Game: A Trivia Game About the Bride | Tadam!",
    description: "A bridal shower game built from the bride's stories. A host runs it on the big screen and every guest, from grandma to the bridesmaids, plays from a phone.",
    eyebrow: "Bridal shower game",
    h1: "A Bridal Shower Game That Is All About the Bride",
    answer: "Tadam! is a bridal shower game built from the bride's stories and photos: a host runs it on the big screen, and every guest, from grandma to the bridesmaids, answers from their phone, with no app to download.",
    problemH2: "How do you get a bridal shower to feel less like a lineup of paper games?",
    problem: [
      "<strong>Replace the pen-and-paper games with one game the whole room plays together.</strong> Showers mix generations: the bride's mother and grandmother, the future in-laws, friends and coworkers. Paper games get filled in quietly and nobody shares.",
      "A trivia game about the bride puts everyone on the same screen, and the funny part is hearing which guests know her best. It pairs well with the <a href=\"/blog/bridal-shower-trivia-questions/\">bridal shower trivia questions</a> you may already be planning.",
    ],
    step1: "Share the bride's stories, how she met the groom, favorite things and photos. The bridal party can send questions too.",
    questionsH2: "What are good bridal shower trivia questions?",
    questionsLead: "Keep them warm and funny so grandma can play too.",
    questions: [
      "What was the bride's first job?",
      "Where did the bride and groom meet?",
      "What is the bride's favorite childhood memory with her mother?",
      "Which dessert would she pick over any other?",
      "What was her dream wedding location as a kid?",
      "How many times did she change her dress?",
      "What does the groom say is her best quality?",
    ],
    faq: [
      { q: "Is it good for mixed generations?", a: "Yes. Grandparents and kids can play from a phone as easily as the bridesmaids. No account or app is needed." },
      { q: "Do we need to be in the same room?", a: "No. Host the shower at a venue or at home, and share the screen on a video call so far-away family can play too." },
    ],
    blog: [
      { slug: "bridal-shower-games", text: "Bridal shower games" },
      { slug: "bridal-shower-trivia-questions", text: "Bridal shower trivia questions" },
      { slug: "couples-shower-games", text: "Couples shower games" },
      { slug: "engagement-party-games", text: "Engagement party games" },
    ],
    gameCard: { host: "engagement", subject: "the bride", question: "Where did the bride and groom meet?", answers: ["At a friend's barbecue", "On a train", "At the office", "In a bookstore"], correct: 0, bubble: "That's a personalized shower game!" },
    ctaTitle: "Make the game about your bride",
  },

  reunion: {
    slug: "family-reunion-game",
    event: "family",
    noun: "family reunion game",
    seoTitle: "Family Reunion Game for All Ages | Tadam!",
    description: "A family reunion game built from your own family stories. A host runs it on the big screen and every relative plays from a phone. No app needed.",
    eyebrow: "Family reunion game",
    h1: "A Family Reunion Game Built From Your Own Family Stories",
    answer: "Tadam! is a family reunion game built from your family's stories and photos: a host runs it on the big screen, and relatives of every age answer from their phones, with no app to download.",
    problemH2: "How do you get a big family reunion to play one game together?",
    problem: [
      "<strong>Make the questions about the family, so every branch has something to add.</strong> Reunions bring together cousins who barely know each other, kids who run off and elders who sit at one table.",
      "A trivia game about the family gives everyone a reason to gather round the screen: older relatives know the origin stories, kids know the new inside jokes, and the surprises make the whole room laugh. It pairs with the <a href=\"/blog/family-reunion-games/\">family reunion games</a> you may already have planned.",
    ],
    step1: "Share family stories, old photos, funny nicknames and traditions. Relatives can send questions too.",
    questionsH2: "What are good family reunion trivia questions?",
    questionsLead: "Mix the legends with the new stories.",
    questions: [
      "Who in the family has the most famous cooking disaster?",
      "What was the name of Grandpa's first car?",
      "Which cousin once got lost at the family picnic?",
      "In what year did the family first gather in this town?",
      "Which recipe has been passed down through four generations?",
      "Who always falls asleep first at the holiday table?",
      "What did Grandma say whenever someone left the door open?",
    ],
    faq: [
      { q: "How many relatives can play?", a: `The Basic package covers up to ${PACKAGES[0].participants} participants and VIP up to ${PACKAGES[1].participants}.` },
      { q: "Can relatives who could not travel join?", a: "Yes. Share the big screen on a video call, and anyone at home plays from their phone on the same leaderboard." },
    ],
    blog: [
      { slug: "family-reunion-games", text: "Family reunion games" },
      { slug: "family-trivia-questions", text: "Family trivia questions" },
      { slug: "thanksgiving-family-games", text: "Thanksgiving family games" },
      { slug: "how-well-do-you-know-me-questions", text: "How well do you know me questions" },
    ],
    gameCard: { host: "cartoon", subject: "your family", question: "Who in the family has the most famous cooking disaster?", answers: ["Uncle Joe", "Aunt Linda", "Grandma", "Cousin Mike"], correct: 0, bubble: "That's a personalized family game!" },
    ctaTitle: "Make the game about your family",
  },

  anniversary: {
    slug: "anniversary-game",
    event: "anniversary",
    noun: "anniversary game",
    seoTitle: "Anniversary Party Game About the Couple | Tadam!",
    description: "An anniversary game built from the couple's story. A host runs it on the big screen and family and friends play from their phones. No app needed.",
    eyebrow: "Anniversary game",
    h1: "An Anniversary Game That Tells the Couple's Story",
    answer: "Tadam! is an anniversary game built from the couple's story and photos: a host runs it on the big screen, and family and friends answer from their phones, with no app, to find out who knows the couple best.",
    problemH2: "How do you make an anniversary party about the couple, not just a dinner?",
    problem: [
      "<strong>Let the guests relive the couple's story together, as a game.</strong> A 25th or 50th anniversary gathers people from different chapters of the couple's life, but a dinner and a toast leave most of them watching.",
      "A trivia game about the couple gives every generation a part: grandchildren guess the first date, old friends remember the early years, and the couple hears the room laugh at details they had forgotten. See our <a href=\"/blog/50th-anniversary-party-ideas/\">50th anniversary party ideas</a> for more to build around it.",
    ],
    step1: "Share how the couple met, milestones, traditions and photos from over the years. Family and friends can send questions too.",
    questionsH2: "What are good anniversary trivia questions?",
    questionsLead: "Lean on the couple's real history, with room for gentle teasing.",
    questions: [
      "Where was the couple's first date?",
      "What year did they move into their first home?",
      "Who usually says sorry first after an argument?",
      "What song played at their wedding first dance?",
      "Which of them cooks on weekends?",
      "What is the couple's favorite thing to do together?",
      "What did the groom wear to the first meeting with the in-laws?",
    ],
    faq: [
      { q: "Which anniversaries is it good for?", a: "Any. First anniversaries and big milestones like the 25th and 50th are the most popular, because guests have the most stories to share." },
      { q: "Can the couple play too?", a: "Yes. They can play from their phones, or you can keep the game a surprise and let the guests compete." },
    ],
    blog: [
      { slug: "50th-anniversary-party-ideas", text: "50th anniversary party ideas" },
      { slug: "mr-and-mrs-quiz-questions", text: "Mr and Mrs quiz questions" },
      { slug: "newlywed-game-questions", text: "Newlywed game questions" },
      { slug: "how-well-do-you-know-me-questions", text: "How well do you know me questions" },
    ],
    gameCard: { host: "valentine", subject: "the couple", question: "Where was the couple's first date?", answers: ["A bowling alley", "A diner", "The beach", "A friend's wedding"], correct: 1, bubble: "That's a personalized anniversary game!" },
    ctaTitle: "Make the game about your couple",
  },
  birthday30: {
    slug: "30th-birthday-trivia-game",
    event: "round-birthday",
    noun: "30th birthday trivia game",
    seoTitle: "30th Birthday Trivia Game About the Guest of Honor | Tadam!",
    description: "A 30th birthday trivia game built from the guest of honor's life stories. A host runs it on the big screen and every guest plays from a phone. No app needed.",
    eyebrow: "30th birthday trivia game",
    h1: "A 30th Birthday Trivia Game Built From Their Life Stories",
    answer: "Tadam! is a 30th birthday trivia game: you add stories and photos from the guest of honor's life, a host runs it on the big screen, and every guest answers from their phone, with no app to download.",
    problemH2: "How do you make a 30th birthday party feel like more than dinner and a toast?",
    problem: [
      "<strong>Turn the night into a shared look back at the person's twenties.</strong> A 30th mixes college friends, coworkers and family, and these groups rarely talk to each other.",
      'A trivia game about the birthday person gives them a common topic. Our <a href="/blog/30th-birthday-ideas/">30th birthday ideas</a> cover the rest of the night, and the game fills the gap between dinner and the cake.',
    ],
    step1: "Share stories from each decade, nicknames, favorite things and photos. Friends and family can add questions too.",
    questionsH2: "What are good 30th birthday trivia questions?",
    questionsLead: 'Keep the questions in their twenties, with a few from childhood.',
    questions: ['What was their very first apartment like?', 'Which show did they binge in college?', 'What was their first concert?', 'Which city did they swear they would move to?', 'What is their signature dance move?', 'Who was their college roommate?', 'Which dish do they cook for every date?'],
    faq: [
      { q: "Can it be a surprise 30th birthday?", a: "Yes. The organizer builds the game and only they get the link, so the guest of honor sees it for the first time at the party." },
      { q: "Is it good for mixed ages?", a: 'Yes. College friends, coworkers and parents all play from their phones, and the questions mix inside jokes with family stories.' },
    ],
    blog: [{'slug': '30th-birthday-ideas', 'text': '30th birthday ideas'}, {'slug': 'birthday-party-games-for-adults', 'text': 'Birthday party games for adults'}, {'slug': 'birthday-party-ideas-for-adults', 'text': 'Birthday party ideas for adults'}],
    related: [{"href": "/birthday-trivia-game/", "text": "Birthday trivia game"}, {"href": "/40th-birthday-trivia-game/", "text": "40th birthday trivia game"}, {"href": "/50th-birthday-trivia-game/", "text": "50th birthday trivia game"}, {"href": "/60th-birthday-trivia-game/", "text": "60th birthday trivia game"}],
    gameCard: {'host': 'lian', 'subject': 'the birthday person', 'question': 'Which show did they binge all through college?', 'answers': ['Friends', 'The Office', 'Survivor', 'Anything with dragons'], 'correct': 1, 'bubble': "That's a personalized 30th game!"},
    ctaTitle: "Make the game about your 30th-year-old",
  },

  birthday40: {
    slug: "40th-birthday-trivia-game",
    event: "round-birthday",
    noun: "40th birthday trivia game",
    seoTitle: "40th Birthday Trivia Game About the Guest of Honor | Tadam!",
    description: "A 40th birthday trivia game built from the guest of honor's life stories. A host runs it on the big screen and every guest plays from a phone. No app needed.",
    eyebrow: "40th birthday trivia game",
    h1: "A 40th Birthday Trivia Game Built From Their Life Stories",
    answer: "Tadam! is a 40th birthday trivia game: you add stories and photos from the guest of honor's life, a host runs it on the big screen, and every guest answers from their phone, with no app to download.",
    problemH2: "How do you make a 40th birthday party feel like more than dinner and a toast?",
    problem: [
      '<strong>Let the room tell the story of two decades of friendship.</strong> A 40th gathers school friends, work friends and family, and the toasts can only cover so much.',
      'A trivia game about the birthday person lets every group add its chapter. See our <a href="/blog/40th-birthday-party-ideas/">40th birthday party ideas</a> for more to pair with it.',
    ],
    step1: "Share stories from each decade, nicknames, favorite things and photos. Friends and family can add questions too.",
    questionsH2: "What are good 40th birthday trivia questions?",
    questionsLead: 'Mix school-days stories with the last decade.',
    questions: ['What was their first car?', 'What did they want to be at age ten?', 'Which band could they see every year?', 'What is their most-told story at parties?', 'Where did they spend their first trip abroad?', 'Which dish is theirs and theirs alone?', 'Who was their best friend in high school?'],
    faq: [
      { q: "Can it be a surprise 40th birthday?", a: "Yes. The organizer builds the game and only they get the link, so the guest of honor sees it for the first time at the party." },
      { q: "Is it good for mixed ages?", a: 'Yes. Friends from different decades and relatives of all ages play from their phones on the same leaderboard.' },
    ],
    blog: [{'slug': '40th-birthday-party-ideas', 'text': '40th birthday party ideas'}, {'slug': 'birthday-party-games-for-adults', 'text': 'Birthday party games for adults'}, {'slug': 'birthday-party-ideas-for-adults', 'text': 'Birthday party ideas for adults'}],
    related: [{"href": "/birthday-trivia-game/", "text": "Birthday trivia game"}, {"href": "/30th-birthday-trivia-game/", "text": "30th birthday trivia game"}, {"href": "/50th-birthday-trivia-game/", "text": "50th birthday trivia game"}, {"href": "/60th-birthday-trivia-game/", "text": "60th birthday trivia game"}],
    gameCard: {'host': 'ido', 'subject': 'the birthday person', 'question': 'What was their very first car?', 'answers': ['A rusty hatchback', 'A used minivan', 'A pickup truck', 'A bicycle, technically'], 'correct': 0, 'bubble': "That's a personalized 40th game!"},
    ctaTitle: "Make the game about your 40th-year-old",
  },

  birthday50: {
    slug: "50th-birthday-trivia-game",
    event: "round-birthday",
    noun: "50th birthday trivia game",
    seoTitle: "50th Birthday Trivia Game About the Guest of Honor | Tadam!",
    description: "A 50th birthday trivia game built from the guest of honor's life stories. A host runs it on the big screen and every guest plays from a phone. No app needed.",
    eyebrow: "50th birthday trivia game",
    h1: "A 50th Birthday Trivia Game Built From Their Life Stories",
    answer: "Tadam! is a 50th birthday trivia game: you add stories and photos from the guest of honor's life, a host runs it on the big screen, and every guest answers from their phone, with no app to download.",
    problemH2: "How do you make a 50th birthday party feel like more than dinner and a toast?",
    problem: [
      '<strong>Celebrate five decades with a game the whole room can play.</strong> A 50th mixes generations, from old friends to children and grandchildren, and a slideshow only holds attention for so long.',
      'A trivia game about the guest of honor makes the stories interactive. See our <a href="/blog/50th-birthday-party-ideas/">50th birthday party ideas</a> for more ways to build the evening.',
    ],
    step1: "Share stories from each decade, nicknames, favorite things and photos. Friends and family can add questions too.",
    questionsH2: "What are good 50th birthday trivia questions?",
    questionsLead: 'Go back to childhood, the early career and family life.',
    questions: ['What was their first job?', 'Which concert did they sneak out to?', 'Where did they spend their honeymoon?', 'What was their nickname as a kid?', 'Which song is theirs?', 'What did they cook for the first dinner party?', 'What did they want to be when they grew up?'],
    faq: [
      { q: "Can it be a surprise 50th birthday?", a: "Yes. The organizer builds the game and only they get the link, so the guest of honor sees it for the first time at the party." },
      { q: "Is it good for mixed ages?", a: 'Yes. Grandchildren, old friends and colleagues all play from phones, and no account or app is needed.' },
    ],
    blog: [{'slug': '50th-birthday-party-ideas', 'text': '50th birthday party ideas'}, {'slug': 'birthday-party-games-for-adults', 'text': 'Birthday party games for adults'}, {'slug': 'birthday-party-ideas-for-adults', 'text': 'Birthday party ideas for adults'}],
    related: [{"href": "/birthday-trivia-game/", "text": "Birthday trivia game"}, {"href": "/30th-birthday-trivia-game/", "text": "30th birthday trivia game"}, {"href": "/40th-birthday-trivia-game/", "text": "40th birthday trivia game"}, {"href": "/60th-birthday-trivia-game/", "text": "60th birthday trivia game"}],
    gameCard: {'host': 'movie', 'subject': 'the birthday person', 'question': 'What was their very first job?', 'answers': ['Paper route', 'Lifeguard', 'Waiting tables', 'Selling ice cream'], 'correct': 3, 'bubble': "That's a personalized 50th game!"},
    ctaTitle: "Make the game about your 50th-year-old",
  },

  birthday60: {
    slug: "60th-birthday-trivia-game",
    event: "round-birthday",
    noun: "60th birthday trivia game",
    seoTitle: "60th Birthday Trivia Game About the Guest of Honor | Tadam!",
    description: "A 60th birthday trivia game built from the guest of honor's life stories. A host runs it on the big screen and every guest plays from a phone. No app needed.",
    eyebrow: "60th birthday trivia game",
    h1: "A 60th Birthday Trivia Game Built From Their Life Stories",
    answer: "Tadam! is a 60th birthday trivia game: you add stories and photos from the guest of honor's life, a host runs it on the big screen, and every guest answers from their phone, with no app to download.",
    problemH2: "How do you make a 60th birthday party feel like more than dinner and a toast?",
    problem: [
      '<strong>Give the guests a way to honor six decades together.</strong> A 60th gathers family, lifelong friends and colleagues, and a few speeches rarely let everyone take part.',
      'A trivia game about the guest of honor puts every guest in the story. See our <a href="/blog/60th-birthday-party-ideas/">60th birthday party ideas</a> for more.',
    ],
    step1: "Share stories from each decade, nicknames, favorite things and photos. Friends and family can add questions too.",
    questionsH2: "What are good 60th birthday trivia questions?",
    questionsLead: 'Lean on stories only the family and old friends know.',
    questions: ['Where did they grow up?', 'What was their first car?', 'Which song was playing at their first dance?', 'Who was their closest childhood friend?', 'What did they do on their first day of work?', 'Which family recipe is theirs?', 'What trip are they still planning?'],
    faq: [
      { q: "Can it be a surprise 60th birthday?", a: "Yes. The organizer builds the game and only they get the link, so the guest of honor sees it for the first time at the party." },
      { q: "Is it good for mixed ages?", a: 'Yes. Grandchildren, siblings and friends of every age play from their phones, so nobody sits out.' },
    ],
    blog: [{'slug': '60th-birthday-party-ideas', 'text': '60th birthday party ideas'}, {'slug': '70th-birthday-party-ideas', 'text': '70th birthday party ideas'}, {'slug': 'birthday-party-games-for-adults', 'text': 'Birthday party games for adults'}],
    related: [{"href": "/birthday-trivia-game/", "text": "Birthday trivia game"}, {"href": "/30th-birthday-trivia-game/", "text": "30th birthday trivia game"}, {"href": "/40th-birthday-trivia-game/", "text": "40th birthday trivia game"}, {"href": "/50th-birthday-trivia-game/", "text": "50th birthday trivia game"}],
    gameCard: {'host': 'older-woman', 'subject': 'the birthday person', 'question': 'Where did they grow up?', 'answers': ['A small farm town', 'A big city', 'By the sea', 'On the road'], 'correct': 0, 'bubble': "That's a personalized 60th game!"},
    ctaTitle: "Make the game about your 60th-year-old",
  },
};
