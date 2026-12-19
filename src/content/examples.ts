/**
 * The examples library: /examples/ and /examples/<event>/ (docs/history/2026-12-19-examples-library.md).
 * Every question here is a fictional example scenario, never a real event or customer (CLAUDE.md).
 * Question types follow docs/game-writing.md: story (text), photo, movie (Movie Ghosts), song.
 * No prices in this file: pages read them from src/config/pricing.ts.
 * `createEvent` is the tile id in src/content/create.ts (?event=<id> opens /create with that event picked).
 * `useCase` is the planned money page for the event, built by another stream; the link may 404 until it ships.
 */
import { CREATE_URL } from "../config/pricing";

export type QType = "story" | "photo" | "movie" | "song";
/** [type, question, right answer, wrong 1, wrong 2, wrong 3] */
type Row = [QType, string, string, string, string, string];
export interface Question {
  type: QType;
  q: string;
  options: string[];
  correct: number;
}

export interface Related {
  href: string;
  label: string;
}
export interface HostLine {
  moment: string;
  line: string;
}
export interface TypeRow {
  type: string;
  example: string;
  why: string;
}
export interface ExampleEvent {
  slug: string;
  /** Short name used in headings, e.g. "wedding". */
  name: string;
  /** Event label used in breadcrumbs and the hub. */
  label: string;
  createEvent: string;
  useCase: string;
  useCaseLabel: string;
  seoTitle: string;
  description: string;
  h1: string;
  answer: string;
  scenario: string;
  /** Who is the fictional guest of honor, for the host script. */
  hostName: string;
  questions: Question[];
  hostScript: HostLine[];
  typeTable: TypeRow[];
  timing: string[];
  related: Related[];
  faq: { q: string; a: string }[];
}

/** Rotates the right answer through positions A to D so the examples do not always put it first. */
function build(rows: Row[]): Question[] {
  return rows.map(([type, q, right, w1, w2, w3], i) => {
    const wrong = [w1, w2, w3];
    const pos = (i * 3 + 1) % 4;
    const options = [...wrong.slice(0, pos), right, ...wrong.slice(pos)];
    return { type, q, options, correct: pos };
  });
}

export const createLinkFor = (event: ExampleEvent) => `${CREATE_URL}/?event=${event.createEvent}`;

const wedding: ExampleEvent = {
  slug: "wedding",
  name: "wedding",
  label: "Wedding",
  createEvent: "wedding",
  useCase: "/wedding-trivia-game/",
  useCaseLabel: "Wedding trivia game",
  seoTitle: "Wedding Trivia Questions About the Couple: 20 Examples",
  description: "20 example wedding trivia questions about the couple, a sample host script, question types that work and a printable sheet. Played live on the big screen.",
  h1: "Wedding Trivia Questions About the Couple: 20 Examples and a Host Script",
  answer: "A wedding trivia game asks guests questions about the couple, such as how they met, who said I love you first and what their first trip was. These 20 example questions show the style, and the host script and timing tips below help you place the game between dinner and the toasts.",
  scenario: "Maya and Daniel, a fictional couple who met in a laundromat and have been together six years.",
  hostName: "Maya and Daniel",
  questions: build([
    ["story", "Where did Maya and Daniel meet?", "A laundromat", "A coffee shop", "A friend's rooftop party", "A dog park"],
    ["story", "Who said \"I love you\" first?", "Daniel, by text", "Maya, in the car", "Both, at the same moment", "Daniel, in front of her mother"],
    ["story", "What was the first meal Daniel cooked for Maya?", "Burnt grilled cheese", "Spaghetti and meatballs", "Tacos", "Instant noodles"],
    ["story", "Who is more likely to be late to their own wedding?", "Maya, by about ten minutes", "Daniel, hunting for his keys", "The best man", "The officiant"],
    ["photo", "This photo is from their first trip together. Where were they?", "A rainy lake cabin", "Lisbon", "A beach in Mexico", "A ski resort"],
    ["story", "How did Daniel propose?", "In the kitchen, in socks", "On a mountain trail", "At a baseball game", "On a hot air balloon"],
    ["story", "What does Maya order every single time at their favorite diner?", "Pancakes with a side of bacon", "A veggie omelet", "French toast", "Just coffee"],
    ["song", "Which song was playing the night they decided to move in together?", "The one from the road trip playlist", "Their first dance song", "A 90s slow jam", "The theme from their favorite show"],
    ["story", "Who snores louder?", "Daniel, and he denies it", "Maya, and she denies it", "The dog", "Nobody, they say"],
    ["movie", "Which movie do they quote to each other all the time?", "The road trip comedy", "A romantic classic", "A superhero blockbuster", "A cartoon musical"],
    ["story", "What nickname does Maya's grandmother use for Daniel?", "The tall one", "Danny boy", "Professor", "Handsome"],
    ["story", "Who wins every argument about directions?", "Maya's phone, never Daniel", "Daniel's memory", "Whoever is not driving", "Nobody, they get lost together"],
    ["story", "What was on the very first text Maya sent Daniel?", "A photo of a stray sock", "\"Is this your laundry?\"", "A thumbs up", "A meme about Mondays"],
    ["story", "Where will they honeymoon?", "A small island with no Wi-Fi", "A city break in Rome", "A road trip along the coast", "At home, in pajamas"],
    ["photo", "Who is the toddler in this photo, wearing a superhero cape?", "Daniel", "Maya", "The best man", "Maya's brother"],
    ["story", "What do they argue about most?", "The thermostat", "Which show to watch", "How to load the dishwasher", "What to name the dog"],
    ["story", "What is Maya's secret talent?", "She can parallel park in one move", "She sings opera in the shower", "She can juggle", "She can fix any printer"],
    ["story", "What did Daniel say when asked for his wedding wish?", "\"That nobody sees my dance moves\"", "\"An open bar\"", "\"Good weather\"", "\"A short ceremony\""],
    ["story", "Which friend has known both of them the longest?", "Priya, since the laundromat days", "The maid of honor", "Daniel's college roommate", "Maya's cousin"],
    ["story", "What will Maya say in ten years when asked about today?", "\"It went by too fast\"", "\"The cake was perfect\"", "\"Daniel cried first\"", "\"I would do it again\""],
  ]),
  hostScript: [
    { moment: "Opening", line: "Good evening, everyone! You have eaten, you have hugged the bride, and now it is time to find out who really knows Maya and Daniel. Phones out, scan the code, and let's play." },
    { moment: "Before question 1", line: "Easy one to start, a warm-up. Where did these two meet? Think about the least romantic place you can imagine." },
    { moment: "After a funny reveal", line: "A laundromat! Daniel, you were folding socks when you met your wife. I hope you kept the receipt." },
    { moment: "Midway", line: "Table six, I see you in second place. Keep your eyes on table two, they have been very quiet, which is suspicious." },
    { moment: "Closing", line: "And the winner is the table that read the room best. Congratulations! Maya, Daniel, may your next fifty years have more laughs than wrong turns. Now, who is ready to dance?" },
  ],
  typeTable: [
    { type: "Story question", example: "Who said I love you first?", why: "Everyone has a guess, and the couple's reaction is the entertainment." },
    { type: "Photo question", example: "Who is the toddler in the cape?", why: "A childhood photo gets a gasp from the whole room, from grandparents to friends." },
    { type: "Movie question", example: "Which film do they quote constantly?", why: "Shared taste in movies is something both families can guess." },
    { type: "Song question", example: "Which song played the night they moved in?", why: "A short clip lets the room sing along before the answer appears." },
  ],
  timing: [
    "Between dinner and the toasts, or during the gap after the cake. The game takes about 10 to 15 minutes, so it fits between two scheduled moments.",
    "Keep it away from the first dance and the speeches. Guests need to be seated with their phones in reach.",
    "Ask the DJ or venue for the screen and Wi-Fi ahead of time, and test the game link at the rehearsal.",
    "Seat families at mixed tables so each table has someone who knows the bride and someone who knows the groom.",
  ],
  related: [
    { href: "/blog/wedding-reception-games/", label: "Wedding reception games guests actually play" },
    { href: "/blog/newlywed-game-questions/", label: "Newlywed game questions" },
    { href: "/blog/rehearsal-dinner-ideas/", label: "Rehearsal dinner ideas" },
    { href: "/blog/mr-and-mrs-quiz-questions/", label: "Mr and Mrs quiz questions" },
  ],
  faq: [
    { q: "How many trivia questions should a wedding game have?", a: "Use 8 to 12 questions for a live game on the big screen. That is about 10 to 15 minutes, which keeps the room engaged without delaying dinner or the dance floor." },
    { q: "When is the best time to play wedding trivia?", a: "Between dinner and the toasts is the most common slot, since guests are seated and relaxed. A cocktail hour game also works if guests can see a screen." },
    { q: "Are these the actual questions guests will get?", a: "No. They are fictional example scenarios (not a real event) that show the style. Your game uses your own stories, photos and inside jokes about the couple." },
    { q: "Can guests who are not at the wedding play?", a: "Yes. The game runs on a shared screen and guests answer from their phone's browser, so a guest on a video call can join with the same code." },
  ],
};

