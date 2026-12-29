/**
 * Copy and config for the game creator at /create (the order wizard). English only.
 * Ported from the draft built in tanyarofman/tadam-il (branch claude/stoic-albattani-id4pku, docs/order-flow-handoff.md).
 *
 * WHAT TANYA CHANGES HERE (everything else is wording):
 *  - EVENTS: the event tiles (label, icon, which question set they use).
 *  - HOSTS: host names, one-line descriptions, photos (public/create/hosts/).
 *  - The question lists (BIRTHDAY, MITZVAH, WEDDING...): about 9 per event, wired to the events in EVENTS.
 *  - CREATE.more.extra: the closing "anything else?" question.
 * Placeholders for now (2026-11-26): the host names and the events.
 *
 * Keep event ids, host ids and question ids stable once orders come in: they travel with every order.
 * Rules (CLAUDE.md): American English, "you", no em-dashes or en-dashes, no real people, no prices in the text
 * (prices come from src/config/pricing.ts), nothing from Israel.
 * `{name}` is replaced with what the customer typed.
 */

export type Shape = "person" | "couple" | "group";

export interface EventTile {
  id: string;
  label: string;
  shape: Shape;
  icon: string;
  /** How many questions the game aims for (the meter on the question screens). */
  target: number;
  /** Wording and prompts that replace the shape's own (for an event that needs a different flavor). */
  override?: Partial<ShapeConfig>;
}

export interface Prompt {
  chips?: string[];
  spicy?: boolean;
  id: string;
  label: string;
  hint: string;
  placeholder: string;
}

export interface ShapeConfig {
  nameLabel: string;
  namePlaceholder: string;
  nameHelp: string;
  extraLabel: string;
  extraPlaceholder: string;
  /** Prefilled game title. */
  title: string;
  sampleQuestion: string;
  sampleAnswers: string[];
  /** Index of the correct sample answer. */
  sampleCorrect: number;
  storiesTitle: string;
  storiesLead: string;
  prompts: Prompt[];
}

export interface Host {
  id: string;
  name: string;
  line: string;
  image: string;
}

/** How much written material counts as one question (starting heuristic, tune with the game generator). */
export const MATERIAL = {
  /** An answer shorter than this does not count as answered. */
  minChars: 8,
  /** No game is paid for without material for this many questions (Tanya, 2026-12-17; asked before payment since 2026-12-29), and the most one game holds. */
  minQuestions: 8,
  maxQuestions: 12,
  /** Characters of story that make one question. */
  charsPerQuestion: 60,
  /** One prompt cannot feed more than this many questions, so one long story is not enough alone. */
  maxPerPrompt: 3,
  /** A photo is worth this many questions. */
  perPhoto: 1,
  maxPhotos: 3,
};

export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

/**
 * How the questions are written (Tanya, 2026-11-26):
 *  - About 10 screens per event: 9 questions for that kind of event, then "anything else?". One question per screen.
 *  - Easy facts first (names, favorites), stories later, so people get going before they need to think.
 *  - Each label is one plain question. The hint says what helps and gives permission to keep it short or skip.
 *  - Buyers often do not know an answer on the spot (a show's name, a funny story), so hints say they can skip
 *    and come back: the draft saves in the browser.
 *  - First names only, and only people who are happy to be in the game (buyers avoid naming friends).
 */

/** Birthday copy follows the celebrated age; an omitted age keeps a general prompt. */
export function birthdayAbout(ageText: string): Pick<Prompt, "hint" | "placeholder"> {
  const age = /^\d+$/.test(ageText.trim()) ? Number(ageText) : NaN;
  const common = "Hobbies, talents (real or imagined), ";
  if (Number.isFinite(age) && age < 18) return {
    hint: common + "school, collections.",
    placeholder: "Alex goes to Lincoln Middle School, loves soccer, collects Pokémon cards and thinks they're the family's best dancer.",
  };
  if (Number.isFinite(age) && age < 24) return {
    hint: common + "major, collections.",
    placeholder: "Alex majors in biology, plays guitar, collects vinyl records and thinks they make the world's best pancakes.",
  };
  if (Number.isFinite(age)) return {
    hint: common + "job (title/position), collections.",
    placeholder: "Alex is a product designer, loves hiking, collects vintage cameras and considers themself an unbeatable home chef.",
  };
  return {
    hint: common + "studies or job, collections.",
    placeholder: "Alex loves painting, plays basketball, collects postcards and thinks they can win any trivia night.",
  };
}

