// The exit offer: a visitor who is about to leave is shown, once, a discount on one game, and the price is held for a
// while after they take it. One number per rule, shared by the site (src/) and the functions (netlify/).
// Plan and reasoning: docs/plans/2026-12-28-exit-offer-plan.html.

export const EXIT_OFFER = {
  /** Percent off one game (Tanya, 2026-12-28). */
  percent: 25,
  /** Hours the price is held once the offer is issued. */
  holdHours: 48,
  /** Days before the same browser can be shown the offer again. */
  quietDays: 30,
  /** Seconds on the site before the offer can appear. */
  minSeconds: 15,
};

/** A list price in dollars → the offer price in cents. */
export const offerCents = (dollars) => Math.round(dollars * (100 - EXIT_OFFER.percent));

const usd = (cents) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;
/** A list price in dollars → the offer price as text, "$74.25". */
export const offerPrice = (dollars) => usd(offerCents(dollars));
/** A list price in dollars → what the offer takes off, "$24.75". */
export const offerSaving = (dollars) => usd(Math.round(dollars * 100) - offerCents(dollars));