const birthday: ExampleEvent = {
  slug: "birthday",
  name: "birthday",
  label: "Birthday",
  createEvent: "round-birthday",
  useCase: "/birthday-trivia-game/",
  useCaseLabel: "Birthday trivia game",
  seoTitle: "Birthday Trivia Questions About the Guest of Honor",
  description: "18 example birthday trivia questions about the guest of honor, a sample host script, timing tips and a printable sheet. Played live on a big screen.",
  h1: "Birthday Trivia Questions About the Guest of Honor: 18 Examples",
  answer: "A personal birthday trivia game asks guests questions about the birthday person, such as their first job, their childhood nickname and the story everyone retells. These 18 example questions show how a milestone birthday can turn into a game, with a host script and timing tips.",
  scenario: "Sam, a fictional guest of honor turning 40, with a long history of questionable haircuts and a famous road trip.",
  hostName: "Sam",
  questions: build([
    ["story", "What was Sam's nickname in college?", "Pancake", "Sunshine", "The Professor", "Turbo"],
    ["story", "What was Sam's very first job?", "Delivering newspapers", "Scooping ice cream", "Mowing lawns", "Washing cars"],
    ["photo", "What year was this haircut, which Sam still denies?", "Sophomore year of high school", "The year of the road trip", "Right after college", "Last summer"],
    ["story", "Which food will Sam never share?", "The last slice of pizza", "Dessert", "Fries", "Anything with cheese"],
    ["song", "Which song does Sam sing in the shower, loudly?", "The one from the first concert", "A 70s classic", "A boy band hit", "A show tune"],
    ["story", "How many times has Sam locked himself out of the house?", "Three, and one was on camera", "Never", "Once", "More than ten"],
    ["story", "What did Sam say he would be when he grew up, at age six?", "A garbage truck driver", "An astronaut", "A chef", "A pirate"],
    ["movie", "Which movie does Sam insist on watching every December?", "The action classic with the elevator", "A holiday cartoon", "A romantic comedy", "A space opera"],
    ["story", "What is the story everyone retells about the road trip?", "The sheep on the highway", "The flat tire in the snow", "The motel with one bed", "The wrong state"],
    ["story", "Who in this room has known Sam the longest?", "His cousin Alex", "His college roommate", "His neighbor", "His mother, obviously"],
    ["story", "What does Sam do the minute he gets home from a trip?", "Takes a long nap on the couch", "Unpacks everything", "Orders takeout", "Calls his mother"],
    ["photo", "Where is Sam in this photo, sitting in a bucket?", "A family camping trip", "A beach in Florida", "A fishing boat", "A music festival"],
    ["story", "Which gadget did Sam buy and never use?", "A bread machine", "A treadmill", "A drone", "A guitar"],
    ["story", "What is Sam's secret talent?", "He can name any dog breed in seconds", "He can bake a perfect pie", "He can juggle three oranges", "He can whistle with two fingers"],
    ["story", "What does Sam always say when the waiter asks about dessert?", "\"Just one fork, please\"", "\"I am too full\"", "\"Surprise me\"", "\"Do you have anything chocolate?\""],
    ["story", "Where would Sam most like to retire someday?", "A cabin by a lake", "A beach town", "A big city loft", "Near his grandkids, someday"],
    ["story", "What is Sam's most overused phrase?", "\"Well, actually...\"", "\"I will be right there\"", "\"Classic\"", "\"No worries\""],
    ["story", "What will Sam say about turning 40 on his next birthday?", "\"I feel exactly 39\"", "\"I do not feel a day over 30\"", "\"I need a nap\"", "\"Where did the time go?\""],
  ]),
  hostScript: [
    { moment: "Opening", line: "Welcome, friends and family! We are here to celebrate Sam turning 40, so let's see who really knows him. Scan the code on the screen and grab a drink, because the answers might surprise you." },
    { moment: "Before question 1", line: "Warm-up round. What did people call Sam in college? Take your best guess and do not look at Sam, he is already blushing." },
    { moment: "After a funny reveal", line: "Pancake! I am told the full story involves a diner and a bet. We will not be taking questions." },
    { moment: "Midway", line: "We are at the halfway mark, and the leaderboard is tight. Some of you clearly know him better than he knows himself." },
    { moment: "Closing", line: "That is the game! The winner gets bragging rights until his next birthday. Sam, here is to another year of road trips and bad haircuts. Cake is next." },
  ],
  typeTable: [
    { type: "Story question", example: "What was Sam's college nickname?", why: "The answer is a story the room wants to hear, which turns a quiz into a toast." },
    { type: "Photo question", example: "What year was this haircut?", why: "An old photo is funny at any age and works for every generation in the room." },
    { type: "Movie question", example: "Which movie does Sam watch every December?", why: "A favorite film is a safe, friendly guess for mixed groups." },
    { type: "Song question", example: "Which song does Sam sing in the shower?", why: "A clip gets the whole room humming before the reveal." },
  ],
  timing: [
    "Play it after the meal and before the cake. Guests are seated, relaxed and ready to laugh.",
    "For a surprise party, run it after the guest of honor arrives so they can react to the answers.",
    "Mixed ages work best. Add one or two questions that a child or a grandparent can answer.",
    "If the party is at a restaurant or bar, ask about a screen in advance, or play on a laptop connected to a TV.",
  ],
  related: [
    { href: "/blog/birthday-party-games-for-adults/", label: "Birthday party games for adults" },
    { href: "/blog/40th-birthday-party-ideas/", label: "40th birthday party ideas" },
    { href: "/blog/50th-birthday-party-ideas/", label: "50th birthday party ideas" },
    { href: "/blog/how-well-do-you-know-me-questions/", label: "How well do you know me questions" },
  ],
  faq: [
    { q: "What are good trivia questions for a birthday party?", a: "The best ones are about the birthday person: first jobs, nicknames, trips, favorite foods and the stories everyone retells. They give guests a reason to laugh and to share their own memories." },
    { q: "How many questions does a birthday trivia game need?", a: "Between 8 and 12 questions is enough. It runs about 10 to 15 minutes, so you can play before the cake without losing the party." },
    { q: "Do I need to know a lot about the birthday person to make the game?", a: "You need a few stories and some photos. Friends and family can send you theirs, and you add everything in the game creator." },
    { q: "Can I play a birthday trivia game on Zoom?", a: "Yes. Share the big screen on a video call, and guests at home join from their phones with the code." },
  ],
};