/** One card: a short question, an example, and tap-to-add idea starters. `spicy` puts it on the second screen. */
const q = (id: string, label: string, placeholder: string, chips: string[], spicy = false, hint = ""): Prompt => ({ id, label, hint, placeholder, chips, spicy });

/** Birthdays of any age. */
const BIRTHDAY: Prompt[] = [
  q("b-about", "Who is {name}, really?", "Emma studies design, collects vinyl and swears nobody makes better pancakes.", ["Hobby", "Thinks they are great at", "Job or school"], false, "Hobbies, talents (real or imagined), studies or job, collections."),
  q("b-favorites", "Their absolute favorites", "Friends, Taylor Swift, the Chiefs, sushi, Grandma, the beach.", ["Favorite food", "Song they belt out", "Show on repeat", "Team"]),
  q("b-people", "Who will be in the room?", "Mom Sarah, Dad Mark, sister Lily, college friends Ben and Mia.", ["Family", "Best friends", "From work or school"]),
  q("b-secret", "Something most guests do not know", "She once got on the wrong flight and did not notice for an hour.", ["Secret talent", "Weirdest job they had", "A fear nobody expects", "Met a famous person"], true),
  q("b-legend", "The story that gets told every time", "The night he tried to cook for twelve and we ended up ordering pizza.", ["Most embarrassing moment", "Best fail", "Legendary night out", "Thing they will never live down"], true),
  q("b-quirk", "Habits that drive people crazy", "Says 'five minutes away' while still in the shower.", ["Always late for", "Catchphrase", "Guilty pleasure", "Loses all the time"], true),
];

/** The big round birthdays. */
const MILESTONE: Prompt[] = [
  q("m-age", "Which birthday, and how do they feel about it?", "Turning 50, and says she is 39 again.", ["The number", "What they say about it"]),
  q("m-roots", "Life before you all met them", "Grew up in a small town in Ohio and wanted to be an astronaut.", ["Grew up in", "Childhood nickname", "Dream job as a kid", "First car"]),
  q("m-people", "Their people", "Husband Mark, twins Amy and Jo, best friend Lin since college.", ["Partner", "Kids", "Oldest friend", "Pets"]),
  q("m-twenty", "At 20 they were a different person", "Big hair, a red car that broke down weekly and a job at the record store.", ["Worst haircut", "Music they were obsessed with", "A job nobody remembers", "Rebellious moment"], true),
  q("m-secret", "Something the kids do not know", "Hitchhiked across Italy with 40 dollars.", ["Wild trip", "Broke a rule", "Secret talent", "Almost did"], true),
  q("m-quirk", "The thing they always do", "Reads every museum sign, out loud, to strangers.", ["Catchphrase", "Drives everyone crazy", "Guilty pleasure", "Will never admit"], true),
];

/** Bar and bat mitzvahs: cheeky and kind. */
const MITZVAH: Prompt[] = [
  q("y-hobby", "Who is {name} these days?", "Plays soccer, loves drawing and knows every Formula 1 driver.", ["After school they", "Really good at", "School"], false, "What they like, hobbies, the name of their school, collections."),
  q("y-favs", "Their current obsessions", "Mac and cheese, Minecraft, the Lakers, one song on repeat.", ["Favorite food", "Game", "Song", "Team"]),
  q("y-guests", "Who is in the crew?", "Mom, Dad, sister Maya, Grandpa David, friends Ben and Mia.", ["Family", "Best friends", "Pets"]),
  q("y-funny", "The story the family loves", "At four he mailed his shoes to Grandma.", ["When they were little", "Funniest thing they said", "Kitchen disaster"], true),
  q("y-secret", "Room confessions", "Keeps a snack drawer nobody is supposed to know about.", ["Hiding in their room", "Excuse they use", "Takes forever to", "Pretends not to like"], true),
  q("y-growing", "What changed this year?", "Taller than Mom and very pleased about it.", ["New skill", "Suddenly into", "New rule they broke"], true),
];

/** Farewells and retirements: office secrets that are safe to say out loud. */
const FAREWELL: Prompt[] = [
  q("f-known", "What is {name} famous for at work?", "The only person who understands the old billing system.", ["Role and years", "Comes to them for", "On their desk"]),
  q("f-habit", "Their work people", "Lunch every day with Dana and Mike from sales.", ["Closest friend at work", "Work spouse", "The boss they had"]),
  q("f-favorites", "Their favorite things", "Coffee at 3 p.m., The Office, the Yankees, their grandkids.", ["Lunch order", "Favorite show", "Weekend plan"]),
  q("f-legend", "The mishap that became a legend", "The client call where the cat walked across the keyboard.", ["Reply all moment", "Video call fail", "Office party story", "Broke something"], true),
  q("f-phrase", "What do they say in every meeting?", "'Quick question', and it is never quick.", ["Catchphrase", "Meeting habit", "Email signature move"], true),
  q("f-next", "What will they really do on Monday?", "Sleep until ten and deny owning a laptop.", ["Plan they talk about", "Will miss", "Will not miss"], true),
];

