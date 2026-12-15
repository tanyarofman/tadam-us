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
  minChars: 2,
  /** Characters of story that make one question. */
  charsPerQuestion: 60,
  /** One prompt cannot feed more than this many questions, so one long story is not enough alone. */
  maxPerPrompt: 3,
  /** A photo is worth this many questions. */
  perPhoto: 1,
  maxPhotos: 3,
  /** "Continue" after the questions unlocks at this many answered prompts. */
  minPrompts: 3,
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
const p = (id: string, label: string, hint: string, placeholder: string): Prompt => ({ id, label, hint, placeholder });

/** Birthday copy follows the celebrated age; an omitted age keeps a general prompt. */
export function birthdayAbout(ageText: string): Pick<Prompt, "hint" | "placeholder"> {
  const age = /^\d+$/.test(ageText.trim()) ? Number(ageText) : NaN;
  const common = "What do they like, what are their hobbies, what are they good at (what do they think they're good at...), ";
  if (Number.isFinite(age) && age < 18) return {
    hint: common + "what's the name of their school, do they collect anything.",
    placeholder: "For example: Alex goes to Lincoln Middle School, loves soccer, collects Pokémon cards and thinks they're the family's best dancer.",
  };
  if (Number.isFinite(age) && age < 24) return {
    hint: common + "what's their major, do they collect anything.",
    placeholder: "For example: Alex majors in biology, plays guitar, collects vinyl records and thinks they make the world's best pancakes.",
  };
  if (Number.isFinite(age)) return {
    hint: common + "what do they do for a living (title/position), do they collect anything.",
    placeholder: "For example: Alex is a product designer, loves hiking, collects vintage cameras and considers themself an unbeatable home chef.",
  };
  return {
    hint: common + "what do they study or do for a living, do they collect anything.",
    placeholder: "For example: Alex loves painting, plays basketball, collects postcards and thinks they can win any trivia night.",
  };
}

/** Shared by the person events. */
const NICKNAMES = (pre: string) =>
  p(`${pre}-nick`, "What do people call {name}?", "Nicknames at home, with friends or at work. Add who uses which one.", "For example: Mom calls him Benji, and his friends call him B");

/** Birthday (any age): also the default for a person. About this birthday, past birthdays and this year. */
const BIRTHDAY: Prompt[] = [
  p("b-about", "Tell us a little about {name}", "What do they like? Their hobbies, talents (including what they think they're good at), job, studies or collections.", "For example: Emma studies design, collects vinyl records and thinks she makes the world's best pancakes."),
  p("b-favorites", "What are {name}'s favorite things?", "Favorite movie, team, book, TV show, song, football player, food, favorite person, PlayStation game, favorite place.", "For example: The Lion King, the Chiefs, Harry Potter, Friends, Taylor Swift, Patrick Mahomes, sushi, Grandma, Minecraft and the beach."),
  p("b-people", "Who will be at the party, and how do they know {name}?", "Names of brothers, sisters, mom, dad and friends. First names are enough, and only people who will be happy to be in the game.", "For example: Mom Sarah, Dad Mark, sister Lily and college friends Ben and Mia."),
  p("b-year", "What happened in {name}'s life since the last birthday?", "A new friend or partner, a new job or home, a big change, an unusual win or a memorable trip.", "For example: Emma moved to Boston, adopted Milo the cat and finally finished her first half marathon."),
  p("b-now", "What is {name} into right now?", "What might they wish for when they blow out the candles? What do they spend their time on, keep asking for or talk about most?", "For example: Learning guitar, planning a trip to Japan and asking everyone for a puppy."),
];

/** Milestone birthday (30, 40, 50 and up): the decades of a life. */
const MILESTONE: Prompt[] = [
  p("m-age", "Which milestone is it, and how does {name} feel about it?", "The number, and what they say about it.", "For example: her 50th. She says she is turning 39 again"),
  p("m-roots", "Where did {name} grow up?", "A hometown, a street, what those years were like.", "For example: a small town in Ohio, on a street with nine kids her age"),
  p("m-kid", "What was {name} like as a kid?", "A nickname, a favorite toy, what they wanted to be.", "For example: \"Sunny\", always in a baseball cap, and sure she would be an astronaut"),
  p("m-twenty", "What was {name} like at 20?", "The music, the hair, the car, the first job.", "For example: big hair, a red car that broke down every week, and a job at the record store"),
  p("m-work", "What does {name} do, and how did they get there?", "Their job or calling, and one turn along the way.", "For example: a nurse for 20 years, after starting out in law school"),
  p("m-people", "Who are the important people in {name}'s life?", "Partner, kids, grandkids, best friends. First names are enough.", "For example: her husband Mark, the twins Amy and Jo, and her best friend since college, Lin"),
  p("m-decade", "What were the big moments of the last ten years?", "A move, a wedding, a new baby, a trip, a big change. Pick two or three.", "For example: moved to Denver, became a grandmother, and ran her first half marathon"),
  p("m-proud", "What is {name} proudest of?", "Their family, a moment at work, something they built or got through.", "For example: going back to school at 42 and finishing her degree"),
  p("m-next", "What does {name} still want to do?", "A bucket list item, a trip, a hobby they keep talking about.", "For example: see the northern lights, and learn the piano"),
];