const retirement: ExampleEvent = {
  slug: "retirement",
  name: "retirement party",
  label: "Retirement",
  createEvent: "farewell",
  useCase: "/retirement-party-game/",
  useCaseLabel: "Retirement party game",
  seoTitle: "Retirement Party Trivia Questions: 16 Examples",
  description: "16 example retirement party trivia questions about the retiree and their career, a sample host script, timing tips and a printable sheet.",
  h1: "Retirement Party Trivia Questions About the Retiree: 16 Examples",
  answer: "A retirement party trivia game asks colleagues, family and friends questions about the retiree, such as their first day on the job, their office habits and the stories only their team knows. These 16 example questions show the tone, with a host script and timing tips.",
  scenario: "Linda, a fictional teacher retiring after many years at the same school, known for her red pens and her legendary field trips.",
  hostName: "Linda",
  questions: build([
    ["story", "What was Linda's first day at the school like?", "She got lost and ended up in the gym", "She taught a perfect lesson", "She arrived an hour early", "It rained, and she forgot her keys"],
    ["story", "What color pen does Linda use for grading?", "Purple, never red", "Red, of course", "Green", "Whatever is on her desk"],
    ["photo", "Who are the two people next to Linda in this photo from her first staff party?", "The principal and the school nurse", "Two students", "Her sisters", "The custodians"],
    ["story", "What is Linda's most famous field trip?", "The one with the lost bus", "A visit to the science museum", "A day at the farm", "A walk to the lake"],
    ["story", "Which phrase does Linda say when the class gets loud?", "\"Inside voices, please\"", "\"Eyes on me\"", "\"Let's take a breath\"", "\"I am waiting\""],
    ["story", "What is hidden in Linda's top desk drawer?", "A stash of emergency chocolate", "A pile of old tests", "A collection of stickers", "A spare pair of shoes"],
    ["song", "Which song does Linda play during cleanup time?", "A jazz classic", "A kids' sing-along", "A rock anthem", "A lullaby"],
    ["story", "How many pairs of reading glasses does Linda own?", "At least six, in six rooms", "One", "Two", "Four"],
    ["story", "What does Linda do every Friday afternoon?", "Brings donuts to the staff room", "Cleans her desk", "Plans next week's lessons", "Leaves early for the lake"],
    ["movie", "Which movie did Linda show on the last day before every summer break?", "The animated classic", "A school musical", "A nature documentary", "A comedy from the 80s"],
    ["story", "What is the first thing Linda will do on her first day of retirement?", "Sleep until nine", "Travel to the coast", "Start a garden", "Reorganize the garage"],
    ["story", "Where does Linda want to travel first?", "A train through the mountains", "A beach in the south", "A tour of national parks", "Visit her grandchildren"],
    ["story", "What did Linda's students give her most often?", "Hand-drawn cards", "Apples", "Coffee mugs", "Flowers from the yard"],
    ["story", "What is Linda's secret talent?", "She can silence a room with one look", "She plays the banjo", "She can bake a pie in ten minutes", "She can fix any copier"],
    ["story", "Who in the room worked with Linda the longest?", "Mr. Alvarez, down the hall", "The librarian", "Her neighbor", "Her husband, in the classroom next door"],
    ["story", "What will the staff miss most about Linda?", "Her stories at lunch", "Her organized binders", "Her donuts", "Her fearless hallway voice"],
  ]),
  hostScript: [
    { moment: "Opening", line: "Welcome, everyone! Linda spent years teaching us all something, and tonight it is our turn to be tested. Scan the code, and may the best student win." },
    { moment: "Before question 1", line: "First question. What was Linda's first day like? No peeking at the teacher's notes, Linda, you are the answer key." },
    { moment: "After a funny reveal", line: "She ended up in the gym! And she still got the best lesson of the year out of it. That is Linda for you." },
    { moment: "Midway", line: "Halfway there, and the staff room is leading. The families are catching up, so it is anyone's game." },
    { moment: "Closing", line: "Final scores are in. Congratulations to our winners, and Linda, congratulations on a career well taught. Enjoy every sunrise you now sleep through. We will miss you." },
  ],
  typeTable: [
    { type: "Story question", example: "What is Linda's most famous field trip?", why: "Colleagues and family share their own versions, so the room is already talking before the reveal." },
    { type: "Photo question", example: "Who is next to Linda in this old staff photo?", why: "Retirement parties mix generations, and a throwback photo gets a reaction from everyone." },
    { type: "Movie question", example: "Which movie did Linda show before every break?", why: "A shared ritual gives a room of colleagues a chance to feel part of her story." },
    { type: "Song question", example: "Which song plays during cleanup?", why: "A familiar song is a short, easy way to include everyone." },
  ],
  timing: [
    "Play it after the meal and before the speeches. A short game warms up the room so the toasts land better.",
    "Keep it to about 10 to 15 minutes. People often need to leave early on a work night.",
    "Ask two or three colleagues and family members to send stories ahead of time. Their answers make the best questions.",
    "If the team is remote, share the screen on a video call and let everyone join from their phone.",
  ],
  related: [
    { href: "/blog/retirement-party-ideas/", label: "Retirement party ideas" },
    { href: "/blog/team-trivia-for-work/", label: "Team trivia for work" },
    { href: "/blog/virtual-team-building-activities/", label: "Virtual team building activities" },
  ],
  faq: [
    { q: "What are fun trivia questions for a retirement party?", a: "Ask about the retiree's first day, office habits, famous stories and what they plan to do next. Questions that colleagues and family can answer from their own memories work best." },
    { q: "Can the whole office play a retirement trivia game?", a: "Yes. Guests answer from their phones, so a whole office, a family and remote colleagues can play together on one leaderboard." },
    { q: "Do I need to be funny to make a retirement game?", a: "No. The host on the screen tells the story behind each answer, so you only need to collect the stories and photos." },
    { q: "How long should a retirement trivia game be?", a: "About 10 to 15 minutes, with 8 to 12 questions. It fits easily before the speeches." },
  ],
};