/** Bachelor and bachelorette parties: the spiciest set, still safe to hear. */
const BACHELOR: Prompt[] = [
  q("h-about", "Meet {name}", "An architect who lives for karaoke and insists nobody makes better tacos.", ["Job", "Thinks they are great at", "Favorite drink"]),
  q("h-partner", "Who is {name} marrying, and how did it start?", "Sam. They met in a line for tickets that were already sold out.", ["Partner's name", "Met at", "Who made the first move"]),
  q("h-crew", "Who is coming out?", "Roommates Kate and Jo, cousin Ben, Maya from the first job.", ["College friends", "Family", "Work friends"]),
  q("h-dating", "Life before the one", "Once took a date to the same restaurant as the last date. Same waiter.", ["Worst date", "Type they swore by", "Celebrity crush", "Ex nobody mentions"], true),
  q("h-legend", "The most legendary night out", "Karaoke until 4 a.m. and a standing ovation from strangers.", ["Lost something", "Ended up at", "Who had to rescue them", "Morning after"], true),
  q("h-proposal", "Confessions about the couple", "Sam has a color coded wedding spreadsheet and Alex has never opened it.", ["How the proposal went wrong", "Habit that drives their partner crazy", "Said I love you first", "Secretly hates"], true),
];

/** Baby showers. */
const SHOWER: Prompt[] = [
  q("baby-about", "Meet the parents to be", "Emma teaches, Sam cooks, and they are expecting in March.", ["Due date", "Jobs", "Hobbies"]),
  q("baby-favorites", "Cravings and comfort", "Pickles with ice cream, Friends reruns and Sunday walks.", ["Craving", "Cannot stand the smell of", "Comfort show"]),
  q("s-family", "Who is coming?", "Mom Ruth, brother Dan, best friend Mia, roommate Jess.", ["Grandparents to be", "Siblings", "Best friends"]),
  q("baby-news", "How did the news really get out?", "Grandma guessed because Emma turned down sushi.", ["Who knew first", "Funniest reaction", "Almost spoiled it"], true),
  q("baby-plans", "Who will be which parent?", "Sam will fall asleep first. Emma will have a spreadsheet.", ["The strict one", "Will cry first", "Will change more diapers"], true),
  q("baby-secret", "Pregnancy moments nobody saw", "Cried at a dog food commercial. Twice.", ["Cried over", "Forgot", "3 a.m. request", "Name that got vetoed"], true),
];

/** Weddings. */
const WEDDING: Prompt[] = [
  q("w-about", "Meet {name}", "A designer who loves pottery and a teacher who plays guitar.", ["One of them", "The other", "Together they"]),
  q("w-met", "How did this start?", "A friend's party, spilled coffee, mini golf on the first date.", ["Met at", "First date", "The proposal"]),
  q("w-people", "Who is celebrating them?", "Maid of honor Lily, best man Josh, the college crew.", ["Her side", "His side", "Who set them up"]),
  q("w-first", "First impressions, honestly", "She thought he was the DJ. He let her think so for a week.", ["First thought", "Who chased whom", "Took forever to text back"], true),
  q("w-home", "What happens behind closed doors", "He says he cooks. He means toast.", ["Snores", "Hogs", "Always late", "Cries at movies"], true),
  q("w-inside", "The thing only insiders know", "They still argue about who said I love you first.", ["Inside joke", "Pet names", "Biggest silly fight", "Secret hobby"], true),
];

/** Anniversaries. */
const ANNIVERSARY: Prompt[] = [
  q("a-about", "Meet {name}", "A retired nurse who gardens and a music teacher who cooks.", ["Years together", "One of them", "The other"]),
  q("a-met", "How it began", "A bus to a summer job, and a wedding in the pouring rain.", ["Met at", "First date", "Wedding day mishap"]),
  q("a-family", "Who is celebrating them?", "Amy and Jo, grandkids Max and Ella, neighbors Lin and Mark.", ["Kids", "Grandkids", "Oldest friends"]),
  q("a-early", "What the kids never heard", "Their first apartment had a bathtub in the kitchen.", ["Before the kids", "Wild trip", "Parents did not approve of", "Got caught"], true),
  q("a-quirks", "Who is really in charge?", "He thinks he is. She lets him.", ["Drives the other crazy", "Always wins", "Never admits", "Secretly does"], true),
  q("a-secret", "The argument that never ends", "The thermostat. It has been 30 years.", ["Running fight", "Secret to staying together", "Inside joke"], true),
];

