/**
 * What this browser knows about the exit offer, kept in local storage under one key. Shared by the pop-up
 * (src/scripts/exit-offer.ts) and the order card on /create (src/scripts/create.ts).
 * The pass itself is checked again on the server (netlify/lib/exit-offer.mjs): nothing here can lower a price.
 */
const KEY = "tadam-exit-offer";

export interface OfferState {
  /** The signed pass from /api/offer and when it ends (ms). */
  token?: string;
  expiresAt?: number;
  /** When the pass was fetched. */
  issuedAt?: number;
  /** When the pop-up was shown: it stays away for EXIT_OFFER.quietDays after this. */
  shownAt?: number;
  /** When the visitor took the offer. */
  claimedAt?: number;
  /** A game was paid for in this browser: no offer. */
  bought?: boolean;
}

export function offerState(): OfferState {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    return {};
  }
}

export function saveOffer(patch: Partial<OfferState>): OfferState {
  const next = { ...offerState(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* blocked storage: the offer simply does not carry over to the next page */
  }
  return next;
}

/** The offer this browser took and can still use. */
export function activeOffer(now = Date.now()): { token: string; expiresAt: number } | null {
  const s = offerState();
  return s.claimedAt && s.token && s.expiresAt && s.expiresAt > now && !s.bought ? { token: s.token, expiresAt: s.expiresAt } : null;
}

/** The offer was taken and its time ran out in the last week: the order card says so once the price is back. */
export function endedOffer(now = Date.now()): boolean {
  const s = offerState();
  return !!(s.claimedAt && s.expiresAt && s.expiresAt <= now && now - s.expiresAt < 7 * 86_400_000 && !s.bought);
}

/** "Wed, Dec 30, 9:40 PM", in the visitor's own time zone. */
export const untilText = (ms: number) =>
  new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(ms);

/** Fired on window when the visitor takes the offer. detail.pay: reopen the checkout now, at the new price. */
export const OFFER_TAKEN = "tadam:exit-offer";
/** Fired on window by /create when the Paddle checkout was closed without a payment. detail.pkg: the package id. */
export const CHECKOUT_CLOSED = "tadam:checkout-closed";