const bachelorette: ExampleEvent = {
  slug: "bachelorette",
  name: "bachelorette party",
  label: "Bachelorette",
  createEvent: "bachelor",
  useCase: "/bachelorette-party-game/",
  useCaseLabel: "Bachelorette party game",
  seoTitle: "Bachelorette Party Trivia Questions: 16 Examples",
  description: "16 example bachelorette party trivia questions about the bride, a sample host script, timing tips and a printable sheet. Also works as a hen party game.",
  h1: "Bachelorette Party Trivia Questions About the Bride: 16 Examples",
  answer: "A bachelorette party trivia game asks the bride's friends questions about her, such as her college adventures, her worst date and what she would never admit. These 16 example questions show the playful tone, with a host script and timing tips. It also works for a hen party.",
  scenario: "Priya, a fictional bride-to-be with a wild road trip, a legendary karaoke night and a very organized group chat.",
  hostName: "Priya",
  questions: build([
    ["story", "Where did Priya and her best friends first meet?", "Freshman year, in the elevator", "In a yoga class", "At a concert", "On a group trip abroad"],
    ["story", "What was Priya's worst date ever?", "He brought his mother", "He forgot his wallet", "He fell asleep at dinner", "He took a call for an hour"],
    ["song", "Which song does Priya request at every karaoke night?", "The power ballad from the road trip", "A 2000s pop hit", "A country classic", "A song from her favorite film"],
    ["photo", "Where was Priya in this photo, wearing a plastic crown?", "Her 25th birthday weekend", "A friend's wedding", "A trip to Nashville", "A Halloween party"],
    ["story", "What is Priya's go-to excuse when she is late?", "\"My phone died\"", "\"Traffic was terrible\"", "\"I was on a call\"", "\"I could not find parking\""],
    ["story", "Which friend has the most embarrassing story about Priya?", "Jess, from the road trip", "Her college roommate", "Her cousin", "The maid of honor"],
    ["story", "What would Priya do with a spare weekend?", "A last-minute city escape", "Sleep until noon", "Binge a whole series", "Plan more of the wedding"],
    ["movie", "Which movie does Priya quote after two drinks?", "The 2000s rom-com", "A teen comedy", "A musical", "A superhero film"],
    ["story", "What is the first thing Priya does when she gets to a hotel room?", "Takes a photo of the view", "Tests the bed", "Orders room service", "Opens every drawer"],
    ["story", "What does Priya refuse to share?", "Her fries", "Her blanket", "Her playlist", "Her secret recipe"],
    ["story", "Who is more likely to cry at the ceremony?", "Priya, then the maid of honor", "Her fiance", "The bride's father", "The flower girl"],
    ["story", "What did Priya name her first car?", "Bessie", "Rusty", "The Tank", "Lucky"],
    ["story", "What is Priya's go-to coffee order?", "Oat milk latte, extra hot", "Black coffee", "Iced caramel", "A chai with extra spice"],
    ["story", "What advice would Priya give her younger self?", "\"Stop texting him back\"", "\"Save more money\"", "\"Travel earlier\"", "\"Eat more pizza\""],
    ["photo", "Who is Priya with in this old photo?", "Her best friend since age eight", "A cousin in a costume", "A co-worker at a conference", "A stranger at a festival"],
    ["story", "What is Priya most excited about on the honeymoon?", "Doing absolutely nothing", "The food", "The adventures", "Her fiance in a swimsuit"],
  ]),
  hostScript: [
    { moment: "Opening", line: "Ladies, gentlemen, and anyone who has ever been dragged to a karaoke bar, welcome. Tonight we find out who really knows Priya. Scan the code and prepare to be exposed." },
    { moment: "Before question 1", line: "Easy start. Where did Priya's crew first meet? If you got this wrong, you may not belong in the group chat." },
    { moment: "After a funny reveal", line: "He brought his mother! Priya, I am told you stayed for dessert. That is dedication." },
    { moment: "Midway", line: "Midway through, and the bridesmaids lead. The cousins are strategizing, which is never a good sign." },
    { moment: "Closing", line: "We have a winner! Priya, you are about to marry someone brave. Here is to the last night of questions and the first night of forever. Cheers!" },
  ],
  typeTable: [
    { type: "Story question", example: "What was Priya's worst date ever?", why: "Friends already have the best version, and the bride gets to react in real time." },
    { type: "Photo question", example: "Where was Priya in this photo with the plastic crown?", why: "A throwback photo works great with a group of friends who have known her for years." },
    { type: "Movie question", example: "Which rom-com does Priya quote after two drinks?", why: "A shared favorite film is a fun and friendly guess." },
    { type: "Song question", example: "Which song does Priya request at karaoke?", why: "A song clip gets the whole group singing, which is the point of the night." },
  ],
  timing: [
    "Play it early in the night, before the group splits up, or at the dinner table. Everyone should be seated with a phone.",
    "Keep the game at about 10 to 15 minutes so there is time for other activities.",
    "Ask the maid of honor to send two or three stories ahead of time. They make the best questions.",
    "If you are playing a hen party at a pub or a rented house, bring a laptop and a TV or a projector, and check the Wi-Fi.",
  ],
  related: [
    { href: "/blog/bachelorette-party-games/", label: "Bachelorette party games" },
    { href: "/blog/hen-party-games/", label: "Hen party games" },
    { href: "/blog/bridal-shower-games/", label: "Bridal shower games" },
  ],
  faq: [
    { q: "What are good trivia questions for a bachelorette party?", a: "Ask about the bride's stories: her first date, her college nickname, her worst habit and her most embarrassing moment. Playful questions that friends can answer from memory work best." },
    { q: "Is this the same as a hen party game?", a: "Yes. Hen party is the UK and Ireland name for the same night, and the same personal trivia works for both." },
    { q: "Can guests who are far away join a bachelorette game?", a: "Yes. Share the big screen on a video call, and guests at home answer from their phone with the same code." },
    { q: "How long does the game take?", a: "About 10 to 15 minutes, with 8 to 12 questions, which leaves plenty of time for the rest of the night." },
  ],
};