/** Family gatherings. */
const FAMILY: Prompt[] = [
  q("g-roots", "Meet the family", "Grew up in Ohio, love camping, everyone claims the best apple pie.", ["From", "Known for", "We always"]),
  q("g-who", "Who is who?", "Grandma Rose, Amy and Mark, cousins Ben and Mia, Uncle Bob.", ["Oldest", "Youngest", "The planner"]),
  q("g-food", "Family favorites", "Aunt Sue's lasagna, Monopoly, summers at the lake.", ["Famous dish", "Game", "Movie", "Trip spot"]),
  q("g-memory", "The story nobody can let go", "The tent blew away with Dad still in it.", ["Vacation disaster", "Holiday fail", "Who got lost", "Police or firefighters"], true),
  q("g-crimes", "Family crimes", "Somebody ate the pie in 2019. Nobody has confessed.", ["Cheats at", "Regifted", "Always disappears when", "Favorite child"], true),
  q("g-tradition", "Who does what, every single time", "Grandpa tells the same joke. Jake arrives after dessert.", ["Falls asleep", "Starts the argument", "Takes too many photos"], true),
];

/** Class reunions. */
const REUNION: Prompt[] = [
  q("r-class", "Which class is this?", "Lincoln High, class of 2006.", ["School", "Year", "Known for"]),
  q("r-trends", "What you all loved back then", "Flip phones, skinny jeans, one song at every party.", ["Song", "Fashion mistake", "Hangout"]),
  q("r-who", "The cast", "Tom the clown, Jen and Mike the couple, Coach Pat.", ["Teachers", "Class clown", "Organizers"]),
  q("r-events", "The day everyone remembers", "The fire alarm during the math final.", ["Got suspended for", "Prom story", "Class trip disaster"], true),
  q("r-rumors", "Rumors and crushes", "Half the class had a crush on the substitute.", ["Big crush", "Rumor", "Secret couple", "Skipped class to"], true),
  q("r-now", "Plot twists since graduation", "The quiet one now runs a comedy club.", ["Surprise career", "Married who", "Lives now"], true),
];

/** Team days. */
const TEAM: Prompt[] = [
  q("t-what", "Meet {name}", "We build the mobile app and take the lunchtime puzzle very seriously.", ["We do", "Known for", "Started as"]),
  q("t-culture", "Office favorites", "Friday bagels, a plant named Kevin, one very competitive playlist.", ["Lunch spot", "Coffee habit", "Office object"]),
  q("t-who", "Who is who?", "Dana designs, Ben builds, Jo tests and organizes soccer.", ["Roles", "Work best friends", "Newest person"]),
  q("t-win", "The mishap that became a legend", "The demo where the system went down as the client leaned in.", ["Reply all", "Video call fail", "Sent to the wrong person", "Offsite story"], true),
  q("t-crimes", "Office crimes, safe for HR", "Someone microwaves fish. We know who.", ["Kitchen offense", "Always late to", "Steals", "Camera always off"], true),
  q("t-next", "What people say when the boss leaves", "'One tiny change' means the whole week.", ["Phrase we overuse", "Meeting that could be an email", "Secret talent on the team"], true),
];

/** Office parties. */
const COMPANY_QUESTIONS: Prompt[] = [
  q("c-history", "Meet {name}", "Three people in one room, now thirty, and a bell for every new customer.", ["We do", "Known for", "Started as"]),
  q("c-office", "Office favorites", "Friday bagels, a plant named Kevin, one very competitive playlist.", ["Lunch spot", "Coffee habit", "Office object"]),
  q("c-who", "Who is who?", "Dana designs, Ben builds, Jo tests and organizes soccer.", ["Roles", "Work best friends", "Newest person"]),
  q("c-year", "The mishap that became a legend", "The demo where the system went down as the client leaned in.", ["Reply all", "Video call fail", "Sent to the wrong person", "Offsite story"], true),
  q("c-crimes", "Office crimes, safe for HR", "Someone microwaves fish. We know who.", ["Kitchen offense", "Always late to", "Steals", "Camera always off"], true),
  q("c-next", "What people say when the boss leaves", "'One tiny change' means the whole week.", ["Phrase we overuse", "Meeting that could be an email", "Secret talent on the team"], true),
];