/** Bar or bat mitzvah (about 12 or 13): growing up, the preparation and the family. */
const MITZVAH: Prompt[] = [
  NICKNAMES("y"),
  p("y-family", "Who is in {name}'s family?", "Parents, siblings with their ages, grandparents, pets. First names are enough.", "For example: Dad Adam, his sister Maya (9), his brother Theo (5), and Toffee the hamster"),
  p("y-portion", "What is {name}'s Torah portion about?", "Its name, or one line about the story. Skip it if you are not sure.", "For example: Noah's ark, which is funny because his name is Noah"),
  p("y-prep", "How did {name} prepare for this day?", "Lessons, practice, a tutor, who helped, what was hard.", "For example: practiced every night with Grandpa on video calls"),
  p("y-project", "Did {name} do a mitzvah project or volunteer?", "A cause they care about, and what they did. Optional.", "For example: collected 200 books for the children's hospital"),
  p("y-hobby", "What does {name} do after school?", "Sports, a hobby, a game, a collection. Add one detail only close people know.", "For example: plays in a soccer league, and goes bowling with friends on Fridays"),
  p("y-favs", "What is {name} into right now?", "A food, a show, a game, a team. Not sure? Ask them, or skip and come back.", "For example: mac and cheese, FIFA on the Xbox, and Formula 1 with Mom"),
  p("y-growing", "How has {name} grown up this year?", "Taller than a parent? A new responsibility, a first.", "For example: taller than Mom, and now walks his little brother to school"),
  p("y-funny", "What funny story does the family tell about {name}?", "From when they were little or from this year. A few lines are enough.", "For example: he is waiting for his last baby teeth to fall out so he can get braces"),
];

/** Farewell or retirement: the years at work and what comes next. */
const FAREWELL: Prompt[] = [
  p("f-role", "What does {name} do, and for how long?", "The role, the team, the years.", "For example: head of finance for 18 years"),
  p("f-first", "How did {name} start out here?", "The first day, the first role, the first desk.", "For example: started as an intern in the basement office with no windows"),
  p("f-known", "What is {name} known for at work?", "What they are the best at, or what everyone comes to them for.", "For example: the only person who understands the old billing system"),
  p("f-habit", "What does {name} always do or say at work?", "A desk ritual, a line in every meeting, a mug nobody else may touch.", "For example: starts every meeting with \"quick question\", and it is never quick"),
  p("f-people", "Who does {name} work closest with?", "First names and what they do together. Only people who will be happy to be in the game.", "For example: lunch every day with Dana and Mike from sales"),
  p("f-moments", "Which work moments does everyone remember?", "A big project, a crisis they saved, a celebration.", "For example: the night before the big launch, when she ordered pizza for 40 people"),
  p("f-funny", "Which mishap can everyone laugh about today?", "Something that became a legend at work, without hurting anyone.", "For example: the client video call where his cat walked across the keyboard"),
  p("f-miss", "What will the team miss most about {name}?", "And what will {name} miss least.", "For example: her Friday cookies. She will not miss the 7 a.m. calls"),
  p("f-next", "What's next for {name}?", "A new job, a trip, a hobby they have waited for. Skip it if it is a secret.", "For example: a sailing trip, and finally learning Spanish"),
];

/** Bachelor or bachelorette party: the couple, the crew and the last nights out. */
const BACHELOR: Prompt[] = [
  NICKNAMES("h"),
  p("h-partner", "Who is {name} marrying, and how did they meet?", "The partner's first name and the short version of the story.", "For example: Sam. They met in line for concert tickets that were already sold out"),
  p("h-proposal", "How did the proposal happen?", "Who asked, where, and one detail that went wrong or right.", "For example: on a hike, and the ring almost fell off the trail"),
  p("h-crew", "Who is coming to the party, and how does {name} know them?", "School, college, work, family. First names are enough.", "For example: college roommates Kate and Jo, and Lisa from the first job"),
  p("h-legend", "What is {name}'s most legendary night out?", "Keep it to something {name} will laugh about in front of everyone.", "For example: the karaoke night that ended with a standing ovation from strangers"),
  p("h-dating", "What was {name}'s dating life like before?", "A first-date disaster, a type, a famous line. Keep it kind.", "For example: always picked the restaurant, and always got lost on the way"),
  p("h-quirk", "What does {name} do that drives their partner crazy?", "A habit, a mess, a song they sing too often.", "For example: leaves one bite of everything in the fridge"),
  p("h-planning", "How is the wedding planning going?", "Who plans what, the theme, the guest list debate.", "For example: Sam has a color-coded spreadsheet, and the guest list changed six times"),
  p("h-future", "What is {name} looking forward to after the wedding?", "The honeymoon, a dog, who will do the cooking.", "For example: two weeks in Greece, and Sam doing all the cooking"),
];