const bridalShower: ExampleEvent = {
  slug: "bridal-shower",
  name: "bridal shower",
  label: "Bridal shower",
  createEvent: "wedding",
  useCase: "/bridal-shower-game/",
  useCaseLabel: "Bridal shower game",
  seoTitle: "Bridal Shower Trivia Questions About the Bride: 16 Examples",
  description: "16 example bridal shower trivia questions about the bride and her partner, a sample host script, timing tips and a printable sheet.",
  h1: "Bridal Shower Trivia Questions About the Bride: 16 Examples",
  answer: "A bridal shower trivia game asks guests questions about the bride and her partner, such as how they met, her childhood dreams and what she is like when she is nervous. These 16 example questions show a gentle tone suited to all ages, with a host script and timing tips.",
  scenario: "Hannah, a fictional bride-to-be who loves gardening, is always early and met her fiance at a farmers market.",
  hostName: "Hannah",
  questions: build([
    ["story", "Where did Hannah meet her fiance?", "A farmers market", "A friend's wedding", "A hiking trail", "A bookstore"],
    ["story", "What was Hannah's first impression of him?", "He was holding too many tomatoes", "He seemed shy", "She was sure he was lost", "She thought he was taller"],
    ["photo", "How old was Hannah in this photo, wearing a flower crown?", "Seven", "Four", "Twelve", "Sixteen"],
    ["story", "What did Hannah want to be when she grew up?", "A veterinarian", "A pilot", "A baker", "A teacher"],
    ["story", "What is the first thing Hannah does every morning?", "Waters her plants", "Checks her phone", "Makes tea", "Goes for a walk"],
    ["story", "What is Hannah's go-to comfort food?", "Her grandmother's soup", "Mac and cheese", "A big bowl of pasta", "A grilled cheese"],
    ["song", "Which song reminds Hannah of her mother?", "A lullaby she sang in the car", "A jazz standard", "A 70s pop hit", "The wedding march"],
    ["story", "What does Hannah always carry in her bag?", "A packet of seeds", "A tiny notebook", "A spare phone charger", "Lip balm"],
    ["story", "Which flower will be in her bouquet?", "Peonies", "Roses", "Tulips", "Sunflowers"],
    ["movie", "Which movie makes Hannah cry every time?", "The animated one about the dog", "A period drama", "A war film", "A Christmas classic"],
    ["story", "What nickname does her fiance use for her?", "Sprout", "Honey", "Bug", "Captain"],
    ["story", "What is the most important thing to Hannah on the wedding day?", "Having everyone she loves in one place", "The dress", "The food", "The music"],
    ["story", "What is Hannah's biggest worry before the wedding?", "That she will cry during the vows", "The weather", "The seating chart", "Forgetting her shoes"],
    ["story", "What gift did Hannah never expect from her future mother-in-law?", "A family recipe box", "A set of towels", "A framed photo", "A pair of earrings"],
    ["photo", "Who is Hannah with in this photo at her college graduation?", "Her best friend and her grandmother", "Her cousins", "Her roommates", "Her teachers"],
    ["story", "What advice would Hannah give to someone about to marry?", "\"Never stop being silly\"", "\"Go to bed on time\"", "\"Cook together\"", "\"Say thank you often\""],
  ]),
  hostScript: [
    { moment: "Opening", line: "Welcome, everyone, to Hannah's bridal shower! Today we are testing how well her favorite people know her. Grandmothers, you have a head start. Scan the code and let's play." },
    { moment: "Before question 1", line: "First question. Where did Hannah meet her fiance? Whisper the answer to your neighbor if you must, but tap it in yourself." },
    { moment: "After a funny reveal", line: "He was holding too many tomatoes! I think that is the most romantic sentence I have ever read." },
    { moment: "Midway", line: "Halfway through, and it is a close race. Table three, you are in front, and that makes me slightly nervous." },
    { moment: "Closing", line: "Our winner takes the title of Hannah's favorite guest, until the next game. Hannah, may your marriage be as full of laughter as this room. Now, who is ready for cake?" },
  ],
  typeTable: [
    { type: "Story question", example: "Where did Hannah meet her fiance?", why: "Everyone knows part of the story, and the bride gets to tell the rest." },
    { type: "Photo question", example: "How old was Hannah in this photo?", why: "Photos work for all ages, from her grandmother to her college friends." },
    { type: "Movie question", example: "Which movie makes Hannah cry?", why: "A favorite film is a gentle and friendly guess for mixed groups." },
    { type: "Song question", example: "Which song reminds her of her mother?", why: "A familiar tune can turn a quiz into a heartfelt moment." },
  ],
  timing: [
    "Play it after the meal and before the gifts. Guests are seated and settled, and the bride is the center of attention.",
    "Keep it gentle and short, at about 10 to 15 minutes. Showers often have a full agenda.",
    "Include a few questions that both families can answer, so no one feels left out.",
    "For a shower with guests far away, share the big screen on a video call and let them join from their phones.",
  ],
  related: [
    { href: "/blog/bridal-shower-games/", label: "Bridal shower games" },
    { href: "/blog/bridal-shower-trivia-questions/", label: "Bridal shower trivia questions" },
    { href: "/blog/couples-shower-games/", label: "Couples shower games" },
  ],
  faq: [
    { q: "What are good bridal shower trivia questions?", a: "Ask about the bride's childhood, her partner, how they met and the small habits only her people know. Gentle, warm questions work for guests of every age." },
    { q: "Do guests need to know the bride well?", a: "No. Guests of all ages can play, and the host on the screen explains the story behind each answer so everyone learns something." },
    { q: "How long does a bridal shower trivia game take?", a: "About 10 to 15 minutes with 8 to 12 questions, which suits a shower's schedule." },
    { q: "Can I play it for a couples shower?", a: "Yes. Add questions about both partners and the game works the same way." },
  ],
};