/** Company and team events: workplace prompts instead of the family-and-friends ones. No real brands. */
const COMPANY: Partial<ShapeConfig> = {
  nameLabel: "What is the company or team called?",
  namePlaceholder: "For example: the product team, or Acme",
  nameHelp: "The name appears in the game. It can be a company, a department or a team.",
  extraLabel: "The occasion (optional)",
  extraPlaceholder: "For example: the end-of-year party",
  sampleQuestion: "What happens every Thursday at {name}?",
  sampleAnswers: ["Team meeting", "Lunch together", "A release", "A vote on pizza"],
  sampleCorrect: 1,
  prompts: COMPANY_QUESTIONS,
};

/** The event tiles (placeholder list; Tanya will revise it). Each event has its own questions. */
export const EVENTS: EventTile[] = [
  { id: "birthday", label: "Birthday", shape: "person", icon: "🎂", target: 12 },
  { id: "round-birthday", label: "Milestone birthday", shape: "person", icon: "🎈", target: 12 },
  { id: "bar-bat", label: "Bar or bat mitzvah", shape: "person", icon: "✡️", target: 12 },
  { id: "farewell", label: "Farewell or retirement", shape: "person", icon: "👋", target: 12 },
  { id: "bachelor", label: "Bachelor or bachelorette party", shape: "person", icon: "🥂", target: 12 },
  { id: "shower", label: "Baby shower", shape: "person", icon: "🎁", target: 12 },
  { id: "wedding", label: "Wedding", shape: "couple", icon: "💍", target: 12 },
  { id: "anniversary", label: "Anniversary", shape: "couple", icon: "💞", target: 12 },
  { id: "family", label: "Family gathering", shape: "group", icon: "👨‍👩‍👧‍👦", target: 12 },
  { id: "reunion", label: "Class reunion", shape: "group", icon: "🎓", target: 12 },
  { id: "teambuilding", label: "Team day", shape: "group", icon: "🤝", target: 12 },
  { id: "toast", label: "Office party", shape: "group", icon: "🍾", target: 12, override: COMPANY },
];

const LEAD = "Short is fine, details are gold. Stuck? Tap an idea. Skip whatever you do not know.";

/** The wording for a person, a couple and a group; the questions are the default event's (birthday, wedding, family). */
export const SHAPES: Record<Shape, ShapeConfig> = {
  person: {
    nameLabel: "Who are we celebrating?",
    namePlaceholder: "For example: Emma",
    nameHelp: "The name appears in the game, so write it the way people will say it at the event.",
    extraLabel: "One more word about them (optional)",
    extraPlaceholder: "Age, grade or role",
    title: "How well do you know {name}?",
    sampleQuestion: "What is {name}'s favorite food?",
    sampleAnswers: ["Pizza", "Sushi", "Tacos", "Ice cream"],
    sampleCorrect: 0,
    storiesTitle: "Tell us about {name}",
    storiesLead: LEAD,
    prompts: BIRTHDAY,
  },
  couple: {
    nameLabel: "What is the couple's name?",
    namePlaceholder: "For example: Dana and Ben",
    nameHelp: "Both names, the way the guests know them.",
    extraLabel: "How long together? (optional)",
    extraPlaceholder: "For example: 7 years",
    title: "How well do you know {name}?",
    sampleQuestion: "Where did {name} first meet?",
    sampleAnswers: ["At school", "At work", "Through friends", "At college"],
    sampleCorrect: 2,
    storiesTitle: "Tell us about {name}",
    storiesLead: LEAD,
    prompts: WEDDING,
  },
  group: {
    nameLabel: "What is the group called?",
    namePlaceholder: "For example: the Miller family, the class of 2010, or the sales team",
    nameHelp: "The name appears in the game, so make it one everybody recognizes.",
    extraLabel: "The occasion (optional)",
    extraPlaceholder: "For example: Thanksgiving, or our 20-year reunion",
    title: "How much do you know about {name}?",
    sampleQuestion: "What does {name} do best together?",
    sampleAnswers: ["Organize", "Eat", "Argue", "Laugh"],
    sampleCorrect: 3,
    storiesTitle: "Tell us about {name}",
    storiesLead: LEAD,
    prompts: FAMILY,
  },
};

/**
 * The ready-made hosts (placeholders, 2026-11-26). Same ids and photos as the draft; the names are placeholders
 * (the draft's hosts were made for the Hebrew game). English-speaking hosts are still to be made.
 * VIP can also have a custom host, set up by email (CLAUDE.md, "Hosts and demo artwork").
 */
