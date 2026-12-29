/**
 * The game creator at /create. The draft lives in this browser (localStorage) until the order is sent.
 * Steps: 0 start, 1 event, 2 who, 3 stories, 4 host, 5 order card (package + email),
 * 6 "checkout not connected" (only on a deploy without Paddle keys).
 * Sending the order: POST /api/order (brief + photos, stored in Netlify Blobs), then the Paddle checkout opens
 * with the order id in its custom data, and Paddle returns the customer to /create/thanks/.
 */
import { uploadMedia } from "./upload-media";
import { bindHoldAction } from "../lib/hold-action";
import { track, trackPurchase, type TrackEvent } from "../lib/analytics";
import { CHECKOUT_CLOSED, OFFER_TAKEN, activeOffer, endedOffer, saveOffer, untilText } from "../lib/exit-offer";
import { EXIT_COPY } from "../content/exit-offer";
import { EXIT_OFFER, offerPrice, offerSaving } from "../../shared/exit-offer.mjs";
import { orderSource } from "../lib/attribution";
import { fill, MATERIAL, gameTitle, personalizePrompt, preserveRetiredAnswers } from "../content/create";
import type { EventTile, Shape, ShapeConfig, Host, CREATE } from "../content/create";

interface Pkg {
  id: string;
  name: string;
  price: string;
  specs: string;
}
interface Data {
  events: EventTile[];
  shapes: Record<Shape, ShapeConfig>;
  hosts: Host[];
  material: typeof MATERIAL;
  copy: typeof CREATE;
  packages: Pkg[];
  checkout: { env: "sandbox" | "production"; token: string; prices: Record<string, string> };
  /** The preview before payment is on for this deploy (src/config/checkout.ts). */
  preview: boolean;
  /** The exit offer is on for this deploy (src/config/checkout.ts). */
  offer: boolean;
}
/** One question of the preview before payment, as netlify/functions/game-preview.mjs returns it. */
interface PreviewQuestion {
  question: string;
  answers: string[];
  correct: number;
  /** A quote from the visitor's own story, or "" when there is none to show. */
  source: string;
}
/** The part of Paddle.js's checkout.completed event data used for the GA4 purchase event. */
interface PaddleCheckoutData {
  transaction_id?: string;
  currency_code?: string;
  totals?: { total?: number | string };
}
declare global {
  interface Window {
    Paddle?: any;
  }
}
interface State {
  v: 1;
  questionCount: number;
  customPhoto: string;
  customVoice: string;
  step: number;
  /** Screen inside a step: the story question in step 3, date or host in step 4. */
  sub: number;
  eventId: string;
  name: string;
  extra: string;
  title: string;
  titleEdited: boolean;
  answers: Record<string, string>;
  modes: Record<string, "free" | "choice">;
  choices: Record<string, { q: string; answers: string[]; correct: number }>;
  /** Prompt id → file name of the photo attached to that question. */
  photos: Record<string, string>;
  photoDetails: Record<string, string>;
  details: { date: string; guests: string };
  host: string;
  pkg: string;
  email: string;
  consent: boolean;
  orderId: string;
  /** Random secret sent with the order: only this browser can send the same order again. Never shown. */
  token: string;
  /** The preview questions and a fingerprint of the stories they were written from. */
  preview: { key: string; questions: PreviewQuestion[] } | null;
}

const KEY = "tadam-create-v1";
/** An unfinished game from an earlier visit, set aside when a Create link starts a new one. */
const SAVED_KEY = "tadam-create-saved-v1";
const MAX_STEP = 6;
const ORDER_KEY = "tadam-order";
const root = document.querySelector<HTMLElement>("[data-intake]");
const dataEl = document.getElementById("intake-data");

if (root && dataEl) init(root, JSON.parse(dataEl.textContent || "{}") as Data);