const barBat: ExampleEvent = {
  slug: "bar-bat-mitzvah",
  name: "bar or bat mitzvah",
  label: "Bar or bat mitzvah",
  createEvent: "bar-bat",
  useCase: "/bar-bat-mitzvah-game/",
  useCaseLabel: "Bar and bat mitzvah game",
  seoTitle: "Bar and Bat Mitzvah Trivia Questions: 16 Examples",
  description: "16 example bar and bat mitzvah trivia questions about the guest of honor for guests of every age, with a host script, timing tips and a printable sheet.",
  h1: "Bar and Bat Mitzvah Trivia Questions About the Guest of Honor: 16 Examples",
  answer: "A bar or bat mitzvah trivia game asks guests of every age questions about the young guest of honor, such as their hobbies, their favorite jokes and the stories their family loves to tell. These 16 example questions show a tone that works for kids, parents and grandparents, with a host script and timing tips.",
  scenario: "Noah, a fictional guest of honor turning 13, who loves skateboarding, bad puns and his grandfather's cooking.",
  hostName: "Noah",
  questions: build([
    ["story", "What did Noah want to be when he was five?", "A garbage truck driver", "An astronaut", "A firefighter", "A magician"],
    ["story", "What is Noah's favorite sport to play?", "Skateboarding", "Basketball", "Soccer", "Tennis"],
    ["photo", "How old was Noah in this photo, wearing his grandfather's hat?", "Three", "Six", "Nine", "Eleven"],
    ["story", "Which food does Noah refuse to eat?", "Mushrooms", "Broccoli", "Onions", "Tomatoes"],
    ["story", "What is Noah's most used phrase?", "\"That is so random\"", "\"No way\"", "\"Wait, what?\"", "\"For real?\""],
    ["song", "Which song is Noah playing on repeat this month?", "A hip hop hit", "A pop ballad", "A rock classic", "A video game theme"],
    ["story", "What does Noah do the second he gets home from school?", "Raids the kitchen", "Plays video games", "Rides his skateboard", "Texts his friends"],
    ["story", "What is Noah's best joke?", "The one about the pizza", "The one about the cow", "A knock-knock joke", "Any pun, really"],
    ["movie", "Which movie does Noah know by heart?", "The animated adventure", "A superhero blockbuster", "A space opera", "A comedy about a school"],
    ["story", "What is Noah's grandfather famous for in the family?", "His soup", "His jokes", "His garden", "His stories"],
    ["story", "What did Noah say when asked for his birthday wish?", "\"A new skateboard\"", "\"A pizza oven\"", "\"A trip to the mountains\"", "\"No homework\""],
    ["story", "Who in the family is Noah most like?", "His aunt, for her jokes", "His father, for his patience", "His mother, for her energy", "His cousin, for his appetite"],
    ["photo", "Where is Noah in this photo at the end of the summer?", "At camp, covered in mud", "On a family trip", "At a friend's birthday", "At his first competition"],
    ["story", "What are Noah's favorite words to say on a long car ride?", "\"Are we there yet?\"", "\"I am hungry\"", "\"Can we stop?\"", "\"Turn it up\""],
    ["story", "What did Noah practice the most for today?", "The speech, with his dog as audience", "The song", "The dance", "The handshake"],
    ["story", "What will Noah say he learned from this year?", "\"Do not leave things to the last minute\"", "\"Practice makes better\"", "\"Be kind\"", "\"Listen first\""],
  ]),
  hostScript: [
    { moment: "Opening", line: "Welcome, everyone, to Noah's big day! Grandparents, cousins, friends from school, scan the code and see who knows him best. No cheating, and no parents whispering answers." },
    { moment: "Before question 1", line: "First question. What did Noah want to be when he was five? Hint: it makes a very loud noise in the morning." },
    { moment: "After a funny reveal", line: "A garbage truck driver! Noah, I hope you are still open to a career change." },
    { moment: "Midway", line: "We are halfway, and the cousins are in the lead. Grandparents, you have a lot of ground to make up, but your stories are the best." },
    { moment: "Closing", line: "And that is the game! Noah, congratulations on this milestone. May your jokes get better, and your skateboard stay in one piece. Now, let's eat." },
  ],
  typeTable: [
    { type: "Story question", example: "What did Noah want to be at five?", why: "Family stories let all ages join in, from grandparents to classmates." },
    { type: "Photo question", example: "How old was Noah in this photo?", why: "A childhood photo is a gentle way to include relatives who have known him the longest." },
    { type: "Movie question", example: "Which movie does Noah know by heart?", why: "A favorite film is a shared language between the kids and their parents." },
    { type: "Song question", example: "Which song is on repeat this month?", why: "Music bridges generations, and a reveal that surprises the grandparents is a favorite moment." },
  ],
  timing: [
    "Play it during or right after the meal, when the guests are seated and the energy is high.",
    "Keep it to about 10 to 15 minutes so younger guests stay focused.",
    "Include questions for every generation. A grandparent and a classmate should both have a chance to answer.",
    "Test the screen, the sound and the Wi-Fi with the venue ahead of time, especially in a large hall.",
  ],
  related: [
    { href: "/blog/family-trivia-questions/", label: "Family trivia questions" },
    { href: "/blog/icebreaker-questions/", label: "Icebreaker questions" },
    { href: "/blog/sweet-16-party-ideas/", label: "Sweet 16 party ideas" },
  ],
  faq: [
    { q: "What are good trivia questions for a bar or bat mitzvah party?", a: "Ask about the young guest of honor's hobbies, jokes, favorite foods and family stories. Questions that kids, parents and grandparents can all answer work best." },
    { q: "Is it suitable for guests of all ages?", a: "Yes. Guests answer on their phones, and the host on the screen explains each story, so younger and older guests can play together." },
    { q: "How long is the game?", a: "About 10 to 15 minutes with 8 to 12 questions. It fits between courses or before the dancing." },
    { q: "Are these the actual questions?", a: "No. They are fictional example scenarios (not a real event). Your game uses your own stories and photos." },
  ],
};

