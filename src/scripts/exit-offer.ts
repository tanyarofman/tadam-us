/**
 * When the exit offer (src/components/ExitOffer.astro) opens and what its buttons do.
 *
 * It can open once per browser per EXIT_OFFER.quietDays, after EXIT_OFFER.minSeconds on the site, never for someone
 * who bought a game, never over another dialog, the cookie banner or the Paddle checkout. Two things open it:
 *   A. On a computer, the mouse leaves the page through its top edge (toward the tabs and the close button).
 *      The page cannot see the tab being closed, so this is the nearest signal. Phones have no such signal.
 *   B. On /create, the Paddle checkout was closed without a payment (any device).
 * The pass is fetched before the pop-up can open (/api/offer), so it never shows a price the server will not give.
 * "Create your game" keeps the pass in this browser (src/lib/exit-offer.ts); the order card on /create and the
 * server do the rest.
 */
import { track } from "../lib/analytics";
import { CHECKOUT_CLOSED, OFFER_TAKEN, activeOffer, offerState, saveOffer, untilText } from "../lib/exit-offer";
import type { EXIT_COPY } from "../content/exit-offer";

type Variant = "site" | "blog" | "create" | "checkout";
interface Config {
  variant: "site" | "blog" | "create";
  copy: typeof EXIT_COPY;
  prices: { id: string; name: string; was: string; now: string }[];
  rules: { percent: number; holdHours: number; quietDays: number; minSeconds: number };
  createUrl: string;
}

const START = "tadam-exit-start";
/** A pass that has not been shown yet is fetched again after this long, so the pop-up always offers nearly the full hold. */
const FRESH_MS = 3_600_000;

const dialog = document.querySelector<HTMLDialogElement>("[data-exit-offer]");
const dataEl = document.getElementById("exit-offer-data");
if (dialog && dataEl) init(dialog, JSON.parse(dataEl.textContent || "{}") as Config);

function init(dialog: HTMLDialogElement, cfg: Config) {
  const $ = <T extends HTMLElement>(sel: string) => dialog.querySelector<T>(sel)!;
  const chip = document.querySelector<HTMLAnchorElement>("[data-xo-chip]");
  const onCreate = cfg.variant === "create";
  /** A page's own Create link carries the right event for a blog article (src/lib/create-link.ts). */
  const createHref = () =>
    document.querySelector<HTMLAnchorElement>(`a[data-track="cta_create_click"][href^="${cfg.createUrl}"]`)?.getAttribute("href") || cfg.createUrl;

  // ---------- the tag while the price is held ----------
  function renderChip() {
    if (!chip) return;
    const held = activeOffer();
    chip.hidden = !held || onCreate;
    if (!held) return;
    chip.href = createHref();
    chip.querySelector("[data-xo-chip-text]")!.textContent = cfg.copy.chip.replace("{date}", untilText(held.expiresAt));
  }
  renderChip();
  document.addEventListener("visibilitychange", renderChip);

  // ---------- may it open at all? ----------
  const before = offerState();
  const quiet = !!before.shownAt && Date.now() - before.shownAt < cfg.rules.quietDays * 86_400_000;
  if (before.bought || quiet) return;

  let start = 0;
  try {
    start = Number(sessionStorage.getItem(START)) || 0;
    if (!start) sessionStorage.setItem(START, String((start = Date.now())));
  } catch {
    start = Date.now();
  }
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  // Phones away from /create have nothing that opens it, so they ask the server for nothing.
  if (!mouse && !onCreate) return;

  let pass: { token: string; expiresAt: number } | null = null;
  let shown: Variant | null = null;
  let taken = false;

  async function prepare() {
    const s = offerState();
    if (s.token && s.expiresAt && s.issuedAt && Date.now() - s.issuedAt < FRESH_MS) {
      pass = { token: s.token, expiresAt: s.expiresAt };
      return;
    }
    try {
      const res = await fetch("/api/offer", { method: "POST" });
      if (!res.ok) return; // the offer is off on this deploy
      const o = (await res.json()) as { token?: string; expiresAt?: number };
      if (!o.token || !o.expiresAt) return;
      saveOffer({ token: o.token, expiresAt: o.expiresAt, issuedAt: Date.now() });
      pass = { token: o.token, expiresAt: o.expiresAt };
    } catch {
      /* offline: no offer */
    }
  }

  /** The step of the wizard, from its bottom bar (src/scripts/create.ts). 6 is the "checkout not connected" screen. */
  const createStep = () => Number(document.querySelector<HTMLElement>("[data-bar]")?.dataset.step) || 0;
  const busy = () =>
    !!document.querySelector("dialog[open]") ||
    !!document.querySelector(".consent:not([hidden])") ||
    !!document.querySelector("iframe.paddle-frame");

  function paint(v: Variant, pkgId?: string) {
    const words = cfg.copy[v];
    const one = v === "checkout" ? cfg.prices.find((p) => p.id === pkgId) || cfg.prices[0] : null;
    $("[data-xo-title]").textContent = words.title;
    $("[data-xo-sub]").textContent = words.sub;
    $("[data-xo-cta]").textContent = one ? words.cta.replace("{price}", one.now).replace("{was}", one.was) : words.cta;
    dialog.querySelectorAll<HTMLElement>("[data-xo-row]").forEach((row) => (row.hidden = v === "blog" || (!!one && row.dataset.xoRow !== one.id)));
    $("[data-xo-line]").hidden = v !== "blog";
  }

  function open(v: Variant, pkgId?: string) {
    if (!pass || shown || dialog.open) return;
    shown = v;
    paint(v, pkgId);
    saveOffer({ shownAt: Date.now() });
    dialog.showModal();
    $("[data-xo-title]").focus({ preventScroll: true });
    track("exit_offer_shown", { variant: v });
    document.documentElement.removeEventListener("mouseleave", onLeave);
  }

  function onLeave(e: MouseEvent) {
    if (e.clientY > 0 || e.relatedTarget || busy()) return;
    if (!onCreate) return open(cfg.variant);
    const step = createStep();
    if (step >= 1 && step <= 5) open(step >= 2 ? "create" : "site");
  }

  function arm() {
    void prepare();
    if (mouse) document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener(CHECKOUT_CLOSED, (e) => {
      const pkgId = (e as CustomEvent<{ pkg?: string }>).detail?.pkg;
      // Paddle takes its frame away a moment after it reports the close.
      setTimeout(() => {
        if (!document.querySelector("dialog[open]")) open("checkout", pkgId);
      }, 400);
    });
  }
  setTimeout(arm, Math.max(0, cfg.rules.minSeconds * 1000 - (Date.now() - start)));

  // ---------- buttons ----------
  dialog.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const how = t === dialog ? "outside" : t.closest<HTMLElement>("[data-xo-close]")?.dataset.xoClose;
    if (how) {
      dialog.dataset.how = how;
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    if (!taken) track("exit_offer_dismiss", { variant: shown, how: dialog.dataset.how || "esc" });
  });
  $("[data-xo-claim]").addEventListener("click", () => {
    if (!pass) return;
    taken = true;
    saveOffer({ claimedAt: Date.now() });
    track("exit_offer_claim", { variant: shown });
    dialog.close();
    renderChip();
    if (onCreate) window.dispatchEvent(new CustomEvent(OFFER_TAKEN, { detail: { pay: shown === "checkout" } }));
    else location.assign(createHref());
  });
}