/** Baby shower: the news, the partner and what is coming. */
const SHOWER: Prompt[] = [
  p("s-occasion", "What are we celebrating for {name}?", "The wedding or the baby, and roughly when.", "For example: a baby girl, due in March"),
  p("s-partner", "Who is {name}'s partner, and how did they meet?", "First name and the short version of the story.", "For example: Chris. They met at a friend's barbecue and argued about the music"),
  p("s-news", "How did {name} share the news?", "The engagement or the pregnancy: who heard first, and how they reacted.", "For example: she told her mom with a baby onesie hidden in a pizza box"),
  p("s-family", "Who are the people closest to {name}?", "Parents, siblings, best friends. First names are enough.", "For example: her mom Ruth, her big brother Dan, and her best friend Mia"),
  p("s-kid", "What was {name} like as a kid?", "A childhood nickname, a favorite toy, a dream job.", "For example: \"Bunny\", never let go of her stuffed giraffe, and wanted to be a vet"),
  p("s-guess", "What kind of parent or spouse will {name} be?", "The fun one, the organized one, the one who cries at every movie.", "For example: the one with a color-coded schedule and snacks for everyone"),
  p("s-cravings", "What is {name} craving or dreaming about right now?", "Pregnancy cravings, or the wedding detail they cannot wait for.", "For example: pickles with ice cream, every night at 11"),
  p("s-plans", "What plans can you share?", "Baby names on the list, the nursery, the honeymoon, the wedding theme. Only what they are happy to share.", "For example: the nursery is jungle themed, and the honeymoon is in Portugal"),
  p("s-funny", "What funny moment happened along the way?", "From the pregnancy, the engagement or the planning.", "For example: she fell asleep at her own engagement dinner"),
];

const WEDDING: Prompt[] = [
  p("w-met", "How did they meet?", "Where, when, and who was there.", "For example: at a friend's party, and he spilled coffee on her"),
  p("w-date", "What was their first date?", "Where they went, who was late, what happened.", "For example: mini golf, and she won by twelve points"),
  p("w-proposal", "How did the proposal happen?", "Who asked, where, and what was said.", "For example: on the roof, with a cake he baked himself"),
  p("w-quirks", "Who is who? Each one's habits", "Who is late, who tidies up, who cooks.", "For example: she is always late, and he always arrives ten minutes early"),
  p("w-people", "Who are the important people on each side?", "Parents, siblings, best friends. First names are enough.", "For example: her sister and maid of honor Lily, his best man and childhood friend Josh"),
  p("w-taste", "What song, show or food do they share?", "What they always pick together.", "For example: the first dance song, and a show they watched three times"),
  p("w-trip", "Which trip or memory do they keep telling?", "A place, an event, an adventure.", "For example: the trip to Italy where they lost the car keys"),
  p("w-inside", "What is their inside joke?", "Something only people who know them will get. We turn it into the question everyone waits for.", "For example: what they say when someone misses the exit"),
  p("w-day", "What will make the wedding day special?", "The venue, a theme, a tradition, a detail they planned together.", "For example: a barn wedding, and the cake is from the bakery of their first date"),
];

const ANNIVERSARY: Prompt[] = [
  p("a-met", "How long have {name} been together, and how did they meet?", "The years and the short version of the story.", "For example: 25 years. They met on a bus to a summer job"),
  p("a-wedding", "What do they remember from their wedding day?", "The place, the song, what went wrong.", "For example: it rained, and the band played their song twice by mistake"),
  p("a-home", "Where have they lived together?", "Cities, houses, the first apartment.", "For example: a tiny apartment in Chicago, then the house on Maple Street"),
  p("a-family", "Who is in their family today?", "Kids, grandkids, pets. First names are enough.", "For example: three kids, two grandkids, and Biscuit the dog"),
  p("a-quirks", "Who is who? Each one's habits", "Who drives, who cooks, who is always on time.", "For example: he cooks, she drives, and both claim to have the better sense of direction"),
  p("a-taste", "What song, show or food do they share?", "What they always pick together.", "For example: Friday pizza, and the same old movie every holiday"),
  p("a-trip", "Which trip or memory do they keep telling?", "A place, an event, an adventure.", "For example: the road trip where the car broke down and a farmer drove them to town"),
  p("a-tradition", "What is their tradition as a couple?", "Something they do every year, week or morning.", "For example: coffee on the porch every morning, rain or shine"),
  p("a-secret", "What is the secret of their relationship, in their words?", "A line they always say, or what their kids say about them.", "For example: \"never go to bed angry, go to bed hungry\""),
];