const anniversary: ExampleEvent = {
  slug: "anniversary",
  name: "anniversary party",
  label: "Anniversary",
  createEvent: "anniversary",
  useCase: "/anniversary-game/",
  useCaseLabel: "Anniversary game",
  seoTitle: "Anniversary Party Trivia Questions: 16 Examples",
  description: "16 example anniversary party trivia questions about the couple's story, a sample host script, timing tips and a printable sheet.",
  h1: "Anniversary Party Trivia Questions About the Couple: 16 Examples",
  answer: "An anniversary party trivia game asks family and friends questions about the couple's life together, such as how they met, their first home and the rules of their marriage. These 16 example questions show a warm tone for any milestone, with a host script and timing tips.",
  scenario: "Walt and Ruth, a fictional couple celebrating 40 years of marriage, with three kids, a lot of road trips and a famous argument about the thermostat.",
  hostName: "Walt and Ruth",
  questions: build([
    ["story", "Where did Walt and Ruth go on their very first date?", "A drive-in movie", "A diner", "A dance hall", "A bowling alley"],
    ["story", "What did Walt wear to the wedding?", "A borrowed suit that was too short", "A tuxedo", "His father's jacket", "A bow tie and sneakers"],
    ["photo", "Where was this photo, with Ruth holding a fish, taken?", "A fishing trip in the mountains", "A family picnic", "A cruise ship", "A lake cabin"],
    ["story", "What was the first thing they bought for their home?", "A used couch", "A kitchen table", "A television", "A set of plates"],
    ["story", "Who is the better cook?", "Ruth, though Walt will not admit it", "Walt, by his own account", "Their daughter", "The pizza place down the street"],
    ["song", "Which song did they dance to at their wedding?", "A slow jazz standard", "A country ballad", "A 70s love song", "A big band number"],
    ["story", "What is the rule of their marriage?", "Never go to bed angry", "Always say thank you", "Separate bank accounts", "No phones at dinner"],
    ["story", "What does Walt say when Ruth asks where her keys are?", "\"Where you left them\"", "\"Did you check your bag?\"", "\"I did not touch them\"", "\"Let me look\""],
    ["movie", "Which movie do they watch every anniversary?", "The black-and-white classic", "A western", "A musical", "A romantic comedy"],
    ["story", "What is the argument they have had for 40 years?", "The thermostat", "The radio station", "The best way to load the car", "The route to the lake"],
    ["story", "Which child took after Walt?", "The youngest, in humor", "The eldest, in stubbornness", "The middle one, in appetite", "All three, in snoring"],
    ["story", "What is their favorite trip together?", "A road trip along the coast", "A week in the mountains", "A visit to Europe", "A cabin by the lake"],
    ["story", "What is Ruth's favorite thing about Walt?", "His laugh", "His patience", "His cooking", "His terrible dancing"],
    ["story", "What is Walt's favorite thing about Ruth?", "Her stories", "Her cooking", "Her kindness", "Her memory for birthdays"],
    ["photo", "Which one is the daughter in this family photo from 1992?", "The one with the pigtails", "The tallest one", "The one in the cape", "The one holding the dog"],
    ["story", "What do they plan to do for the next 40 years?", "Travel to every state", "Learn to dance", "Open a bed and breakfast", "Sit on the porch"],
  ]),
  hostScript: [
    { moment: "Opening", line: "Welcome, everyone, to the celebration of 40 years of Walt and Ruth! Tonight we will find out who has been paying attention. Scan the code and let's see how well you know the happy couple." },
    { moment: "Before question 1", line: "First question. Where did Walt and Ruth go on their very first date? Ruth, you are not allowed to answer this one." },
    { moment: "After a funny reveal", line: "A drive-in movie! I am told Walt missed the entire film. We will not ask why." },
    { moment: "Midway", line: "Halfway through, and the kids are in the lead. Grandchildren, do not let them win, they have had 40 years of practice." },
    { moment: "Closing", line: "That is the game. Walt and Ruth, may the next 40 years be full of thermostat arguments you both secretly enjoy. To the happy couple. Cheers!" },
  ],
  typeTable: [
    { type: "Story question", example: "What did Walt wear to the wedding?", why: "Long marriages have long stories, and family members can add their own versions." },
    { type: "Photo question", example: "Where was Ruth holding a fish?", why: "A vintage photo gets a reaction from kids and grandchildren alike." },
    { type: "Movie question", example: "Which movie do they watch every anniversary?", why: "A shared tradition is easy for friends and family to guess." },
    { type: "Song question", example: "Which song did they dance to at the wedding?", why: "A familiar tune can give the couple a moment to share a smile." },
  ],
  timing: [
    "Play it after dinner and before the toasts. A game gives the room something shared to laugh about before the speeches.",
    "Keep the pace gentle and the length to about 10 to 15 minutes. Older guests will appreciate it.",
    "Ask the couple's children or friends to send stories ahead of time. They know the details no one else does.",
    "Make sure the screen is large and the text is readable from the back of the room.",
  ],
  related: [
    { href: "/blog/50th-anniversary-party-ideas/", label: "50th anniversary party ideas" },
    { href: "/blog/newlywed-game-questions/", label: "Newlywed game questions" },
    { href: "/blog/mr-and-mrs-quiz-questions/", label: "Mr and Mrs quiz questions" },
  ],
  faq: [
    { q: "What are good trivia questions for an anniversary party?", a: "Ask about how the couple met, their first home, their wedding day and the habits their family knows best. Warm questions with a good story behind them work best." },
    { q: "Does it work for a milestone like a 25th or 50th anniversary?", a: "Yes. The game is built from your own stories, so it fits any anniversary, from a first year to a golden milestone." },
    { q: "How long should the game be?", a: "About 10 to 15 minutes, with 8 to 12 questions. That keeps the pace gentle and leaves time for toasts." },
    { q: "Do older guests need a smartphone?", a: "Guests answer from their phone's browser with no app. Guests who prefer not to use one can team up with someone at their table." },
  ],
};