export const HOSTS: Host[] = [
  { id: "ido", name: "Ethan", line: "The classic host, in the blue studio", image: "/create/hosts/ido.webp" },
  { id: "cartoon", name: "Goldie", line: "A cartoon character with a lot of personality", image: "/create/hosts/cartoon.webp" },
  { id: "noa", name: "Nora", line: "Young, light and at your pace", image: "/create/hosts/noa.webp" },
  { id: "lian", name: "Lily", line: "Creator style, in the orange studio", image: "/create/hosts/lian.webp" },
  { id: "custom", name: "Create Your Own", line: "You must get their approval first!", image: "" },
  { id: "football", name: "Ray", line: "Finals energy, in the green studio", image: "/create/hosts/football.webp" },
];

export const CREATE = {
  ui: {
    brand: "Tadam!",
    home: "Tadam!, home page",
    skipLink: "Skip to content",
    progress: "Progress",
    someone: "the guest of honor",
    emailPlaceholder: "name@example.com",
    speechLang: "en-US",
  },
  meta: {
    title: "Create Your Game | Tadam!",
    description: "Create a personal trivia game for your event: tell us about it, pick a package and pay.",
  },

  save: "Saved",
  restart: "Start over",
  back: "Back",
  next: "Continue",

  start: {
    title: "Let's build the game for your event",
    lead: "Tell us about the event in ten minutes, and we turn it into a personal trivia game show.",
    /** After "From {price}". */
    priceNote: "for a complete game. You pay only at the end.",
    from: "From",
    cta: "Let's start",
    /** Step 1, only when an unfinished game from an earlier visit was set aside. */
    resume: "Continue your saved game",
  },

  event: {
    title: "Who gets the game show?",
  },

  who: {
    titleLabel: "Game title",
    titleEdit: "Edit",
    screenNote: "Your Game's Name",
    required: "Write a name to continue",
  },

  stories: {
    pages: [
      { title: "First, the easy stuff", lead: "Three quick ones about {name}." },
      { title: "Now the juicy stuff 🌶️", lead: "The things that make the room gasp and laugh. Keep it to what {name} can hear in front of grandma." },
    ],
    mediaTitle: "Show us the evidence",
    mediaLead: "Baby photos, bad haircuts, that one holiday picture. Your guests will lose it.",
    answered: "Answered",
    modeFree: "Free story",
    modeChoice: "Four options",
    choiceQuestion: "The question",
    choiceHelp: "Write four answers and mark the correct one. Guests will pick one.",
    answer: "Answer",
    correctShort: "Correct",
    counter: "{n} of {total} questions",
    needMore: "No photos? No problem. You can also add more stories, now or any time before you pay.",
    needFull: "We have enough for {n} of your {total} questions. A few more details will fill the rest.",
    /**
     * The question meter in the bottom bar (Tanya, 2026-12-29): a headline that counts, and a line that says what is
     * still missing. {left} is what is missing to the minimum. More than the minimum needs VIP (pricing.ts).
     */
    meter: {
      empty: ["Your stories become the questions", "We need enough for at least {min}. The first story gets you started."],
      short: ["{n} of {min} questions covered", "We need more material. Add enough for {left} more to reach the minimum."],
      ready: ["{n} questions covered. You have a game!", "Want a longer show? Keep going, up to {max} with VIP."],
      full: ["All {max} questions covered!", "That's enough for our longest show, the VIP game."],
      min: "Minimum",
      max: "VIP",
    },
    enough: "That's enough, add photos",
    nudge: ["Worth up to 3 questions", "+1 question. More details can make it 3.", "+2 questions. A few more details make it 3.", "🔥 +3 questions. That's the most from one answer."],
    backToQuestions: "Back to the questions",
    mic: "Record your answer",
    toolsHint: "Talk or add a photo",
    toChoice: "Make it a multiple-choice question",
    toFree: "Write it as a story instead",
    micStop: "Stop recording",
    recording: "Recording…",
    micDenied: "To record, allow access to the microphone. If you opened this from WhatsApp or Instagram, try Chrome or Safari.",
    micEmpty: "We did not hear anything, try again.",
    photosAgain: "Choose the photo again",
    photoAttach: "Add a photo",
    photoReplace: "Replace photo",
    photoRemove: "Remove the photo",
    photoMax: "You can attach up to 3 photos in total.",
    photosBad: "We could not open this photo. Try a JPG or PNG.",
  },

  more: {
    unlocked: "We already have material for {n} questions about {name}",
    last: "One last question",
    count: "Question {i} of {n}",
    skip: "Skip",
    extra: {
      id: "extra",
      label: "Anything we should have asked?",
      hint: "A story, a question of your own, or a topic to stay away from.",
      placeholder: "Sings every song with the wrong lyrics. Please do not mention the ex.",
      chips: ["Ask them about", "A question of my own", "Please do not mention"],
      spicy: true,
    },
    extraQuestion: "Write your question here",
  },

  details: {
    hostTitle: "Who is hosting your show?",
    hostLead: "Pick a character, or turn someone you love into the host.",
    cta: "Review the order",
  },

  order: {
    kicker: "Last step: review and pay",
    meta: "{event} · Host: {host} · {n} questions",
    metaPhotos: " · {n} photos",
    metaPhoto: " · 1 photo",
    edit: "Edit",
    packageLegend: "Choose your package",
    /** One line per package; {questions}, {participants}, {edits}, {linkDays} come from PACKAGES in pricing.ts. */
    packageSpecs: "{questions} questions · {participants} players · {edits} rounds of edits · link works for {linkDays} days",
    vipBadge: "Your own host",
    vipExtra: "More questions, more guests and the option to create your own host.",
    summaryTitle: "Your order",
    item: "{name} game",
    priceLabel: "Total",
    email: "Send the game to",
    emailHint: "Your game link and receipt go here.",
    /** Short on purpose (Tanya, 2026-11-26): the facts, and permission for the photos only when there are photos. */
    consent: "The facts are right, and I'm allowed to use these photos.",
    consentNoPhotos: "The names and facts are right.",
    cta: "Pay {price}",
    /** Shown instead of paying while there is not enough material for MATERIAL.minQuestions (Tanya, 2026-12-29). */
    need: "A game needs at least {min} questions, and we have enough for {n} so far. Add a few more stories, then come back to pay. Everything is saved.",
    needCta: "Add more stories",
    sending: "Sending the order...",
    payNote: "Secure checkout by Paddle",
    terms: "Terms",
    refunds: "Refunds",
    errEmail: "Enter your email so we can send you the game.",
    errConsent: "Tick the box to continue.",
    errSend: "We could not send the order. Everything you filled in is saved, try again in a moment.",
    errPay: "The payment window did not open. Your order is saved, try again in a moment.",
    photosMissing: "Some photos/videos were not kept by the browser. Go back and choose them again, or continue without them.",
  },


  /**
   * The preview before payment: three questions written from the stories (netlify/functions/game-preview.mjs).
   * {name} is who the game is about, {host} the chosen host, {n} a count.
   */
  preview: {
    hostCta: "See your first questions",
    cta: "Get the full game",
    loadingTitle: "Writing {name}'s first questions",
    loadingLead: "This takes about ten seconds. We are reading the stories you just told us.",
    reading: "Reading:",
    loadingLast: "Finding answers your guests will argue about",
    title: "Here is {name}'s game so far",
    lead: "Questions written from your stories, the way your guests will see them on the TV. Tap an answer to try one.",
    count: "Question {i} of {n}",
    host: "{host}, your host",
    hostCustom: "Your host",
    source: "From your story:",
    pick: "Preview questions",
    question: "Question {i}",
    hint: "This is a first draft. Your package includes rounds of edits.",
    moreTitle: "{n} more are waiting",
    moreLead: "We write the rest from your other stories and photos when you finish.",
    lockedLabel: "The remaining questions, written after payment",
    gets: ["Your full game, sent to your email", "{host} hosts it on the TV", "Every guest plays from their phone"],
    getsCustom: "Your own host on the TV",
    edit: "Not quite right? Edit my stories",
    shortTitle: "One more story and we can show you a preview",
    shortLead: "Your answers are short so far. Add one story with a few details (a place, a habit, a funny moment) and we will write questions from it right here.",
    shortCta: "Add a story",
    downTitle: "The preview is taking a break",
    downLead: "Your stories are saved and nothing is lost. Continue to choose your package, and we write the full game from everything you told us.",
    skip: "Skip the preview and continue",
  },

  /** Shown only while the checkout is not configured (no Paddle keys on this deploy). */
  pay: {
    title: "The order was saved",
    note: "This is where the Paddle checkout opens. It is not connected on this deploy yet, so this screen appears instead.",
    cta: "To the screen after payment",
  },

  thanks: {
    metaTitle: "Payment Received | Tadam!",
    title: "Yes! Your game is on its way",
    lead: "Your receipt is in your inbox. We'll email you the game within 72 hours, and you can ask for changes before the event.",
    /** The tracker under the headline: the first step is done. */
    steps: ["Paid", "We build", "You review"],
    stepsLabel: "Order progress",
    orderNo: "Order",
    ideas: "Ideas for your event",
    home: "Back to the site",
    contact: "Questions? Email us",
  },
};

