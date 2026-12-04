/** Blog pages: sources cited inside an article open in a new tab, the game card, the end box steps and the demo popup.
 * (Click tracking on [data-track] is site-wide, in src/lib/analytics.ts.) */
import { track } from "../lib/analytics";

document.querySelectorAll<HTMLAnchorElement>(".prose a[href^='http']").forEach((a) => {
  a.target = "_blank";
  a.rel = "noopener";
});

/** "Try one question": the reader picks first; only then the right answer and the host's bubble show. */
document.querySelectorAll<HTMLElement>("[data-game-card]").forEach((card) => {
  const buttons = card.querySelectorAll<HTMLButtonElement>("[data-gc-answer]");
  const bubble = card.querySelector<HTMLElement>("[data-gc-bubble]");
  buttons.forEach((picked) =>
    picked.addEventListener("click", () => {
      if (card.classList.contains("is-answered")) return;
      const right = picked.hasAttribute("data-correct");
      buttons.forEach((b) => {
        b.disabled = true;
        if (b.hasAttribute("data-correct")) b.classList.add("is-correct");
        else if (b === picked) b.classList.add("is-wrong");
        else b.classList.add("is-dim");
      });
      if (bubble) bubble.hidden = false;
      // next frame, so the bubble animates in instead of appearing at once
      requestAnimationFrame(() => card.classList.add("is-answered"));
      track("blog_game_answer", { source: picked.dataset.source, correct: right });
    }),
  );
});

/**
 * Phones: the "Make a game about <subject>" button sticks to the bottom of the screen from the game card
 * (or after one screen, on pages without a card) until the end box with its own Create button comes into view.
 */
const sticky = document.querySelector<HTMLElement>("[data-sticky-create]");
const endCta = document.querySelector<HTMLElement>("[data-article-end-cta]");
if (sticky && endCta) {
  const gameCard = document.querySelector<HTMLElement>("[data-game-card]");
  let shown = false;
  let queued = false;
  const update = () => {
    queued = false;
    const vh = window.innerHeight;
    const start = gameCard ? gameCard.getBoundingClientRect().top < vh * 0.6 : window.scrollY > vh;
    // not while the card's own Create button is on screen
    const foot = gameCard?.querySelector(".gc-foot")?.getBoundingClientRect();
    const footOnScreen = !!foot && foot.top < vh && foot.bottom > 0;
    const show = start && !footOnScreen && endCta.getBoundingClientRect().top > vh;
    if (show === shown) return;
    shown = show;
    sticky.classList.toggle("is-shown", show);
    sticky.setAttribute("aria-hidden", String(!show));
    sticky.tabIndex = show ? 0 : -1;
  };
  const onScroll = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  update();
}

/** The end box steps slide in once, when they scroll into view. */
const steps = document.querySelector<HTMLElement>("[data-cta-steps]");
if (steps && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  steps.classList.add("is-ready");
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;
      steps.classList.add("is-in");
      observer.disconnect();
    },
    { threshold: 0.3 },
  ).observe(steps);
}

/** The demo popup (src/components/DemoModal.astro). Its script pulls in the homepage scroll library, so it loads only on
 * the first click on a [data-open-demo] link; the click is then replayed. Opens are tracked as demo_modal_open with the link's source. */
let demoReady = false;
document.addEventListener("click", async (e) => {
  if (demoReady || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const trigger = (e.target as HTMLElement).closest<HTMLElement>("[data-open-demo]");
  if (!trigger || !document.querySelector("#demo-modal")) return;
  e.preventDefault();
  demoReady = true;
  const { initDemoModal } = await import("./demo-modal");
  initDemoModal();
  trigger.click();
});