const FAMILY: Prompt[] = [
  p("g-who", "Who is in the family?", "The branches, the oldest and the youngest. First names are enough.", "For example: Grandma Rose, her four kids, and eleven grandkids from 2 to 24"),
  p("g-roots", "Where does the family come from?", "A hometown, the old family house, how the grandparents met.", "For example: a farm in Iowa, and Grandpa proposed at the county fair"),
  p("g-tradition", "What does the family always do when you get together?", "A ritual, a game, a toast, a seat nobody else takes.", "For example: the annual touch football game after lunch"),
  p("g-food", "What food is the family famous for?", "A recipe, who makes it, and who always takes the last piece.", "For example: Aunt Sue's lasagna, and Uncle Bob always takes the corner piece"),
  p("g-roles", "Who is who in the family?", "The planner, the joker, the one who is always late.", "For example: Mom plans everything, Jake is always late, and Grandpa tells the same joke"),
  p("g-memory", "Which family memory does everyone tell?", "A trip, a holiday, a day that went wrong in a good way.", "For example: the camping trip where the tent blew away"),
  p("g-joke", "What running joke keeps coming back?", "Something you only need to start for everyone to laugh.", "For example: \"who ate the pie?\" every Thanksgiving"),
  p("g-records", "Who holds the family records?", "Most grandkids, longest trip, oldest car, most pets.", "For example: Aunt Meg has five dogs, and Grandpa still drives his 1985 truck"),
  p("g-news", "What's new in the family this year?", "A new baby, a wedding, a move, a graduation.", "For example: two weddings, one new baby, and Sam started college"),
];

const REUNION: Prompt[] = [
  p("r-class", "Which school and which class year?", "And how many years it has been.", "For example: Lincoln High, class of 2006, twenty years ago"),
  p("r-places", "Where did everyone hang out?", "A table, a diner, a spot behind the gym.", "For example: the back table in the cafeteria, and the diner on Main Street"),
  p("r-teachers", "Which teachers does everyone remember?", "Names or nicknames, and what they always said.", "For example: Mr. Hall, who said \"settle down\" before anyone made a sound"),
  p("r-events", "What were the big events of those years?", "A trip, a big game, prom, a school play.", "For example: the senior trip to Washington, and the year the team made the finals"),
  p("r-who", "Who was who in the class?", "The class clown, the couple, the one who never came to class. Only what people will laugh about.", "For example: Tom was the class clown, and Jen and Mike were the couple everyone knew"),
  p("r-trends", "What was popular back then?", "Songs, shows, clothes, phones, slang.", "For example: flip phones, skinny jeans, and one song at every party"),
  p("r-memory", "Which story is still told today?", "A legend from those years that everyone will recognize.", "For example: the day the fire alarm went off during the math final"),
  p("r-joke", "What running joke keeps coming back?", "A line or a name you only need to say for everyone to laugh.", "For example: \"the cafeteria pizza\""),
  p("r-now", "What has happened since?", "Weddings, kids, moves, surprising careers. Only what people are happy to share.", "For example: three classmates live abroad, and Kevin is now a chef"),
];