function init(root: HTMLElement, data: Data) {
  const c = data.copy;
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const $$ = <T extends HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

  const blank = (): State => ({
    v: 1,
    questionCount: 8, customPhoto: "", customVoice: "",
    step: 1,
    sub: 0,
    eventId: "",
    name: "",
    extra: "",
    title: "",
    titleEdited: false,
    answers: {},
    modes: {},
    choices: {},
    photos: {},
    photoDetails: {},
    details: { date: "", guests: "" },
    host: "ido",
    pkg: "basic",
    email: "",
    consent: false,
    orderId: "",
    token: "",
    preview: null,
  });

  // /create/?new starts from a clean slate (the saved draft and the last order number are dropped)
  if (new URLSearchParams(location.search).has("new")) {
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem(ORDER_KEY);
      localStorage.removeItem(SAVED_KEY);
    } catch {
      /* ignore */
    }
    history.replaceState(null, "", location.pathname);
  }
  // Every Create link starts a clean game at step 1. Only a refresh, the back button or an address with a step
  // in it (#s3-0) reopens the draft. Real work is set aside first, and step 1 offers to continue it.
  const visit = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  let setAside = false;
  if (visit?.type === "navigate" && !/^#s\d/.test(location.hash)) {
    try {
      const old = load();
      if (old.step < MAX_STEP && hasWork(old)) {
        localStorage.setItem(SAVED_KEY, JSON.stringify(old));
        setAside = true;
      }
      localStorage.removeItem(KEY);
    } catch {
      /* blocked storage: there is no draft to reopen */
    }
  }
  let state = load();
  // a first name typed in a blog article's game card (src/scripts/blog.ts) opens the wizard already filled in
  try {
    const typed = sessionStorage.getItem("tadam-name");
    if (typed && !state.name) {
      state.name = typed.slice(0, 40);
      localStorage.setItem(KEY, JSON.stringify(state));
    }
    sessionStorage.removeItem("tadam-name"); // used once: a later new game starts empty
  } catch {
    /* blocked storage: the name field starts empty */
  }
  // /create?event=<id> (from a blog article's button) picks that event, unless the visitor already has a draft with one
  const linkedEvent = new URLSearchParams(location.search).get("event");
  if (linkedEvent) {
    if (!state.eventId && data.events.some((e) => e.id === linkedEvent)) state.eventId = linkedEvent;
    history.replaceState(null, "", location.pathname + location.hash);
  }
  // The image files live in memory only (a reload loses them and the card asks to pick the photo again).
  // They are sent once, with the order.
  const photoFiles = new Map<string, { file: File; url: string }>();
  const tracked = new Set<string>();

  /** Stories or uploads, not just a name or an event that takes a second to enter again. */
  function hasWork(s: State) {
    return Object.values(s.answers).some((a) => a.trim()) || Object.keys(s.photos).length > 0 || !!s.customPhoto || !!s.customVoice;
  }
  function savedDraft(): State | null {
    try {
      return JSON.parse(localStorage.getItem(SAVED_KEY) || "null");
    } catch {
      return null;
    }
  }
  function load(): State {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw) as State;
        if (s && s.v === 1) {
          const st = { ...blank(), ...s };
          if (!s.questionCount) {
            for (const [id, choice] of Object.entries(st.choices || {})) {
              if (st.modes[id] === "choice") st.answers[id] = [choice.q, ...choice.answers.map((answer, index) => `${index === choice.correct ? "Correct: " : ""}${answer}`)].filter(Boolean).join("\n");
            }
            st.modes = {};
          }
          st.answers = preserveRetiredAnswers(st.answers);
          st.questionCount = Math.max(8, Math.min(12, Math.round(st.questionCount) || 8));
          if (st.host === "auto") st.host = "ido";
          if (Array.isArray(st.photos)) st.photos = {}; // drafts from the older photo screens
          return st;
        }
      }
    } catch {
      /* private mode or blocked storage: the prototype still works, it just does not resume */
    }
    return blank();
  }
  let saveTimer = 0;
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
    const el = $("[data-save]");
    if (el && state.step > 0) {
      el.textContent = c.save;
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => (el.textContent = ""), 2500);
    }
  }

  const event = () => data.events.find((e) => e.id === state.eventId);
  /** The event's wording and questions, plus the closing "anything else?" question that every event gets. */
  const shape = (): ShapeConfig => {
    const sc = { ...data.shapes[event()?.shape ?? "person"], ...(event()?.override || {}) };
    return { ...sc, prompts: [...sc.prompts.map(p => personalizePrompt(p, state.eventId, state.extra)), c.more.extra] };
  };
  const subjectName = () => state.name.trim() || c.ui.someone;
  const target = () => state.questionCount;

  // ---------- material meter ----------
  const modeOf = (id: string) => state.modes[id] || "free";
  const choiceDone = (id: string) => {
    const ch = state.choices[id];
    return !!ch && (id !== c.more.extra.id || !!ch.q.trim()) && ch.answers.length === 4 && ch.answers.every((a) => a.trim()) && ch.correct >= 0;
  };
  /** Text that says nothing: it must not count towards the game. */
  const NOTHING = /^(i )?(do ?n['’]?t know|idk|not sure|skip|none|nothing|no idea|n\/a)\W*$/i;
  /** The answer as written, without idea starters that were tapped and left empty. */
  const cleaned = (id: string) => {
    const starters = (shape().prompts.find((p) => p.id === id)?.chips || []).map((chip) => `${chip}:`);
    return (state.answers[id] || "").split("\n").filter((line) => !starters.includes(line.trim())).join("\n").trim();
  };
  /** Only the visitor's own words count towards the game, not the starter in front of them. */
  const written = (id: string) =>
    (shape().prompts.find((p) => p.id === id)?.chips || []).reduce((text, chip) => text.split(`${chip}:`).join(""), cleaned(id)).trim();
  /** A story is usable when it says something (free mode) or is a complete question with four answers (choice mode). */
  const isDone = (id: string) =>
    modeOf(id) === "choice" ? choiceDone(id) : written(id).length >= data.material.minChars && !NOTHING.test(written(id));
  /** Questions one answer can feed: by length, or by the number of separate facts in a list. */
  function points(id: string): number {
    if (!isDone(id)) return 0;
    if (modeOf(id) === "choice") return 1;
    const text = written(id);
    const facts = text.split(/[,;.!?\n]+/).filter((part) => part.trim().length >= 3).length;
    const m = data.material;
    return Math.min(m.maxPerPrompt, Math.max(1, Math.round(text.length / m.charsPerQuestion), Math.floor(facts / 2)));
  }
  /** Everything collected so far, in questions (stories and photos). */
  function material(): number {
    const m = data.material;
    const stories = shape().prompts.reduce((n, p) => n + points(p.id), 0);
    return Math.min(m.maxQuestions, stories + Object.keys(state.photos).length * m.perPhoto);
  }
  const questionsReady = () => Math.min(target(), material());
  const tooLittle = () => material() < data.material.minQuestions;

  const MEDIA = c.stories.pages.length;
  const pageOf = (p: { spicy?: boolean }) => (p.spicy ? 1 : 0);

  // ---------- navigation ----------
  /** Step 3 has three screens: the easy questions, the juicy ones, then photos. Every other step is one screen. */
  /** Step 4 has a second screen, the preview before payment, when it is on for this deploy. */
  const subCount = (step: number) => (step === 3 ? MEDIA + 1 : step === 4 && data.preview ? 2 : 1);
  const onPreview = () => state.step === 4 && state.sub === 1;
  /**
   * The funnel: one event per screen, sent the first time in a visit that the visitor moves on to it. A page load, a
   * refresh, going back and a restored draft do not count. The preview (4-1) has its own event, create_preview.
   */
  const REACHED: Record<string, TrackEvent> = {
    "2-0": "create_start",
    "3-0": "create_reach_questions",
    "3-1": "create_reach_juicy",
    "3-2": "create_reach_photos",
    "4-0": "create_reach_host",
    "5-0": "create_reach_payment",
  };
  const reached = new Set<TrackEvent>();
  function show(step: number, sub = 0, push = true) {
    activeRec?.stop();
    step = Math.max(1, Math.min(MAX_STEP, step));
    if (step >= 2 && !state.eventId) step = 1;
    if (step === 6 && !state.orderId) step = 5;
    sub = Math.max(0, Math.min(subCount(step) - 1, sub));
    const advanced = push && (step > state.step || (step === state.step && sub > state.sub));
    state.step = step;
    state.sub = sub;
    $$<HTMLElement>("[data-step]").forEach((s) => (s.hidden = Number(s.dataset.step) !== step));
    $<HTMLElement>("[data-resume]")!.hidden = step !== 1 || hasWork(state) || !savedDraft();
    renderBar(step);
    renderStep(step);
    renderProgress(step);
    const hash = `#s${step}-${sub}`;
    if (push) history.pushState({ step, sub }, "", hash);
    else history.replaceState({ step, sub }, "", hash);
    save();
    window.scrollTo({ top: 0 });
    $<HTMLElement>(`[data-step="${step}"] [tabindex="-1"]`)?.focus({ preventScroll: true });
    track("create_step", { step, sub, event: state.eventId });
    const screen = REACHED[`${step}-${sub}`];
    if (advanced && screen && !reached.has(screen)) {
      reached.add(screen);
      track(screen, { event: state.eventId });
    }
  }
  function forward() {
    if (state.sub < subCount(state.step) - 1) return show(state.step, state.sub + 1);
    show(state.step + 1);
  }
  /** The story screen with the first empty question, or the first one that can still take more details. */
  function showOpenQuestions() {
    const open = shape().prompts.find((p) => !isDone(p.id)) || shape().prompts.find((p) => points(p.id) < data.material.maxPerPrompt);
    show(3, open ? pageOf(open) : 0);
  }
  const backward = () => (state.sub > 0 ? show(state.step, state.sub - 1) : show(state.step - 1, subCount(state.step - 1) - 1));

  // The bottom bar is one element for every step, so "back" and the main button never move.
  const bar = $<HTMLElement>("[data-bar]")!;
  const barNext = $<HTMLButtonElement>("[data-bar-next]")!;
  const pkg = () => data.packages.find((p) => p.id === state.pkg) || data.packages[0];
  /** The exit offer this browser took and can still use (src/lib/exit-offer.ts); the server checks it again. */
  const offer = () => (data.offer ? activeOffer() : null);
  const listPrice = () => Number(pkg().price.replace(/[^0-9.]/g, "")) || 0;
  /** Below the minimum the pay buttons lead back to the questions instead of the checkout (submitOrder checks again). */
  const orderLabel = () => tooLittle() ? c.order.needCta : fill(c.order.cta, { price: offer() ? offerPrice(listPrice()) : pkg().price });
  /** Every price on the page outside the order card: the "From" line on the first screen and the two package cards. */
  function renderPrices() {
    const held = !!offer();
    const now = (p: Data["packages"][number]) => (held ? offerPrice(Number(p.price.replace(/[^0-9.]/g, "")) || 0) : p.price);
    $("[data-from-price]")!.textContent = now(data.packages[0]);
    $<HTMLElement>("[data-from-was]")!.hidden = !held;
    for (const p of data.packages) {
      $(`[data-pkg-price="${p.id}"]`)!.textContent = now(p);
      $<HTMLElement>(`[data-pkg-was="${p.id}"]`)!.hidden = !held;
    }
  }
  function renderBar(step: number) {
    bar.hidden = step === 0 || step === 6;
    root!.dataset.emptyEvent = String(step === 1 && !hasDraft());
    $<HTMLElement>("[data-create-close]")!.hidden = step !== 1;
    // on wide screens step 5 pays from the order summary, so the bar hides its button there (CSS reads this)
    bar.dataset.step = String(step);
    $<HTMLElement>("[data-bar-meter]")!.hidden = true;
    const back = $<HTMLButtonElement>("[data-bar-back]")!;
    back.textContent = step === 1 ? "Reset" : c.back;
    back.disabled = step === 1 && !hasDraft();
    barNext.dataset.next = String(step);
    barNext.setAttribute("aria-disabled", "false");
    barSkip.hidden = true;
    barNext.hidden = step === 1 && !state.eventId;
    barNext.textContent = step === 4 ? (data.preview && state.sub === 0 ? c.preview.hostCta : c.details.cta) : step === 5 ? orderLabel() : c.next;
  }
  $<HTMLElement>("[data-bar-back]")!.addEventListener("click", () => state.step === 1 ? resetDraft() : backward());
  const barSkip = $<HTMLButtonElement>("[data-bar-skip]")!;
  barSkip.addEventListener("click", forward);

  function renderProgress(step: number) {
    const nav = $("[data-progress]");
    if (!nav) return;
    nav.hidden = step === 0 || step === 6;
    // every screen counts the same, so the line moves on each "next"
    let done = 0;
    let total = 0;
    for (let i = 2; i <= 5; i++) {
      // the preview is a second look at the host step, not a step of its own
      const screens = i === 4 ? 1 : subCount(i);
      if (i < step) done += screens;
      total += screens;
    }
    const count = $<HTMLElement>("[data-step-count]")!;
    count.hidden = step < 2 || step > 5;
    count.textContent = `Step ${done + (step === 4 ? 0 : state.sub) + 1} of ${total}`;
    const pct = step === 1 ? 0 : Math.round(((done + (step === 4 ? 0 : state.sub) + 1) / total) * 100);
    nav.setAttribute("aria-valuenow", String(pct));
    $<HTMLElement>("[data-progress-bar]")!.style.width = `${pct}%`;
  }

  function renderStep(step: number) {
    if (step >= 2) applyShapeText();
    if (step === 1) renderEvents();
    if (step === 2) renderWho();
    if (step === 3) renderStories();
    if (step === 4) {
      const preview = onPreview();
      $$<HTMLElement>("[data-host-screen]").forEach((el) => (el.hidden = preview));
      $<HTMLElement>("[data-preview]")!.hidden = !preview;
      $<HTMLElement>('[data-step="4"]')!.toggleAttribute("data-pv-on", preview);
      if (preview) renderPreview();
      else renderHosts();
    }
    if (step === 5) renderOrder();
  }

  function applyShapeText() {
    const sc = shape() as unknown as Record<string, string>;
    $$<HTMLElement>("[data-t]").forEach((el) => {
      const key = el.dataset.t || "";
      el.textContent = fill(sc[key] || "", { name: subjectName() });
    });
  }

  // ---------- 1: events ----------
  function renderEvents() {
    if (state.step === 1) $<HTMLButtonElement>("[data-bar-back]")!.disabled = !hasDraft();
    $$<HTMLButtonElement>("[data-event]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.event === state.eventId)));
  }

  // ---------- 2: who ----------
  const nameIn = $<HTMLInputElement>("#f-name")!;
  const extraIn = $<HTMLInputElement>("#f-extra")!;
  function renderWho() {
    nameIn.placeholder = shape().namePlaceholder;
    extraIn.placeholder = shape().extraPlaceholder;
    nameIn.value = state.name;
    extraIn.value = state.extra;
    syncTitle();
  }
  /** The default title is only a placeholder (grey, behind the field). The field holds text only if the creator typed one. */
  function defaultTitle() {
    return gameTitle(state.eventId, state.name, state.extra);
  }
  function syncTitle() {
    if (!state.titleEdited) state.title = defaultTitle();
    $("[data-title-preview]")!.textContent = state.title;
  }
  // The game title is edited in place: "change the name" (or a click on the title) selects the text on the screen itself.
  const titleView = $<HTMLElement>("[data-title-preview]")!;
  function editTitle() {
    if (titleView.isContentEditable) return;
    titleView.contentEditable = "plaintext-only";
    if (!titleView.isContentEditable) titleView.contentEditable = "true"; // older browsers
    titleView.focus();
    const range = document.createRange();
    range.selectNodeContents(titleView);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }
  $<HTMLButtonElement>("[data-title-edit]")!.addEventListener("click", editTitle);
  titleView.addEventListener("click", editTitle);
  titleView.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === "Escape") {
      e.preventDefault();
      titleView.blur();
    }
  });
  titleView.addEventListener("input", () => {
    const text = (titleView.textContent || "").replace(/\s+/g, " ").slice(0, 80);
    state.titleEdited = text.trim() !== "" && text.trim() !== defaultTitle();
    state.title = state.titleEdited ? text.trim() : defaultTitle();
    save();
  });
  titleView.addEventListener("blur", () => {
    titleView.contentEditable = "false";
    titleView.textContent = state.title; // an emptied title falls back to the suggested one
  });
  nameIn.addEventListener("input", () => {
    state.name = nameIn.value;
    syncTitle();
    nameIn.removeAttribute("aria-invalid");
    $("#f-name-err")!.hidden = true;
    save();
  });
  extraIn.addEventListener("input", () => {
    state.extra = extraIn.value;
    syncTitle();
    save();
  });

  // ---------- 3: stories ----------
  const promptsEl = $<HTMLElement>("[data-prompts]")!;
  // A story counts as "answered" (the green mark) once the creator leaves the box or presses save.
  // The text itself is autosaved on every keystroke.
  const committed = new Set<string>();
  let committedInit = false;
  const hasText = (id: string) => isDone(id);
  function commit(id: string) {
    if (!hasText(id)) {
      committed.delete(id);
    } else {
      committed.add(id);
      if (!tracked.has(id)) {
        tracked.add(id);
        track("create_prompt_answered", { prompt: id, event: state.eventId });
      }
    }
    const box = promptsEl.querySelector<HTMLElement>(`[data-prompt="${id}"]`);
    if (box) {
      box.dataset.answered = String(committed.has(id));
      const mark = box.querySelector(".in-prompt__mark");
      if (mark) mark.textContent = committed.has(id) ? "✓ " + c.stories.answered : "";
    }
  }
  // voice input (Web Speech API): the mic button is hidden where the browser does not support it
  type Rec = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null };
  const SR = ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) as (new () => Rec) | undefined;
  function renderStories() {
    if (!committedInit) {
      shape().prompts.forEach((p) => hasText(p.id) && committed.add(p.id));
      committedInit = true;
    }
    const media = state.sub === MEDIA;
    const name = subjectName();
    $<HTMLElement>("[data-media-step]")!.hidden = !media;
    promptsEl.hidden = media;
    const page = c.stories.pages[state.sub];
    $("[data-story-title]")!.textContent = media ? c.stories.mediaTitle : page.title;
    $("[data-story-lead]")!.textContent = media ? c.stories.mediaLead : fill(page.lead, { name });
    const tip = $<HTMLElement>("[data-story-tip]")!;
    tip.textContent = shape().storiesLead;
    tip.hidden = state.sub !== 0;
    promptsEl.innerHTML = "";
    if (media) {
      renderGallery();
      return;
    }
    $<HTMLElement>("[data-more-need]")!.hidden = true;
    for (const p of shape().prompts.filter((p) => pageOf(p) === state.sub)) {
      const box = document.createElement("div");
      box.className = "in-prompt";
      box.dataset.answered = String(committed.has(p.id));
      box.dataset.prompt = p.id;
      const label = fill(p.label, { name, partner: state.extra.trim() });
      box.innerHTML = `
        <label class="in-q" for="pt-${p.id}">${esc(label)}</label>
        ${p.hint ? `<p class="in-q__hint">${esc(fill(p.hint, { name }))}</p>` : ""}
        <div class="in-answer">
          <textarea class="in-textarea" id="pt-${p.id}" rows="2" placeholder="${esc(p.placeholder)}">${esc(state.answers[p.id] || "")}</textarea>
          <div class="in-answer__tools">
            <div class="in-rec" data-rec="${p.id}" role="status" hidden>
              <span class="in-rec__dot" aria-hidden="true"></span>
              <span>${c.stories.recording}</span>
              <span class="in-rec__time" data-mic-time="${p.id}" aria-live="off">0:00</span>
            </div>
            <button type="button" class="in-tool in-mic" aria-pressed="false" data-mic="${p.id}" hidden></button>
          </div>
        </div>
        <div class="in-chips">${(p.chips || []).map((chip) => `<button type="button" class="in-chip" data-chip="${esc(chip)}" data-for="${p.id}">+ ${esc(chip)}</button>`).join("")}</div>
        <p class="in-nudge" data-nudge="${p.id}"></p>
        <p class="in-err" role="alert" data-mic-err="${p.id}" hidden></p>`;
      promptsEl.append(box);
      setupMic(box, p.id);
    }
    renderMeter();
  }
  // an idea chip puts a starter line in the box, ready to be finished
  promptsEl.addEventListener("click", (e) => {
    const chip = (e.target as HTMLElement).closest<HTMLElement>("[data-chip]");
    if (!chip) return;
    const ta = promptsEl.querySelector<HTMLTextAreaElement>(`#pt-${chip.dataset.for}`)!;
    const starter = `${chip.dataset.chip}: `;
    if (!ta.value.includes(starter.trim())) {
      ta.value = (ta.value.trim() ? `${ta.value.trimEnd()}\n` : "") + starter;
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    }
    ta.focus();
    const at = ta.value.indexOf(starter.trim()) + starter.length;
    const end = ta.value.indexOf("\n", at);
    ta.setSelectionRange(end < 0 ? ta.value.length : end, end < 0 ? ta.value.length : end);
  });
  // a photo attached to the question: opened once to make sure the browser can read it, sent with the order
  promptsEl.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    const id = t.dataset.attach;
    const f = t.files?.[0];
    if (!id || !f) return;
    const fail = (msg: string) => {
      const err = promptsEl.querySelector<HTMLElement>("[data-attach-err]");
      if (err) {
        err.textContent = msg;
        err.hidden = false;
      }
    };
    if (!state.photos[id] && Object.keys(state.photos).length >= data.material.maxPhotos) return fail(c.stories.photoMax);
    void readablePhoto(f).then(
      (file) => {
        photoFiles.set(id, { file, url: URL.createObjectURL(file) });
        state.photos[id] = file.name;
        renderStories();
        save();
      },
      () => fail(c.stories.photosBad),
    );
  });
  /**
   * A photo the browser can draw. iPhone photos are often HEIC, which only Safari opens: those are converted to JPG
   * in the browser first (the converter, about 1 MB, is downloaded only when such a photo is picked).
   */
  async function readablePhoto(f: File): Promise<File> {
    try {
      (await createImageBitmap(f)).close();
      return f;
    } catch {
      /* not drawable here: maybe HEIC */
    }
    const looksHeic = /^image\/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);
    const { heicTo, isHeic } = await import("heic-to");
    if (!looksHeic && !(await isHeic(f))) throw new Error("unreadable");
    const jpg = await heicTo({ blob: f, type: "image/jpeg", quality: 0.85 });
    const file = new File([jpg], f.name.replace(/\.[^.]*$/, "") + ".jpg", { type: "image/jpeg" });
    (await createImageBitmap(file)).close();
    return file;
  }
  // "make it a multiple-choice question" / "write it as a story instead"
  promptsEl.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-pswitch]");
    if (!b) return;
    const id = b.dataset.pswitch!;
    state.modes[id] = b.dataset.to as "free" | "choice";
    if (b.dataset.to === "choice") ensureChoice(id);
    commit(id);
    renderStories();
    save();
    promptsEl.querySelector<HTMLElement>("textarea, [data-cq]")?.focus();
  });
  promptsEl.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-attach-remove]");
    if (!b) return;
    const id = b.dataset.attachRemove!;
    photoFiles.delete(id);
    delete state.photos[id];
    renderStories();
    save();
  });
  // choice mode: mode switch, question, four answers, correct mark
  const ensureChoice = (id: string) => (state.choices[id] ||= { q: "", answers: ["", "", "", ""], correct: -1 });
  promptsEl.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.pmode !== undefined) {
      const id = t.dataset.pmode;
      state.modes[id] = t.value as "free" | "choice";
      if (t.value === "choice") ensureChoice(id);
      commit(id);
      renderStories();
      save();
    } else if (t.dataset.ccor !== undefined) {
      ensureChoice(t.dataset.ccor).correct = Number(t.value);
      if (isDone(t.dataset.ccor)) commit(t.dataset.ccor);
      renderMeter();
      save();
    }
  });
  promptsEl.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.cq !== undefined) ensureChoice(t.dataset.cq).q = t.value;
    else if (t.dataset.cans !== undefined) {
      const [id, k] = t.dataset.cans.split(":");
      ensureChoice(id).answers[Number(k)] = t.value;
    } else return;
    const id = (t.dataset.cq ?? t.dataset.cans!.split(":")[0]) as string;
    if (!isDone(id) && committed.has(id)) commit(id);
    renderMeter();
    save();
  });
  promptsEl.addEventListener("input", (e) => {
    const ta = e.target as HTMLTextAreaElement;
    if (!ta.id.startsWith("pt-")) return;
    const id = ta.id.slice(3);
    state.answers[id] = ta.value;
    if (!hasText(id) && committed.has(id)) commit(id); // emptied: no longer answered
    renderMeter();
    save();
  });
  // leaving the box saves it and marks the story as answered
  promptsEl.addEventListener("focusout", (e) => {
    const ta = e.target as HTMLTextAreaElement;
    const cid = (ta as HTMLElement).dataset?.cq ?? (ta as HTMLElement).dataset?.cans?.split(":")[0];
    const id = cid ?? (ta.id && ta.id.startsWith("pt-") ? ta.id.slice(3) : "");
    if (!id) return;
    if (hasText(id) && !committed.has(id)) {
      commit(id);
      renderMeter();
      save();
    }
  });

  function renderMeter() {
    const meter = $<HTMLElement>("[data-bar-meter]")!;
    meter.hidden = state.step !== 3;
    if (state.step !== 3) return;
    const m = data.material;
    const n = material();
    const media = state.sub === MEDIA;
    const vars = { n, min: m.minQuestions, max: m.maxQuestions, total: target(), left: m.minQuestions - n };
    const [head, sub] = c.stories.meter[n === 0 ? "empty" : n < m.minQuestions ? "short" : n < m.maxQuestions ? "ready" : "full"];
    $("[data-meter-text]")!.textContent = fill(head, vars);
    $("[data-meter-sub]")!.textContent = fill(sub, vars);
    [...$<HTMLElement>("[data-meter-lights]")!.children].forEach((light, i) => light.classList.toggle("is-on", i < n));
    $<HTMLElement>("[data-enough]")!.hidden = media || tooLittle();
    promptsEl.querySelectorAll<HTMLElement>("[data-nudge]").forEach((el) => {
      const worth = points(el.dataset.nudge!);
      el.textContent = c.stories.nudge[worth];
      el.toggleAttribute("data-on", worth > 0);
    });
    barSkip.hidden = true;
    // the photos screen says what is missing and never blocks: the minimum is asked for on the review screen, before payment
    const need = $<HTMLElement>("[data-more-need]")!;
    need.hidden = !media || n >= target();
    if (!need.hidden) $("[data-more-need-text]")!.textContent = fill(tooLittle() ? c.stories.needMore : c.stories.needFull, vars);
  }
  $<HTMLElement>("[data-enough]")!.addEventListener("click", () => show(3, MEDIA));

  // voice input (Web Speech API). Hidden where the browser does not support it.
  let activeRec: Rec | null = null;
  function setupMic(box: HTMLElement, id: string) {
    const btn = box.querySelector<HTMLButtonElement>(`[data-mic="${id}"]`)!;
    const timeEl = box.querySelector<HTMLElement>(`[data-mic-time="${id}"]`)!;
    const recEl = box.querySelector<HTMLElement>(`[data-rec="${id}"]`)!;
    const errEl = box.querySelector<HTMLElement>(`[data-mic-err="${id}"]`)!;
    const ta = box.querySelector<HTMLTextAreaElement>("textarea")!;
    const idle = () => {
      btn.textContent = "🎤";
      btn.setAttribute("aria-label", c.stories.mic);
    };
    idle();
    if (!SR) return; // stays hidden, typing is always possible
    btn.hidden = false;
    let timer = 0;
    let heard = false;
    btn.addEventListener("click", () => {
      errEl.hidden = true;
      if (activeRec) {
        activeRec.stop();
        return;
      }
      const rec = new SR();
      rec.lang = c.ui.speechLang;
      rec.interimResults = true;
      rec.continuous = true;
      const base = ta.value;
      let finalText = "";
      let secs = 0;
      heard = false;
      rec.onresult = (e: any) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalText += e.results[i][0].transcript + " ";
          else interim += e.results[i][0].transcript;
        }
        const transcript = (finalText + interim).trim();
        if (transcript) {
          heard = true;
          ta.value = (base ? base.trimEnd() + " " : "") + transcript;
          ta.dispatchEvent(new Event("input", { bubbles: true }));
        }
      };
      rec.onerror = (e: any) => {
        const code = String(e?.error || "");
        if (code === "not-allowed" || code === "service-not-allowed") showErr(c.stories.micDenied);
        else if (code === "no-speech") showErr(c.stories.micEmpty);
      };
      rec.onend = () => {
        window.clearInterval(timer);
        btn.setAttribute("aria-pressed", "false");
        idle();
        recEl.hidden = true;
        ta.removeAttribute("data-recording");
        if (!heard && errEl.hidden) showErr(c.stories.micEmpty);
        activeRec = null;
      };
      const showErr = (m: string) => {
        errEl.textContent = m; // next to the mic button, not at the bottom of the page
        errEl.hidden = false;
      };
      try {
        rec.start();
      } catch {
        showErr(c.stories.micDenied);
        return;
      }
      activeRec = rec;
      btn.setAttribute("aria-pressed", "true");
      btn.textContent = "■";
      btn.setAttribute("aria-label", c.stories.micStop);
      recEl.hidden = false;
      ta.dataset.recording = "true";
      timeEl.textContent = "0:00";
      timer = window.setInterval(() => {
        secs += 1;
        timeEl.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
      }, 1000);
    });
  }

  // ---------- 4: host ----------
  function renderHosts() {
    const hostsEl = $<HTMLElement>("[data-hosts]")!;
    hostsEl.innerHTML = data.hosts
      .map(
        (h) => `<button type="button" class="in-host" role="radio" aria-checked="${state.host === h.id}" data-host="${h.id}">
          ${h.image ? `<img src="${h.image}" alt="" width="520" height="650" loading="lazy" />` : `<span class="in-host__ph" aria-hidden="true">＋</span>`}
          <span class="in-host__info"><span class="in-host__tick" aria-hidden="true"></span><span><strong>${esc(h.name)}</strong><span>${esc(h.line)}</span></span></span>
        </button>`,
      )
      .join("");
    showHostLine();
    renderCustomHost();
  }
  function showHostLine() {
    if (state.host === "auto") state.host = "ido";
    const h = data.hosts.find((x) => x.id === state.host);
    $("[data-host-line]")!.textContent = h ? `${h.name}: ${h.line}` : "";
  }
  root.addEventListener("click", (e) => {
    const h = (e.target as HTMLElement).closest<HTMLElement>("[data-host]");
    if (!h) return;
    state.host = h.dataset.host || "ido";
    renderCustomHost();
    if (state.host === "custom") $<HTMLInputElement>("[data-host-photo]")!.click();
    autoPackage();
    $$<HTMLElement>("[data-host]").forEach((b) => b.setAttribute("aria-checked", String(b === h)));
    showHostLine();
    save();
  });

  // ---------- 4, second screen: the preview before payment ----------
  // Three questions written from the stories typed so far (POST /api/game-preview), shown on the TV with the chosen
  // host. The result is kept with the draft, so going back and forth does not ask again unless the stories changed.
  const P = c.preview;
  const PREVIEW_MIN_CHARS = 120; // same as MIN_STORY_CHARS in netlify/lib/preview.mjs
  let previewRun = 0;
  const lockIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
  /** The free-text stories. A question the visitor wrote out in full (four options) needs no rewriting. */
  const previewStories = () =>
    shape()
      .prompts.filter((p) => modeOf(p.id) === "free" && isDone(p.id))
      .map((p) => ({ prompt: fill(p.label, { name: subjectName(), partner: state.extra.trim() }), text: cleaned(p.id) }));
  function fingerprint(v: unknown): string {
    let h = 5381;
    for (const ch of JSON.stringify(v)) h = ((h << 5) + h + ch.charCodeAt(0)) | 0;
    return String(h);
  }
  function setPreview(view: "loading" | "ready" | "short" | "down") {
    $$<HTMLElement>("[data-pv]").forEach((el) => (el.hidden = el.dataset.pv !== view));
    barNext.textContent = view === "ready" ? P.cta : c.next;
    $<HTMLElement>(`[data-pv="${view}"] [tabindex="-1"]`)?.focus({ preventScroll: true });
    if (view !== "loading") track("create_preview", { status: view, event: state.eventId });
  }
  async function renderPreview() {
    const run = ++previewRun;
    const stories = previewStories();
    const key = fingerprint([state.name.trim(), stories]);
    if (state.preview?.key === key && state.preview.questions.length) return showPreviewQuestions();
    if (stories.reduce((n, s) => n + s.text.length, 0) < PREVIEW_MIN_CHARS) return setPreview("short");

    $<HTMLElement>("[data-pv-loading-title]")!.textContent = fill(P.loadingTitle, { name: subjectName() });
    $<HTMLElement>("[data-pv-writing]")!.innerHTML =
      stories.slice(0, 2).map((s) => `<p><i aria-hidden="true"></i>${esc(P.reading)} <b>${esc(s.prompt)}</b></p>`).join("") +
      `<p><i aria-hidden="true"></i>${esc(P.loadingLast)}</p>`;
    setPreview("loading");
    state.token ||= crypto.randomUUID();
    save();
    let view: "short" | "down" = "down";
    try {
      const res = await fetch("/api/game-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft: state.token, name: subjectName(), event: event()?.label || "", title: state.title, stories }),
        signal: AbortSignal.timeout(28_000),
      });
      const out = (await res.json()) as { ok?: boolean; error?: string; questions?: PreviewQuestion[] };
      if (out.ok && Array.isArray(out.questions) && out.questions.length) {
        state.preview = { key, questions: out.questions };
        save();
        if (run === previewRun && onPreview()) showPreviewQuestions();
        return;
      }
      if (out.error === "short") view = "short";
    } catch {
      /* offline, a timeout, or no preview on this deploy: the wizard carries on without it */
    }
    if (run === previewRun && onPreview()) setPreview(view);
  }
  function showPreviewQuestions() {
    const qs = state.preview!.questions;
    const host = data.hosts.find((h) => h.id === state.host);
    const custom = state.host === "custom";
    const image = custom ? customPhotoUrl : host?.image || "";
    const rest = Math.max(0, target() - qs.length);
    $<HTMLElement>("[data-pv-title]")!.textContent = fill(P.title, { name: subjectName() });
    $<HTMLElement>("[data-pv-game]")!.textContent = state.title;
    $<HTMLElement>("[data-pv-host]")!.innerHTML =
      (image ? `<img src="${esc(image)}" alt="" width="104" height="104" />` : "") + `<span>${esc(custom ? P.hostCustom : fill(P.host, { host: host?.name || "" }))}</span>`;
    $<HTMLElement>("[data-pv-dots]")!.innerHTML = qs
      .map((_, i) => `<button type="button" data-pv-go="${i}" aria-label="${esc(fill(P.question, { i: i + 1 }))}">${i + 1}</button>`)
      .join("");
    $<HTMLElement>("[data-pv-more-title]")!.textContent = fill(P.moreTitle, { n: rest });
    $<HTMLElement>("[data-pv-locked]")!.innerHTML = Array.from({ length: rest }, (_, i) => `<li><b>${qs.length + i + 1}</b><i></i>${lockIcon}</li>`).join("");
    $<HTMLElement>("[data-pv-gets]")!.innerHTML = [P.gets[0], custom ? P.getsCustom : fill(P.gets[1], { host: host?.name || "" }), P.gets[2]]
      .map((line) => `<li>${esc(line)}</li>`)
      .join("");
    showPreviewQuestion(0);
    setPreview("ready");
  }
  function showPreviewQuestion(i: number) {
    const qs = state.preview?.questions || [];
    const q = qs[i];
    if (!q) return;
    $<HTMLElement>("[data-pv-tv]")!.removeAttribute("data-revealed");
    $<HTMLElement>("[data-pv-count]")!.textContent = fill(P.count, { i: i + 1, n: target() });
    $<HTMLElement>("[data-pv-q]")!.textContent = q.question;
    $<HTMLElement>("[data-pv-answers]")!.innerHTML = q.answers
      .map((a, n) => `<li><button type="button" data-pv-answer${n === q.correct ? " data-correct" : ""}>${esc(a)}</button></li>`)
      .join("");
    $<HTMLElement>("[data-pv-source-wrap]")!.hidden = !q.source;
    $<HTMLElement>("[data-pv-source]")!.textContent = q.source;
    $$<HTMLElement>("[data-pv-go]").forEach((d) => d.setAttribute("aria-current", String(Number(d.dataset.pvGo) === i)));
  }
  $<HTMLElement>("[data-preview]")!.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const go = t.closest<HTMLElement>("[data-pv-go]");
    if (go) return showPreviewQuestion(Number(go.dataset.pvGo));
    if (t.closest("[data-pv-answer]")) {
      const tv = $<HTMLElement>("[data-pv-tv]")!;
      if (!tv.hasAttribute("data-revealed")) track("create_preview", { status: "answered", event: state.eventId });
      tv.setAttribute("data-revealed", "");
      return;
    }
    if (t.closest("[data-pv-edit]")) {
      return showOpenQuestions();
    }
    if (t.closest("[data-pv-skip]")) forward();
  });

  // ---------- 5: summary, contact, order ----------
  const orderForm = $<HTMLFormElement>("[data-order-form]")!;
  const orderErr = $<HTMLElement>("[data-order-err]")!;
  // two pay buttons with one job: the bottom bar's (phones) and the order summary's (wide screens)
  const payBtns = [barNext, $<HTMLButtonElement>("[data-order-pay]")!];
  const setPay = (text: string, busy = false) =>
    payBtns.forEach((b) => {
      b.textContent = text;
      if (busy) b.setAttribute("aria-busy", "true");
      else b.removeAttribute("aria-busy");
    });
  const consentIn = $<HTMLInputElement>("[data-order-consent]")!;
  const agreeRow = $<HTMLElement>("[data-agree]")!;
  const consentErr = $<HTMLElement>("#o-consent-err")!;
  const emailIn = $<HTMLInputElement>("#o-email")!;
  const emailErr = $<HTMLElement>("#o-email-err")!;
  function setEmailErr(on: boolean) {
    emailErr.hidden = !on;
    if (on) emailIn.setAttribute("aria-invalid", "true");
    else emailIn.removeAttribute("aria-invalid");
    emailIn.setAttribute("aria-describedby", on ? "o-email-hint o-email-err" : "o-email-hint");
  }
  function setConsentErr(on: boolean) {
    consentErr.hidden = !on;
    agreeRow.classList.toggle("is-invalid", on);
    if (on) consentIn.setAttribute("aria-describedby", "o-consent-err");
    else consentIn.removeAttribute("aria-describedby");
  }
  const missingPhotos = () => Object.keys(state.photos).filter((id) => !photoFiles.has(id)).length;
  const hostName = () => data.hosts.find((h) => h.id === state.host)?.name || "";
  function renderOrder() {
    $("[data-ticket-title]")!.textContent = state.title;
    $("[data-ticket-meta]")!.textContent =
      fill(c.order.meta, { event: event()?.label || "", host: hostName(), n: questionsReady() }) +
      (photoFiles.size === 1 ? c.order.metaPhoto : photoFiles.size ? fill(c.order.metaPhotos, { n: photoFiles.size }) : "");
    $<HTMLElement>("[data-photos-missing]")!.hidden = missingPhotos() === 0;
    $<HTMLElement>("[data-order-need]")!.hidden = !tooLittle();
    $("[data-order-need-text]")!.textContent = fill(c.order.need, { n: material(), min: data.material.minQuestions });
    // the agreement asks about photos only when photos travel with the order
    $("[data-consent-text]")!.textContent = photoFiles.size ? c.order.consent : c.order.consentNoPhotos;
    emailIn.value = state.email;
    consentIn.checked = state.consent;
    orderErr.hidden = true;
    setEmailErr(false);
    setConsentErr(false);
    autoPackage();
    renderPkg();
  }
  function renderPkg() {
    $$<HTMLInputElement>("[data-pkg]").forEach((r) => { r.checked = r.value === pkg().id; r.disabled = r.value === "basic" && requiresVip(); });
    const basicHint = $<HTMLElement>("[data-basic-requirements]")!;
    const changes = [state.host === "custom" && state.customPhoto ? "select one of our hosts" : "", target() > 8 ? "reduce questions to 8" : ""].filter(Boolean).join(" and ");
    basicHint.hidden = !changes;
    basicHint.textContent = changes ? changes[0].toUpperCase() + changes.slice(1) + " to switch to Basic." : "";
    const held = offer();
    renderPrices();
    $("[data-price]")!.textContent = held ? offerPrice(listPrice()) : pkg().price;
    $("[data-order-item]")!.textContent = fill(c.order.item, { name: pkg().name });
    $("[data-order-item-price]")!.textContent = pkg().price;
    // the exit offer: what it takes off, the old total struck through, and until when the price is held
    $<HTMLElement>("[data-offer-line]")!.hidden = !held;
    $("[data-offer-saving]")!.textContent = `-${offerSaving(listPrice())}`;
    $<HTMLElement>("[data-price-was]")!.hidden = !held;
    $("[data-price-was-amount]")!.textContent = pkg().price;
    const note = $<HTMLElement>("[data-offer-note]")!;
    const ended = !held && data.offer && endedOffer();
    note.hidden = !held && !ended;
    note.textContent = held ? fill(EXIT_COPY.order.held, { date: untilText(held.expiresAt) }) : ended ? fill(EXIT_COPY.order.ended, { price: pkg().price }) : "";
    if (state.step === 5 && !sending) setPay(orderLabel());
  }
  orderForm.addEventListener("input", (e) => {
    const el = e.target as HTMLInputElement;
    if (el === emailIn) {
      state.email = el.value;
      setEmailErr(false);
    } else if (el === consentIn) {
      state.consent = el.checked;
      setConsentErr(false);
    }
    else if (el.dataset.pkg !== undefined) {
      state.pkg = el.value;
      renderPkg();
      save();
      return;
    } else return;
    el.removeAttribute("aria-invalid");
    save();
  });

  /** Attached photos in question order; `field` is the form field the file travels in (photo-1 … photo-3). */
  function photoList() {
    return [...photoFiles.entries()].map(([id, photo], i) => ({id, field: `photo-${i+1}`, label: `Event ${photo.file.type.startsWith("video/") ? "video" : "photo"} ${i+1}`, description: (state.photoDetails[id] || "").trim(), name: photo.file.name, file: photo.file}));
  }
  function brief() {
    const d = state.details;
    return {
      orderId: state.orderId,
      package: pkg().id,
      eventType: state.eventId,
      subjectShape: event()?.shape,
      subject: { name: state.name.trim(), ageOrRole: state.extra.trim() },
      title: state.title,
      stories: shape().prompts
        .filter((p) => (modeOf(p.id) === "choice" ? choiceDone(p.id) : cleaned(p.id)))
        .map((p) =>
          modeOf(p.id) === "choice"
            ? { promptId: p.id, prompt: state.choices[p.id].q.trim() || fill(p.label, { name: subjectName(), partner: state.extra.trim() }), type: "choice", answers: state.choices[p.id].answers.map((a) => a.trim()), correct: state.choices[p.id].correct }
            : { promptId: p.id, prompt: fill(p.label, { name: subjectName(), partner: state.extra.trim() }), type: "free", text: state.answers[p.id].trim() },
        ),
      photos: photoList().map((x) => ({ field: x.field, promptId: x.id, prompt: x.label, description: x.description, file: x.name })),
      logistics: { date: d.date || null, guests: d.guests ? Number(d.guests) : null },
      contact: { email: state.email.trim() },
      host: state.host,
      customHost: state.host === "custom" ? { photo: state.customPhoto } : null,
      questionCount: target(),
      materialReady: questionsReady(),

    };
  }
  function briefText(): string {
    const b = brief();
    const lines = [`Package: ${pkg().name}`, `Event: ${event()?.label}`, `About: ${b.subject.name}${b.subject.ageOrRole ? " (" + b.subject.ageOrRole + ")" : ""}`, `Game title: ${b.title}`, "", "Stories:"];
    b.stories.forEach((s) => lines.push(`- ${s.prompt}: ${s.type === "choice" ? (s.answers || []).map((a, i) => (i === s.correct ? "*" : "") + a).join(" / ") : s.text}`));
    if (b.photos.length) {
      lines.push("", "Photos and videos:");
      b.photos.forEach((x) => lines.push(`- ${x.field}: ${x.prompt}${x.description ? " — " + x.description : ""}`));
    }
    const l = b.logistics;
    const extra = [l.date && `Date: ${l.date}`, l.guests && `Guests: ${l.guests}`].filter(Boolean);
    if (extra.length) lines.push("", ...(extra as string[]));
    lines.push("", `Host: ${hostName()}`, "(* marks the correct answer)");
    return lines.join("\n");
  }
  /** Phone photos are several MB each; the form accepts a few MB in total, so each is scaled down first. */
  async function shrink(file: File): Promise<Blob> {
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(bmp.width * k);
      cv.height = Math.round(bmp.height * k);
      cv.getContext("2d")!.drawImage(bmp, 0, 0, cv.width, cv.height);
      const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, "image/jpeg", 0.82));
      // The server accepts only JPEG, PNG, WebP and GIF: keep the original only if it is one of those and smaller.
      const keep = /^image\/(jpeg|png|webp|gif)$/.test(file.type) && (!blob || file.size <= blob.size);
      return keep || !blob ? file : blob;
    } catch {
      return file;
    }
  }
  let sending = false;
  orderForm.addEventListener("submit", (e) => { e.preventDefault(); void submitOrder(); });
  async function submitOrder(complimentary = false) {
    if (sending) return;
    // no game is paid for without material for the minimum number of questions
    if (tooLittle()) return showOpenQuestions();
    if (Object.keys(state.photos).length > data.material.maxPhotos) { show(3, MEDIA); return; }
    if (state.host === "custom" && !customPhotoFile) { orderErr.textContent = "Please choose your host photo again before paying."; orderErr.hidden = false; return; }
    const badEmail = !emailIn.value.trim() || !emailIn.validity.valid;
    const noConsent = false;
    setEmailErr(badEmail);
    setConsentErr(noConsent);
    if (badEmail || noConsent) {
      (badEmail ? emailIn : consentIn).focus();
      return;
    }
    sending = true;
    orderErr.hidden = true;
    setPay(c.order.sending, true);
    // one id per draft, so pressing again after a closed checkout does not create a second order
    state.token ||= crypto.randomUUID();
    state.orderId ||= "TD-" + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).slice(2, 5).toUpperCase();
    save();
    try {
      const b = brief();
      const d = state.details;
      const fd = new FormData();
      const fields: Record<string, string> = {
        "order-id": state.orderId,
        token: state.token,
        package: pkg().id,
        email: state.email.trim(),
        event: event()?.label || "",
        about: `${b.subject.name}${b.subject.ageOrRole ? " (" + b.subject.ageOrRole + ")" : ""}`,
        "game-title": state.title,
        host: hostName(),
        "event-date": d.date,
        guests: d.guests,
        brief: briefText(),
        "brief-json": JSON.stringify(b),
        source: orderSource(),
      };
      Object.entries(fields).forEach(([k, v]) => fd.append(k, v));
      for (const x of photoList()) {
        const blob = x.file.type.startsWith("video/") ? x.file : await shrink(x.file);
        const uploaded = await uploadMedia(blob, state.orderId, state.token, "order");
        fd.append(x.field.replace("photo-", "media-"), uploaded.asset);
      }
      if (state.host === "custom" && customPhotoFile) {
        const blob = await shrink(customPhotoFile);
        fd.append("host-photo", blob, "host.jpg");

      }
      const totalBytes = [...fd.values()].reduce((n, v) => n + (v instanceof Blob ? v.size : new Blob([v]).size), 0);
      if (totalBytes > 4 * 1024 * 1024) throw new Error("Your uploads are too large together. Use a smaller host photo.");
      const held = complimentary ? null : offer();
      if (held) fd.append("offer", held.token);
      const res = await fetch("/api/order", { method: "POST", body: fd });
      const reply: { error?: string; transactionId?: string } = await res.json().catch(() => ({}));
      if (held && !res.ok && reply.error === "offer-expired") {
        // The server says the price is no longer held: put the full price back on the page before anything is paid.
        saveOffer({ expiresAt: Date.now() - 1 });
        renderPkg();
        throw new Error("offer-expired");
      }
      // No discounted checkout came back: stop here rather than charge the full price without a word.
      if (held && (reply.error === "offer-checkout" || (res.ok && !reply.transactionId))) throw new Error("offer-checkout");
      if (!res.ok && !(complimentary && res.status === 409)) throw new Error(String(res.status));
      if (complimentary) {
        const completed = await fetch("/api/complimentary-order", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({orderId: state.orderId, token: state.token}) });
        if (!completed.ok) throw new Error("Could not complete the complimentary order. Please try again.");
      }
      try {
        localStorage.setItem(ORDER_KEY, JSON.stringify({ id: state.orderId, event: state.eventId, at: Date.now() }));
      } catch {
        /* ignore */
      }
      track("create_order_submit", { event: state.eventId, package: pkg().id, photos: photoFiles.size });
      if (complimentary) {
        track("create_complimentary", { order: state.orderId, package: pkg().id });
        location.assign(`/create/thanks/?order=${encodeURIComponent(state.orderId)}`);
        return;
      }
      const priceId = data.checkout.prices[pkg().id];
      if (data.checkout.token && priceId) {
        try {
          await openCheckout(priceId, held ? reply.transactionId : undefined);
        } catch (x) {
          track("create_checkout_error", { error: String(x) });
          orderErr.textContent = c.order.errPay;
          orderErr.hidden = false;
        }
      } else show(6);
    } catch (x) {
      track("create_order_error", { error: String(x) });
      const why = String(x);
      orderErr.textContent = why.includes("uploads are too large")
        ? why.replace(/^Error: /, "")
        : why.includes("offer-expired")
          ? fill(EXIT_COPY.order.ended, { price: pkg().price })
          : why.includes("offer-checkout")
            ? EXIT_COPY.order.errOffer
            : c.order.errSend;
      orderErr.hidden = false;
    } finally {
      sending = false;
      if (state.step === 5) setPay(orderLabel());
      else payBtns.forEach((b) => b.removeAttribute("aria-busy"));
    }
  }
  const cancelPaymentHolds = payBtns.map(button => bindHoldAction(button, {
    eligible: () => state.step === 5 && !sending && emailIn.value.trim().toLowerCase() === "leibov@gmail.com",
    activate: () => { void submitOrder(true); },
    progress: seconds => {
      if (seconds === null) { delete button.dataset.holdCountdown; button.removeAttribute("aria-label"); }
      else { button.dataset.holdCountdown = `Hold: ${seconds}s`; button.setAttribute("aria-label", `Keep holding for ${seconds} seconds`); }
    },
  }));
  emailIn.addEventListener("input", () => cancelPaymentHolds.forEach(cancel => cancel()));

  // ---------- Paddle checkout (overlay on this page) ----------
  let paddleReady: Promise<any> | null = null;
  /** The open checkout was made by the server with the exit offer on it. */
  let offerCheckoutOpen = false;
  let paidHere = false;
  function loadPaddle(): Promise<any> {
    paddleReady ||= new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
      s.onload = () => {
        const P = window.Paddle;
        if (!P) return reject(new Error("paddle-missing"));
        if (data.checkout.env === "sandbox") P.Environment.set("sandbox");
        P.Initialize({
          token: data.checkout.token,
          eventCallback: (ev: { name?: string; data?: PaddleCheckoutData }) => {
            if (ev?.name === "checkout.closed" && !paidHere) {
              // Closed without paying: the exit offer may open (src/scripts/exit-offer.ts).
              window.dispatchEvent(new CustomEvent(CHECKOUT_CLOSED, { detail: { pkg: pkg().id } }));
              return;
            }
            if (ev?.name !== "checkout.completed") return;
            paidHere = true;
            saveOffer({ bought: true });
            track("create_paid", { order: state.orderId, package: pkg().id });
            // GA4 revenue: what Paddle charged (in the buyer's currency), else the list price in dollars.
            const p = pkg();
            const full = Number(p.price.replace(/[^0-9.]/g, "")) || 0;
            const list = offerCheckoutOpen ? Number(offerPrice(full).slice(1)) : full;
            const total = Number(ev.data?.totals?.total);
            const paid = Number.isFinite(total) && total > 0;
            trackPurchase({
              id: ev.data?.transaction_id || state.orderId,
              value: paid ? total : list,
              currency: (paid && ev.data?.currency_code) || "USD",
              item: { id: p.id, name: `Tadam! ${p.name}` },
              coupon: offerCheckoutOpen ? `exit-offer-${EXIT_OFFER.percent}` : undefined,
            });
          },
        });
        resolve(P);
      };
      s.onerror = () => {
        paddleReady = null;
        reject(new Error("paddle-load"));
      };
      document.head.append(s);
    });
    return paddleReady;
  }
  /** `transactionId`: a transaction /api/order made with the exit offer on it; the buyer cannot change its discount. */
  async function openCheckout(priceId: string, transactionId?: string) {
    const P = await loadPaddle();
    offerCheckoutOpen = !!transactionId;
    track("create_checkout_open", { package: pkg().id, offer: transactionId ? "exit" : undefined });
    const settings = {
      displayMode: "overlay",
      theme: "dark",
      locale: "en",
      successUrl: `${location.origin}/create/thanks/?order=${encodeURIComponent(state.orderId)}`,
    };
    const customer = { email: state.email.trim() };
    if (transactionId) P.Checkout.open({ transactionId, customer, settings: { ...settings, allowDiscountRemoval: false, showAddDiscounts: false } });
    else P.Checkout.open({ items: [{ priceId, quantity: 1 }], customer, customData: { orderId: state.orderId, package: pkg().id }, settings });
  }
  // The visitor took the exit offer on this page: show the new price, and after a closed checkout open it again.
  window.addEventListener(OFFER_TAKEN, (e) => {
    renderPkg();
    if ((e as CustomEvent<{ pay?: boolean }>).detail?.pay && state.step === 5 && !sending) void submitOrder();
  });
  renderPrices();

  // ---------- global clicks ----------
  root.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const ev = t.closest<HTMLElement>("[data-event]");
    if (ev) {
      const changed = state.eventId !== ev.dataset.event;
      state.eventId = ev.dataset.event!;
      if (changed) {
        // a different event can change the shape: keep what was typed, drop the title default and prompts' open state
        if (!state.titleEdited) state.title = "";
      }
      renderEvents();
      const tiles = ev.parentElement!;
      tiles.dataset.picked = "";
      window.setTimeout(() => {
        delete tiles.dataset.picked;
        show(2);
      }, 380);
      return;
    }
    const nx = t.closest<HTMLElement>("[data-next]");
    if (nx) {
      const from = Number(nx.dataset.next);
      if (from === 5) {
        orderForm.requestSubmit();
        return;
      }
      if (nx.getAttribute("aria-disabled") === "true") return;
      if (from === 3 && state.sub === MEDIA && Object.keys(state.photos).length > data.material.maxPhotos) { renderGallery(); return; }
      if (from === 3) {
        shape().prompts.filter((p) => pageOf(p) === state.sub && isDone(p.id)).forEach((p) => commit(p.id));
      }
      if (from === 2 && !state.name.trim()) {
        nameIn.setAttribute("aria-invalid", "true");
        $("#f-name-err")!.hidden = false;
        nameIn.focus();
        return;
      }
      if (from === 4 && state.sub === 0 && state.host === "custom" && !customPhotoFile) {
        $("[data-host-error]")!.textContent = "Upload a host photo to continue, or choose a character.";
        return;
      }
      forward();
      return;
    }
    if (t.closest("[data-first-empty]")) {
      showOpenQuestions();
      return;
    }
    if (t.closest("[data-restart]")) {
      if (!window.confirm(c.restart + "?")) return;
      state = blank();
      photoFiles.clear();
      save();
      show(1);
      return;
    }
  });

  // Back button returns to the previous stage without wiping anything (state is saved on every change).
  window.addEventListener("popstate", (e) => {
    const [s, sub] = e.state && typeof e.state.step === "number" ? [e.state.step, e.state.sub || 0] : parseHash();
    show(s, sub, false);
  });
  function parseHash(): [number, number] {
    const m = /^#s(\d)(?:-(\d+))?$/.exec(location.hash);
    return m ? [Number(m[1]), Number(m[2] || 0)] : [state.step, state.sub];
  }


  let customPhotoFile: File | null = null;
  let customVoiceFile: File | null = null;
  let customPhotoUrl = "";
  let mediaGeneration = 0;
  const requiresVip = () => target() > 8 || (state.host === "custom" && !!state.customPhoto);
  function autoPackage() { state.pkg = requiresVip() ? "vip" : "basic"; }
  function hasDraft() { return !!(state.eventId || state.name || state.extra || state.email || Object.keys(state.answers).length || Object.keys(state.photos).length || state.customPhoto || state.customVoice); }
  function resetDraft() {
    if (!hasDraft() || !window.confirm("Reset your game? All entered details and uploads will be removed.")) return;
    activeRec?.stop(); mediaGeneration++;
    for (const photo of photoFiles.values()) URL.revokeObjectURL(photo.url);
    photoFiles.clear(); URL.revokeObjectURL(customPhotoUrl); customPhotoUrl = "";
    customPhotoFile = customVoiceFile = null;
    committed.clear(); tracked.clear(); committedInit = false;
    state = blank();
    orderForm.reset();
    root.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach(el => el.value = "");
    try { localStorage.removeItem(ORDER_KEY); } catch {}
    void persistMedia();
    show(1);
  }
  function renderGallery() {
    $("[data-gallery]")!.innerHTML = Object.entries(state.photos).map(([id, name], i) => `<div class="in-gallery__card">
      <div class="in-gallery__image">${photoFiles.has(id) ? (photoFiles.get(id)!.file.type.startsWith("video/") ? `<video src="${photoFiles.get(id)!.url}" controls playsinline preload="metadata" aria-label="Event video ${i + 1}"></video>` : `<img src="${photoFiles.get(id)!.url}" alt="Event photo ${i + 1}" />`) : `<p>Choose ${esc(name)} again</p>`}<button type="button" data-gallery-remove="${esc(id)}" aria-label="Remove media ${i + 1}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></div>
      <label class="sr-only" for="photo-details-${esc(id)}">Details for media ${i + 1}</label>
      <textarea id="photo-details-${esc(id)}" class="in-gallery__details" data-photo-details="${esc(id)}" maxlength="2000" placeholder="Tell us about this photo/video: who's in it, how old were they, where was it taken?">${esc(state.photoDetails[id] || "")}</textarea>
    </div>`).join("");
    const count = Object.keys(state.photos).length;
    $("[data-gallery-count]")!.textContent = `${count}/${data.material.maxPhotos}`;
    $<HTMLElement>("[data-gallery-add]")!.hidden = count >= data.material.maxPhotos;
    $("[data-media-error]")!.textContent = count > data.material.maxPhotos ? `Please remove ${count - data.material.maxPhotos} photo${count - data.material.maxPhotos === 1 ? "" : "s"} to continue with up to ${data.material.maxPhotos}.` : "";
    renderCount();
    renderMeter();
  }
  function renderCustomHost() {
    const tile = $<HTMLElement>('[data-host="custom"]');
    if (tile) {
      const visual = tile.querySelector("img, .in-host__ph");
      if (visual) visual.outerHTML = customPhotoUrl ? `<img src="${customPhotoUrl}" alt="Your custom host" width="520" height="390" />` : `<span class="in-host__ph" aria-hidden="true">＋</span>`;
    }
    if (state.host !== "custom") $("[data-host-error]")!.textContent = "";
  }
  root.addEventListener("input", e => {
    const input = e.target as HTMLTextAreaElement;
    if (input.dataset.photoDetails) { state.photoDetails[input.dataset.photoDetails] = input.value; save(); }
  });
  function renderCount() {
    $<HTMLInputElement>("#question-count")!.value = String(target());
    $<HTMLButtonElement>('[data-count-change="-1"]')!.disabled = target() <= 8;
    $<HTMLButtonElement>('[data-count-change="1"]')!.disabled = target() >= 12;
  }
  const countInput = $<HTMLInputElement>("#question-count")!;
  function setCount(n: number) { state.questionCount = Math.max(8, Math.min(12, Math.round(n) || 8)); renderCount(); renderMeter(); autoPackage(); save(); }
  countInput.addEventListener("change", () => setCount(Number(countInput.value)));
  root.addEventListener("click", e => {
    const t = e.target as HTMLElement;
    const count = t.closest<HTMLElement>("[data-count-change]");
    if (count) setCount(target() + Number(count.dataset.countChange));
    const remove = t.closest<HTMLElement>("[data-gallery-remove]");
    if (remove) { const id = remove.dataset.galleryRemove!; URL.revokeObjectURL(photoFiles.get(id)?.url || ""); photoFiles.delete(id); delete state.photos[id]; delete state.photoDetails[id]; renderGallery(); save(); void persistMedia(); }
  });
  $<HTMLInputElement>("[data-gallery-input]")!.addEventListener("change", async e => {
    const input = e.target as HTMLInputElement, generation = mediaGeneration;
    const files = [...(input.files || [])]; input.value = "";
    const error = $("[data-media-error]")!; error.textContent = "";
    if (files.length + Object.keys(state.photos).length > data.material.maxPhotos) { error.textContent = `Choose up to ${data.material.maxPhotos} photos/videos in total.`; return; }
    for (const file of files) try {
      const video = /^video\//.test(file.type) || /\.(mp4|mov|webm)$/i.test(file.name);
      if (video && file.size > 15 * 1024 * 1024) throw new Error("Choose a video up to 15 MB.");
      const type = file.type || (/\.mov$/i.test(file.name) ? "video/quicktime" : /\.webm$/i.test(file.name) ? "video/webm" : "video/mp4");
      const readable = video ? new File([file], file.name, {type}) : await readablePhoto(file);
      if (generation !== mediaGeneration) return;
      if (photoFiles.size >= data.material.maxPhotos) break;
      const id = crypto.randomUUID(); photoFiles.set(id, {file: readable, url: URL.createObjectURL(readable)}); state.photos[id] = readable.name;
      error.textContent = ""; renderGallery(); save(); await persistMedia();
    } catch (problem) { error.textContent = problem instanceof Error && problem.message.includes("15 MB") ? problem.message : "We could not open this file. Try a JPG, PNG, MP4, MOV or WebM."; }
  });
  $<HTMLInputElement>("[data-host-photo]")!.addEventListener("change", async e => {
    const input = e.target as HTMLInputElement, file = input.files?.[0], generation = ++mediaGeneration; input.value = "";
    if (!file) return;
    try {
      const readable = await readablePhoto(file);
      if (generation !== mediaGeneration) return;
      URL.revokeObjectURL(customPhotoUrl); customPhotoFile = readable; customPhotoUrl = URL.createObjectURL(readable); state.customPhoto = readable.name;
      $("[data-host-error]")!.textContent = ""; renderCustomHost(); autoPackage(); save(); await persistMedia();
    } catch { $("[data-host-error]")!.textContent = c.stories.photosBad; }
  });
  // Keep selected files with the local draft, rather than silently dropping them on reload.
  const dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("tadam-create-media", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("draft");
    request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
  });
  let mediaWrites = Promise.resolve();
  function persistMedia() {
    const photos = [...photoFiles].map(([id,p]) => [id,p.file] as const), host = customPhotoFile, voice = customVoiceFile;
    mediaWrites = mediaWrites.then(async () => {
      const pack = async (file: File | null) => file ? {name:file.name,type:file.type,bytes:await file.arrayBuffer()} : null;
      const media = {photos: await Promise.all(photos.map(async ([id,file]) => [id,await pack(file)])), host:await pack(host),voice:await pack(voice)};
      const db = await dbPromise;
      await new Promise<void>((resolve,reject) => {
        const tx = db.transaction("draft", "readwrite");
        tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error);
        tx.objectStore("draft").put(media,"media");
      });
    }).catch(() => { $("[data-save]")!.textContent = "Uploads could not be saved in this browser. Keep this tab open."; });
    return mediaWrites;
  }
  async function restoreMedia() {
    try {
      const generation = mediaGeneration, db = await dbPromise;
      const media: any = await new Promise((resolve,reject) => { const r = db.transaction("draft").objectStore("draft").get("media"); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
      if (generation !== mediaGeneration) return;
      const unpack = (p: any): File => p instanceof File ? p : new File([p.bytes],p.name,{type:p.type});
      for (const [id,p] of media?.photos || []) if (state.photos[id] && !photoFiles.has(id)) { const file = unpack(p); photoFiles.set(id,{file,url:URL.createObjectURL(file)}); }
      if (state.customPhoto && media?.host) { customPhotoFile = unpack(media.host); customPhotoUrl = URL.createObjectURL(customPhotoFile); }
      if (state.customVoice && media?.voice) customVoiceFile = unpack(media.voice);
      if (state.step === 3) renderStories(); if (state.step === 4) renderHosts();
    } catch {}
  }
  /** Moves the draft's uploads between the current game and the one set aside. */
  function moveMedia(from: string, to: string) {
    mediaWrites = mediaWrites.then(async () => {
      const db = await dbPromise;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction("draft", "readwrite"), store = tx.objectStore("draft"), read = store.get(from);
        read.onsuccess = () => { if (read.result) store.put(read.result, to); else store.delete(to); store.delete(from); };
        tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error);
      });
    }).catch(() => { /* no upload storage: the cards ask to choose the files again */ });
    return mediaWrites;
  }
  $<HTMLElement>("[data-resume]")!.addEventListener("click", async () => {
    const saved = savedDraft();
    if (!saved) return;
    await moveMedia("media-saved", "media");
    localStorage.setItem(KEY, JSON.stringify(saved));
    localStorage.removeItem(SAVED_KEY);
    history.replaceState(null, "", `${location.pathname}#s${saved.step}-${saved.sub}`);
    location.reload();
  });
  if (setAside) void moveMedia("media", "media-saved");
  void restoreMedia();
  show(state.step, state.sub, false);
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] as string);
}