const eventDetails: Record<string, Partial<ShapeConfig>> = {
  birthday: { extraLabel: "Celebrated age (optional)", extraPlaceholder: "For example: 12", prompts: BIRTHDAY },
  "round-birthday": { extraLabel: "Celebrated age (optional)", extraPlaceholder: "For example: 60", prompts: MILESTONE },
  "bar-bat": { extraLabel: "Celebrated age (optional)", extraPlaceholder: "For example: 12", prompts: MITZVAH },
  farewell: { extraLabel: "Role or position (optional)", extraPlaceholder: "For example: Head of finance", prompts: FAREWELL },
  bachelor: { extraLabel: "Future spouse name (optional)", extraPlaceholder: "For example: Sam", prompts: BACHELOR },
  shower: { extraLabel: "Parents name (optional)", extraPlaceholder: "For example: Emma and Sam", prompts: SHOWER },
  wedding: { prompts: WEDDING },
  anniversary: { prompts: ANNIVERSARY },
  family: { namePlaceholder: "For example: The Miller family", extraPlaceholder: "For example: Thanksgiving", prompts: FAMILY },
  reunion: { namePlaceholder: "For example: Class of 04'", extraPlaceholder: "For example: 20 years reunion!", prompts: REUNION },
  teambuilding: { nameLabel: "What is the company or team called?", namePlaceholder: "For example: Apple", extraPlaceholder: "For example: Team building", prompts: TEAM },
  toast: { namePlaceholder: "For example: Apple", extraPlaceholder: "For example: End-of-year party", prompts: COMPANY_QUESTIONS },
};
for (const event of EVENTS) event.override = { ...event.override, ...eventDetails[event.id] };
HOSTS.sort((a, b) => Number(a.id === "custom") - Number(b.id === "custom"));