const TEAM: Prompt[] = [
  p("t-what", "What does the team do, in a sentence or two?", "So the host can introduce the team.", "For example: we build the mobile app, and support everyone who uses it"),
  p("t-history", "How did the team start?", "The first project, the first office, the first hire.", "For example: three people in one room, and the first customer came through a friend"),
  p("t-who", "Who is who on the team?", "Roles, nicknames, the person who always does the same thing.", "For example: Dana always brings cake to the demo, and Ben is the only one who remembers how the system works"),
  p("t-win", "Which win is the team proudest of?", "A launch, a big deal, a target you hit.", "For example: shipping the new app in eight weeks"),
  p("t-culture", "What line does the team keep repeating?", "From meetings or the chat.", "For example: \"it works on my machine\" after every bug"),
  p("t-ritual", "What is the team's tradition?", "Lunch, a weekly demo, the morning stand-up.", "For example: every Thursday we eat together, and whoever is late buys coffee"),
  p("t-daily", "What does everyone talk about every day?", "A tool, an acronym, the coffee machine, the group chat.", "For example: the broken coffee machine, and whether it is a \"quick\" meeting"),
  p("t-legend", "Which mishap can everyone laugh about today?", "Something that became a legend, without hurting anyone.", "For example: the demo where the system went down at the worst moment"),
  p("t-next", "What is the next big goal?", "A launch, a target, a move.", "For example: double the users by the summer"),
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
  prompts: [
    p("c-milestone", "What is the company celebrating?", "A launch, a big deal, a target you hit, a year together.", "For example: we shipped the first version after three months of late nights"),
    p("c-year", "What happened at the company this year?", "New people, a new office, a new product.", "For example: we hired 20 people and moved to the fifth floor"),
    p("c-who", "Who is who at the company?", "Roles, nicknames, the person who always does the same thing.", "For example: Dana always brings cake to the demo, and Ben is the only one who remembers how the system works"),
    p("c-history", "How did it all start?", "The first office, the first customer, the first hire.", "For example: three people in a garage, and the first customer came through a friend"),
    p("c-culture", "What line does everyone at work keep repeating?", "From meetings or the chat.", "For example: \"it works on my machine\" after every bug"),
    p("c-office", "What does everyone know about the office?", "The coffee, a plant, the name of a meeting room.", "For example: the plant named Kevin, and the meeting room nobody can book"),
    p("c-ritual", "What is the company's tradition?", "Lunch, a hackathon, the Friday demo.", "For example: every Thursday we eat together, and whoever is late buys coffee"),
    p("c-legend", "Which mishap can everyone laugh about today?", "Something that became a legend, without hurting anyone.", "For example: the customer demo where the system went down at the worst moment"),
    p("c-next", "What's ahead for next year?", "A goal, a launch, a move.", "For example: our first office abroad"),
  ],
};

/** The event tiles (placeholder list; Tanya will revise it). Each event has its own questions. */
export const EVENTS: EventTile[] = [
  { id: "birthday", label: "Birthday", shape: "person", icon: "🎂", target: 12 },
  { id: "round-birthday", label: "Milestone birthday", shape: "person", icon: "🎈", target: 12, override: { prompts: MILESTONE } },
  { id: "bar-bat", label: "Bar or bat mitzvah", shape: "person", icon: "✡️", target: 12, override: { prompts: MITZVAH } },
  { id: "farewell", label: "Farewell or retirement", shape: "person", icon: "👋", target: 12, override: { prompts: FAREWELL } },
  { id: "bachelor", label: "Bachelor or bachelorette party", shape: "person", icon: "🥂", target: 12, override: { prompts: BACHELOR } },
  { id: "shower", label: "Baby shower", shape: "person", icon: "🎁", target: 12, override: { prompts: SHOWER } },
  { id: "wedding", label: "Wedding", shape: "couple", icon: "💍", target: 12 },
  { id: "anniversary", label: "Anniversary", shape: "couple", icon: "💞", target: 12, override: { prompts: ANNIVERSARY } },
  { id: "family", label: "Family gathering", shape: "group", icon: "👨‍👩‍👧‍👦", target: 12 },
  { id: "reunion", label: "Class reunion", shape: "group", icon: "🎓", target: 12, override: { prompts: REUNION } },
  { id: "teambuilding", label: "Team day", shape: "group", icon: "🤝", target: 12, override: { prompts: TEAM } },
  { id: "toast", label: "Office party", shape: "group", icon: "🍾", target: 12, override: COMPANY },
];