const reunion: ExampleEvent = {
  slug: "family-reunion",
  name: "family reunion",
  label: "Family reunion",
  createEvent: "family",
  useCase: "/family-reunion-game/",
  useCaseLabel: "Family reunion game",
  seoTitle: "Family Reunion Trivia Questions: 18 Examples",
  description: "18 example family reunion trivia questions about the family's stories, a sample host script, timing tips and a printable sheet. Played on one screen.",
  h1: "Family Reunion Trivia Questions About Your Family: 18 Examples",
  answer: "A family reunion trivia game asks relatives questions about the family's own stories, such as who held the record for the biggest fish, whose recipe is secret and what happened at the last reunion. These 18 example questions show how to include every generation, with a host script and timing tips.",
  scenario: "The Alvarez family, a fictional group of four generations with a famous potato salad, a lake house and a decades-old rivalry over a card game.",
  hostName: "the Alvarez family",
  questions: build([
    ["story", "Who started the Alvarez family reunion?", "Great-grandma Rosa", "Uncle Mateo", "Grandpa Luis", "Aunt Elena"],
    ["story", "Whose potato salad is the family secret?", "Aunt Elena's", "Grandma Marta's", "Cousin Lucia's", "Nobody's, it comes from a tub"],
    ["photo", "Who is the toddler in this photo, standing in the lake?", "Uncle Mateo", "Aunt Elena", "Cousin Diego", "Grandpa Luis"],
    ["story", "What happened at the reunion of 2009?", "The power went out for six hours", "The boat sank", "A thunderstorm hit the picnic", "A cousin got engaged"],
    ["story", "Who holds the record for the biggest fish?", "Grandpa Luis, though nobody saw it", "Uncle Mateo", "Cousin Diego", "The dog"],
    ["song", "Which song does the whole family sing off-key?", "The birthday song, twice", "A folk song from the old country", "A pop hit from the 80s", "A hymn"],
    ["story", "Who always falls asleep first at the campfire?", "Grandpa Luis", "Uncle Mateo", "The youngest cousins", "Aunt Elena, mid-story"],
    ["story", "Who loses the card game every single year?", "Cousin Diego", "Aunt Elena", "Uncle Mateo", "Great-grandma Rosa, on purpose"],
    ["movie", "Which movie does the family quote at every reunion?", "The old comedy about the road trip", "A cartoon musical", "A classic western", "A holiday film"],
    ["story", "Where is the family from originally?", "A small town by the sea", "A big city", "A farming village", "A mountain valley"],
    ["story", "Who always arrives first?", "Aunt Elena, with three coolers", "Grandma Marta", "Uncle Mateo", "The cousins from out of town"],
    ["story", "What is the family's secret to a good barbecue?", "A patient grill master", "A special sauce", "A big pile of corn", "Lots of friends"],
    ["story", "Which cousin has traveled the farthest to be here?", "Lucia, from another continent", "Diego, from another state", "Maria, from the next town", "Pablo, from the coast"],
    ["photo", "Which reunion is this photo from, with everyone in matching shirts?", "The big one in 1998", "The year of the flood", "The year of the wedding", "Last summer"],
    ["story", "Who has the loudest laugh in the family?", "Uncle Mateo", "Aunt Elena", "Cousin Diego", "Grandma Marta"],
    ["story", "What recipe has been in the family the longest?", "Great-grandma Rosa's bread", "The potato salad", "The sauce", "The apple pie"],
    ["story", "Which tradition does everyone insist on?", "The group photo at sunset", "The card game", "The campfire songs", "The midnight snack"],
    ["story", "What will the family say next year?", "\"We should do this more often\"", "\"Who is bringing the potato salad?\"", "\"Can we move it to summer?\"", "\"Same time next year\""],
  ]),
  hostScript: [
    { moment: "Opening", line: "Welcome, Alvarez family, all four generations! Tonight we find out who has really been paying attention at these reunions. Scan the code, and grandparents, please do not hand your phone to a grandchild." },
    { moment: "Before question 1", line: "First question. Who started the reunion? The right answer is not the person who brought the loudest cooler." },
    { moment: "After a funny reveal", line: "Great-grandma Rosa! Thanks to her, you all have a reason to argue about potato salad every year." },
    { moment: "Midway", line: "Halfway through, and the cousins lead. Aunts and uncles, remember, the right answer is the one you pretend to forget." },
    { moment: "Closing", line: "That's the game! The winning table gets to choose where the next reunion happens. Thank you, family, and see you next year. Who is bringing the potato salad?" },
  ],
  typeTable: [
    { type: "Story question", example: "What happened at the reunion of 2009?", why: "Every family has a story everyone tells differently, which gets people talking." },
    { type: "Photo question", example: "Who is the toddler in the lake?", why: "Old photos let the youngest and oldest guests feel part of the same story." },
    { type: "Movie question", example: "Which movie does the family quote?", why: "A family favorite is a shared language across generations." },
    { type: "Song question", example: "Which song does everyone sing off-key?", why: "A familiar song turns the game into a sing-along." },
  ],
  timing: [
    "Play it after the main meal, when the whole family is seated together.",
    "Keep it to about 10 to 15 minutes. With a big family, a short game keeps the energy high.",
    "Seat generations together at the same tables so young and old can team up.",
    "Collect stories from several branches of the family ahead of time. The mix keeps each relative in the game.",
  ],
  related: [
    { href: "/blog/family-reunion-games/", label: "Family reunion games" },
    { href: "/blog/family-trivia-questions/", label: "Family trivia questions" },
    { href: "/blog/thanksgiving-family-games/", label: "Thanksgiving family games" },
  ],
  faq: [
    { q: "What are good trivia questions for a family reunion?", a: "Ask about shared family stories, old photos, recipes, traditions and the funny things that happened at past reunions. Questions that every generation can answer work best." },
    { q: "Can a big family play together?", a: "Yes. Guests answer from their own phones on one shared leaderboard, so a large group can play at once, in the room or on a video call." },
    { q: "How do I collect stories from the family?", a: "Ask a few relatives from each branch to send a story or a photo. You add them in the game creator, and the host tells the story behind each answer." },
    { q: "How long does the game take?", a: "About 10 to 15 minutes with 8 to 12 questions, so everyone stays in the game." },
  ],
};

export const EXAMPLE_EVENTS: ExampleEvent[] = [wedding, birthday, retirement, bachelorette, bridalShower, barBat, anniversary, reunion];

/** The bar and bat mitzvah blog article is hidden by Tanya's decision (2026-11-24). Its example page is built but flagged in the PR. */
export const EXAMPLE_COUNT = EXAMPLE_EVENTS.length;