/** Details from step 1 personalize the prompts and the submitted order in one place. */
export function personalizePrompt(prompt: Prompt, eventId: string, extra: string): Prompt {
  if (prompt.id === "b-about" || (eventId === "bar-bat" && prompt.id === "y-hobby")) {
    return { ...prompt, ...birthdayAbout(extra) };
  }
  if (eventId === "bachelor" && prompt.id === "h-partner" && extra.trim()) {
    // Insert both names as data when rendering, never as nested templates.
    return { ...prompt, label: "Tell us about {name} and {partner}'s relationship" };
  }
  return prompt;
}

/** Preserve retired answers once, without moving answers belonging to another active event. */
export function preserveRetiredAnswers(answers: Record<string, string>): Record<string, string> {
  const active = new Set(EVENTS.flatMap(event =>
    (event.override?.prompts || SHAPES[event.shape].prompts).map(prompt => prompt.id)));
  active.add("extra");
  const retained = { ...answers };
  const retired = Object.entries(answers).filter(([id, text]) => !active.has(id) && text.trim());
  if (retired.length) {
    retained.extra = [retained.extra, "Earlier draft notes:", ...retired.map(([, text]) => text)].filter(Boolean).join("\n\n");
    for (const [id] of retired) delete retained[id];
  }
  return retained;
}

export function ordinal(age: string): string {
  if (!/^\d+$/.test(age.trim())) return age.trim();
  const n = Number(age), last = n % 100;
  return `${n}${last >= 11 && last <= 13 ? "th" : ({1:"st",2:"nd",3:"rd"}[n % 10] || "th")}`;
}
export function gameTitle(event: string, name: string, extra: string): string {
  const x = name.trim() || "...", y = extra.trim();
  if (["birthday", "round-birthday"].includes(event)) return y ? `${x}'s ${ordinal(y)} Birthday Party Quiz!` : `${x} Birthday Party Quiz!`;
  if (event === "bar-bat") return `${x}'s ${y === "12" ? "Bat Mitzvah Party Quiz!" : y === "13" ? "Bar Mitzvah Party Quiz!" : "Mitzvah Party Quiz!"}`;
  if (event === "farewell") return `${x}'s Retirement Party Quiz!`;
  if (event === "bachelor") return y ? `${x} and ${y} Are Getting Married Party Quiz!` : `${x} Is Getting Married Party Quiz!`;
  if (event === "shower") return `${x}'s Baby Shower Quiz!`;
  if (event === "wedding") return `${x} Wedding Party Quiz!`;
  if (event === "anniversary") return `${x} Anniversary Quiz!`;
  return y ? `${x}'s ${y} Quiz!` : `${x} Quiz!`;
}