const LEAD = "Not sure? Skip it. Everything is saved and you can come back to it later.";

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
  },

  event: {
    title: "What are you celebrating?",
  },

  who: {
    titleLabel: "Game title",
    titleEdit: "Edit",
    screenNote: "Your Game's Name",
    required: "Write a name to continue",
  },

  stories: {
    answered: "Answered",
    modeFree: "Free story",
    modeChoice: "Four options",
    choiceQuestion: "The question",
    choiceHelp: "Write four answers and mark the correct one. Guests will pick one.",
    answer: "Answer",
    correctShort: "Correct",
    counter: "{n} of {total} questions",
    meterLabel: "We have material for",
    needMore: "We need at least 3 answers to build a game. {n} more to go.",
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
    count: "Question {i} of {n}",
    skip: "Skip",
    extra: {
      id: "extra",
      label: "Anything else you have not told us?",
      hint: "A funny story, a question of your own, or something you think should be asked about or mentioned in the game.",
      placeholder: "For example: At the last party, the guest of honor sang every song with the wrong lyrics. Everyone still talks about it.",
    },
    extraQuestion: "Write your question here",
  },

  details: {
    hostTitle: "Select a host for the game",
    hostLead: "Choose a character or create your own host.",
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

/** Reuse the Birthday favorites wording while keeping each event's saved answer separate. */
const favorites = (id: string, placeholder: string): Prompt => ({ ...BIRTHDAY[1], id, placeholder });

const eventDetails: Record<string, Partial<ShapeConfig>> = {
  birthday: { extraLabel: "Celebrated age (optional)", extraPlaceholder: "For example: 12", prompts: BIRTHDAY },
  "round-birthday": { extraLabel: "Celebrated age (optional)", extraPlaceholder: "For example: 60", prompts: BIRTHDAY },
  "bar-bat": { extraLabel: "Celebrated age (optional)", extraPlaceholder: "For example: 12", prompts: [
    { ...BIRTHDAY[0], id: "y-hobby" },
    favorites("y-favs", "For example: Spider-Man, the Lakers, Harry Potter, Stranger Things, Taylor Swift, pizza, Grandma, Minecraft and the beach."),
    { ...BIRTHDAY[2], id: "y-guests", placeholder: "For example: Mom Sarah, Dad Mark, sister Maya, Grandpa David and school friends Ben and Mia." },
    p("y-growing", "How has {name} grown up this year?", "Taller than a parent? A new responsibility, a new friend, a big change, an unusual win or a memorable trip.", "For example: Alex is finally taller than Mom, started walking the dog alone, made a new friend at camp and won the school science fair."),
    { ...BIRTHDAY[4], id: "y-now", placeholder: "For example: Alex is learning guitar, saving for a new bike, practicing basketball every afternoon and asking for a puppy." },
  ] },
  farewell: { extraLabel: "Role or position (optional)", extraPlaceholder: "For example: Head of finance", prompts: [
    p("f-known", "Tell us a little about {name}", "What are they best known for at work, what everyone comes to them for, what they always eat at lunch, what do they have on their desk.", "For example: Alex can fix any spreadsheet, brings the same tuna sandwich every day and has a desk full of tiny plants and family photos."),
    p("f-habit", "Work friends and habits", "Who does {name} work closest with and what do they do together? A repeated joke in every meeting, a mug nobody else may touch.", "For example: Alex has lunch with Dana and Mike, starts every meeting with 'one quick question' and never lets anyone borrow the blue coffee mug."),
    favorites("f-favorites", "For example: The Godfather, the Yankees, detective novels, The Office, Queen, pasta, their grandkids and the lake cabin."),
    p("f-moments", "Which work moments does everyone remember?", "A big project, a promotion, an unusual win, a crisis they saved, a celebration.", "For example: Alex saved the launch when the system crashed, became team lead and celebrated the biggest sale with pizza for the whole office."),
    p("f-next", "What's next for {name}?", "A new job, a trip, a hobby they have waited for, what do they wish for themselves, what do they spend their time on, what do they talk about most.", "For example: Alex is planning a train trip through Europe, learning Spanish and spending every spare minute restoring an old sailboat."),
  ] },
  bachelor: { extraLabel: "Future spouse name (optional)", extraPlaceholder: "For example: Sam", prompts: [
    p("h-about", "Tell us a little about {name}", "What do they like, what are their hobbies, what are they good at (what do they think they're good at...), what do they study or do for a living, do they collect anything.", "For example: Alex is an architect, loves karaoke and hiking, collects vinyl records and insists nobody makes better tacos."),
    p("h-partner", "Who is {name} marrying, and how did they meet?", "Tell us how and where they met, what their relationship is like and what they like doing together.", "For example: Alex and Sam met at a friend's barbecue, bonded over terrible puns and now spend Sundays hiking and trying new brunch spots."),
    favorites("h-favorites", "For example: Bridesmaids, the Knicks, mystery novels, Friends, Beyoncé, tacos, their sister, Mario Kart and New York."),
    p("h-crew", BIRTHDAY[2].label, "School, college, work, family. First names are enough and only people who will be happy to be in the game.", "For example: School friend Jamie, college roommates Kate and Jo, cousin Ben and Maya from the first job."),
    p("h-proposal", "The proposal and the wedding", "Who asked and where, what is {name} most looking forward to after the wedding, where are they planning their honeymoon to be.", "For example: Sam proposed on a rainy hike. Alex can't wait to move into their new home together, and they are planning a honeymoon in Greece."),
  ] },
  shower: { extraLabel: "Parents name (optional)", extraPlaceholder: "For example: Emma and Sam", prompts: [
    p("baby-about", "Tell us a little about {name} and the parents-to-be", "What do they like, what are their hobbies, what do they study or do for a living, what are they good at, and what can you share about the baby on the way?", "For example: Emma is a teacher and Sam is a chef. They love hiking, collect children's books and are expecting their first baby in March."),
    p("baby-favorites", "What are their favorite things right now?", "Favorite movies, shows, songs, food, places, comfort snacks and pregnancy cravings.", "For example: Emma keeps rewatching Friends, craves mangoes and toast, and loves Sunday walks by the lake with Sam."),
    p("s-family", "Who will be at the shower, and how do they know {name}?", "Parents, siblings, grandparents-to-be and friends. First names are enough and only people who will be happy to be in the game.", "For example: Mom Ruth, brother Dan, Sam's dad Mike, best friend Mia and college roommate Jess."),
    p("baby-news", "Memorable moments on the way to parenthood", "How they shared the news, who heard first, funny reactions, a new home or an unexpected moment during the pregnancy.", "For example: They gave Grandma tiny shoes at dinner, Sam cried at the first scan and the cat has already claimed the new crib."),
    p("baby-plans", "What are they looking forward to as parents?", "Baby names they are happy to share, nursery plans, family traditions, what they wish for and what they keep talking about.", "For example: A jungle-themed nursery, reading bedtime stories, teaching the baby to swim and introducing them to the family dog."),
  ] },
  wedding: { prompts: [
    p("w-about", "Tell us a little about {name}", "What does each of them like, what are their hobbies, what do they study or do for a living, what are they good at, and what do they enjoy together?", "For example: Dana is a designer who loves pottery, Ben is a teacher who plays guitar, and both take weekend hikes far too seriously."),
    p("w-met", "Tell us about {name}'s relationship", "How and where they met, their first date, how the proposal happened, their habits and what they like doing together.", "For example: They met at a friend's party, went mini golfing on their first date and got engaged in the park where they walk their dog."),
    p("w-taste", "What are {name}'s favorite things?", "Favorite movies, shows, songs, food, teams, games and places. Tell us what they share and where their tastes are completely different.", "For example: They love sushi and road trips. Dana picks romantic comedies, Ben picks sci-fi, and both know every word of their first-dance song."),
    p("w-people", "Wedding guests and how do they know the couple?", "Parents, siblings, wedding-party members and friends from each side. First names are enough and only people who will be happy to be in the game.", "For example: Dana's sister Lily is maid of honor, Ben's childhood friend Josh is best man, and their college friends introduced them."),
    p("w-day", "The wedding and what comes next", "What makes the day special, what they are most looking forward to, honeymoon plans, a new home or a shared dream.", "For example: They chose the bakery from their first date for the cake, are honeymooning in Italy and hope to adopt another dog."),
  ] },
  anniversary: { prompts: [
    p("a-about", "Tell us a little about {name}", "What does each of them like, what are their hobbies, what do they do or did they do for a living, and what are they known for together?", "For example: Pat is a retired nurse who gardens, Lee teaches music and cooks, and together they host the family's loudest Sunday lunches."),
    p("a-met", "Tell us about {name}'s relationship", "How and where they met, their first date, wedding memories, their habits and what has kept them close over the years.", "For example: They met on a bus 30 years ago, got married in the rain and still leave each other notes on the kitchen counter."),
    p("a-taste", "What are {name}'s favorite things?", "Favorite movies, shows, songs, food, places and things they do together. Include the favorites they disagree about.", "For example: Friday pizza, old jazz records and beach walks. Pat loves detective shows while Lee always votes for a musical."),
    p("a-family", "Who will be celebrating with {name}?", "Children, grandchildren, siblings and friends, and how they know the couple. First names are enough and only people who will be happy to be in the game.", "For example: Kids Amy and Jo, grandkids Max and Ella, and Lin and Mark, who have been their neighbors for 25 years."),
    p("a-memories-plans", "Their biggest moments and what comes next", "A move, a family milestone, an unusual win, a memorable trip, a shared wish or something they keep planning together.", "For example: They moved to Denver, became grandparents, finally visited Japan and are now planning to learn ballroom dancing."),
  ] },
  family: { namePlaceholder: "For example: The Miller family", extraPlaceholder: "For example: Thanksgiving", prompts: [
    p("g-roots", "Tell us a little about {name}", "Where the family comes from, what everyone is known for, shared hobbies, talents and things you love doing together.", "For example: The Millers grew up in Ohio, love camping and board games, and everyone claims to make the best apple pie."),
    p("g-food", "What are the family's favorite things?", "Favorite food, recipes, songs, movies, teams, games and places. Who loves what, and what does everyone choose together?", "For example: Aunt Sue's lasagna, old Disney movies, the Cubs, Monopoly and summers at the lake."),
    p("g-who", "Who will be at the gathering?", "How everyone is related, nicknames and familiar family roles. First names are enough and only people who will be happy to be in the game.", "For example: Grandma Rose, her kids Amy and Mark, cousins Ben and Mia, and Uncle Bob, who always arrives with three desserts."),
    p("g-memory", "What family moments should be in the game?", "A new baby, a wedding, a move, a graduation, an unusual win, a memorable trip or a story everyone still tells.", "For example: Sam graduated, Mia had baby Leo, and everyone still laughs about the camping trip when the tent blew away."),
    p("g-tradition", "Family traditions and what comes next", "What happens whenever you get together, what everyone talks about, a coming celebration, a shared plan or a wish for the family.", "For example: Football after Thanksgiving lunch, Grandma's yearly photo, and plans to rent a beach house together next summer."),
  ] },
  reunion: { namePlaceholder: "For example: Class of 04'", extraPlaceholder: "For example: 20 years reunion!", prompts: [
    p("r-class", "Tell us a little about {name}", "The school and graduation year, what the class was known for, favorite subjects, clubs, hobbies and talents.", "For example: Lincoln High, class of 2004. Half the class was in the school play, everyone loved art, and the soccer team made the finals."),
    p("r-trends", "What were everyone's favorite things back then?", "Favorite songs, movies, TV shows, food, teams, games, clothes and places to hang out.", "For example: Friends, pop-punk playlists, flip phones, cafeteria fries and the diner across from school."),
    p("r-who", "Who will be at the reunion, and who was who at school?", "Friend groups, teammates, classmates and teachers you remember. First names are enough and only people who will be happy to be in the game.", "For example: Jamie organized every trip, Mia and Ben ran the school paper, and Coach Pat is joining us too."),
    p("r-events", "Which school moments does everyone remember?", "A class trip, a big game, prom, a school play, an unusual win or a funny mishap people can laugh about now.", "For example: The senior trip when the bus got lost, winning the regional final and the surprise teacher dance at prom."),
    p("r-now", "What has happened since, and what's next?", "New jobs, families, moves, surprising hobbies, dreams and plans people are happy to share.", "For example: Kevin became a chef, Jo moved to Canada, Maya runs marathons and the old band wants to play together again."),
  ] },
  teambuilding: { nameLabel: "What is the company or team called?", namePlaceholder: "For example: Apple", extraPlaceholder: "For example: Team building", prompts: [
    p("t-what", "Tell us a little about {name}", "What the team does, what everyone is known for, shared interests, talents and what people come to you for.", "For example: We build the mobile app, solve impossible support tickets and take our lunchtime puzzle competition very seriously."),
    p("t-culture", "Team favorites and habits", "Favorite lunch spots, snacks, shows, games, meeting rituals, running jokes and things everyone talks about.", "For example: Thursday tacos, Mario Kart after demos, a debate about the best coffee and the phrase 'one tiny change' in every meeting."),
    p("t-who", "Who will be at the team day?", "Roles, who works closest with whom, nicknames and what people enjoy doing together. First names are enough.", "For example: Dana designs, Ben builds, and Jo tests. Dana and Jo run together, while Ben is the unofficial office barista."),
    p("t-win", "Which team moments does everyone remember?", "A big project, a launch, a new teammate, an unusual win, a crisis you solved or a celebration.", "For example: Shipping the app in eight weeks, rescuing the big demo and celebrating our first thousand users with homemade cake."),
    p("t-next", "What is the team looking forward to?", "A goal, a new project, a trip, a skill people want to learn or something the team keeps planning together.", "For example: Launching our new feature, learning to make better presentations and finally organizing the team camping weekend."),
  ] },
  toast: { namePlaceholder: "For example: Apple", extraPlaceholder: "For example: End-of-year party", prompts: [
    p("c-history", "Tell us a little about {name}", "What the company does, how it started, what people are best known for and what makes this workplace special.", "For example: We started with three people in one room, now design apps for small businesses and still celebrate every new customer with a bell."),
    p("c-office", "Office favorites and habits", "Favorite lunch spots, snacks, music, office objects, meeting rituals, running jokes and things everyone talks about.", "For example: Friday bagels, the plant named Kevin, the meeting room nobody can book and a very competitive office playlist."),
    p("c-who", "Who will be at the office party?", "Teams, roles, work friendships, nicknames and what people do together. First names are enough and only people who will be happy to be in the game.", "For example: Dana from design brings cakes, Mike from sales organizes soccer, and Jo and Ben have lunch together every day."),
    p("c-year", "Which moments from this year should be in the game?", "A big project, a promotion, new colleagues, an unusual win, a crisis someone saved or a celebration.", "For example: We launched a new product, welcomed five colleagues, moved upstairs and won a client after a last-minute presentation rescue."),
    p("c-next", "What is everyone looking forward to?", "Next year's plans, new projects, a move, team wishes, a trip or something people keep talking about.", "For example: Opening a second office, bringing back the summer picnic and finally replacing the temperamental coffee machine."),
  ] },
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
