/**
 * Words of the exit offer pop-up (src/components/ExitOffer.astro) and of the offer on the /create order card.
 * The numbers come from shared/exit-offer.mjs, so the copy follows them. No dashes in copy (CLAUDE.md).
 * The blog version shows the percent only: blog pages never carry prices.
 */
import { EXIT_OFFER } from "../../shared/exit-offer.mjs";
import { PRICING } from "../config/pricing.ts";

const pct = `${EXIT_OFFER.percent}%`;
const hours = EXIT_OFFER.holdHours;

export const EXIT_COPY = {
  /** Home, event, landing and comparison pages; also /create before a game is started. */
  site: {
    title: `Get ${pct} off your game`,
    sub: `We'll hold this price for you for ${hours} hours.`,
    cta: `Create your game with ${pct} off`,
  },
  blog: {
    title: `Get ${pct} off your game`,
    sub: `We'll hold this price for you for ${hours} hours.`,
    cta: `Create your game with ${pct} off`,
    /** In place of the two prices. */
    line: "Your stories, photos and inside jokes become a live trivia game show.",
  },
  /** /create with a game in progress. Many people here only switch tabs to fetch a photo, so it opens with the draft. */
  create: {
    title: `Your game is saved. Finish it for ${pct} off.`,
    sub: `Pick up where you left off, any time in the next ${hours} hours.`,
    cta: `Keep going with ${pct} off`,
  },
  /** After the Paddle checkout was closed without paying. {price} and {was}: the chosen package. */
  checkout: {
    title: `Not ready yet? Take ${pct} off your game.`,
    sub: "Same game, same host, same questions.",
    cta: "Pay {price} instead of {was}",
  },
  percent: pct,
  off: "OFF",
  stub: ["One game", `Held ${hours} hours`],
  /** Read by screen readers between the new price and the old one. */
  was: "instead of",
  /** Read out before a struck-through list price. */
  wasLabel: "Was",
  no: "No thanks",
  close: "Close",
  small: `One-time payment. Full refund within ${PRICING.refundDays} days.`,
  /** The small tag on the site while the price is held. {date}: when it ends. */
  chip: `${pct} off saved until {date}`,
  /** The order card on /create. */
  order: {
    line: `Your ${pct} off`,
    held: `Your ${pct} off is held until {date}.`,
    ended: `Your ${pct} off has ended, so the price is back to {price}.`,
    errOffer: `We could not apply your ${pct} off just now. Your order is saved, try again in a moment.`,
  },
};
