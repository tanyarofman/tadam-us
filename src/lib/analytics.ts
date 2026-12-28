/**
 * Site analytics: Google Analytics 4 through gtag.js.
 * gtag.js, the consent defaults and the cookie banner live in src/components/Analytics.astro (loaded on every page by
 * Base.astro). `track()` only queues an event; GA4 sends it once gtag.js has loaded, and respects the visitor's consent.
 * Event names show up as-is in GA4 (Reports > Engagement > Events). Mark the ones that matter as key events in GA4.
 */
import { entryParams } from "./attribution";

export type TrackEvent =
  | "demo_modal_open"
  | "demo_modal_close"
  | "demo_open_big_screen"
  | "cta_create_click"
  | "pricing_view"
  | "cta_contact_click"
  | "cta_how_it_works_click"
  | "faq_open"
  | "blog_demo_click"
  | "blog_contact_click"
  /* the "try one question" game card in blog articles: the reader picked an answer */
  | "blog_game_answer"
  | "blog_game_name"
  | "launch_list_submit"
  /* the game creator at /create */
  /* create_start: picked an event and moved on. create_reach_*: first arrival at each later screen (create.ts, REACHED) */
  | "create_start"
  | "create_reach_questions"
  | "create_reach_juicy"
  | "create_reach_photos"
  | "create_reach_host"
  | "create_reach_payment"
  | "create_step"
  | "create_prompt_answered"
  /* the preview before payment: status is shown, ready, short, unavailable or answered */
  | "create_preview"
  | "create_order_submit"
  | "create_order_error"
  | "create_checkout_open"
  | "create_checkout_error"
  | "create_paid"
  | "create_complimentary"
  /* the exit offer pop-up (src/scripts/exit-offer.ts): variant is site, blog, create or checkout */
  | "exit_offer_shown"
  | "exit_offer_claim"
  | "exit_offer_dismiss";

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

/** Props from the call sites, renamed to GA4 parameter names (`source` would clash with GA's traffic source). */
const PARAM_NAMES: Record<string, string> = { source: "placement", q: "question" };

export function track(event: TrackEvent, props: Record<string, unknown> = {}) {
  const params: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if (v !== undefined && v !== null && v !== "") params[PARAM_NAMES[k] ?? k] = typeof v === "string" ? v.slice(0, 100) : v;
  }
  // The page the event happened on, so every event can be broken down by landing or money page in GA4.
  params.page = location.pathname.slice(0, 100);
  if (event.startsWith("create_")) Object.assign(params, entryParams());
  window.gtag?.("event", event, params);
  if (import.meta.env.DEV) console.debug("[track]", event, params);
}

/**
 * GA4's standard ecommerce "purchase" event, sent once when the Paddle checkout completes (src/scripts/create.ts).
 * It fills GA4's revenue reports (Monetization, and revenue by channel in Traffic acquisition). GA4 counts
 * "purchase" as a key event by default. `id` (the Paddle transaction) stops GA4 counting a purchase twice.
 */
export function trackPurchase(p: { id: string; value: number; currency: string; item: { id: string; name: string }; coupon?: string }) {
  const params = {
    ...(p.coupon ? { coupon: p.coupon } : {}),
    transaction_id: p.id,
    value: p.value,
    currency: p.currency.toUpperCase(),
    items: [{ item_id: p.item.id, item_name: p.item.name, price: p.value, quantity: 1 }],
    ...entryParams(),
  };
  window.gtag?.("event", "purchase", params);
  if (import.meta.env.DEV) console.debug("[track]", "purchase", params);
}

/** One click listener for the whole site: any element with data-track="<event>" (and optional data-source). */
export function initClickTracking() {
  document.addEventListener("click", (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>("[data-track]");
    if (t) track(t.dataset.track as TrackEvent, { source: t.dataset.source });
  });
}
