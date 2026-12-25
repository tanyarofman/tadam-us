// The lock on /analytics (netlify/functions/analytics.mjs): one shared password, a signed cookie, and a limit on guesses.
// The limit on guesses is part of the lock. Keep it when changing anything here.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE = "tadam_analytics";
export const SESSION_DAYS = 30;
/** Sign-in attempts per hour, right or wrong: per address, and for everyone together (many addresses, one attacker). */
export const MAX_PER_ADDRESS = 10;
export const MAX_TOTAL = 30;

const sha = (value) => createHash("sha256").update(String(value)).digest();
export const samePassword = (given, expected) => Boolean(expected) && timingSafeEqual(sha(given), sha(expected));

// The password is part of the key: changing it signs everyone out.
const sign = (expires, { secret, password }) => createHmac("sha256", `${secret}:${password}`).update(`analytics:${expires}`).digest("base64url");

export function makeSession(keys, now = Date.now()) {
  const expires = now + SESSION_DAYS * 864e5;
  return `${expires}.${sign(expires, keys)}`;
}

export function validSession(token, keys, now = Date.now()) {
  if (!keys.secret || !keys.password) return false;
  const [expires, signature, rest] = String(token || "").split(".");
  if (!/^\d{13}$/.test(expires) || !signature || rest !== undefined || Number(expires) <= now) return false;
  return timingSafeEqual(sha(signature), sha(sign(expires, keys)));
}

export function readCookie(header, name = COOKIE) {
  for (const part of String(header || "").split(";")) {
    const at = part.indexOf("=");
    if (at > 0 && part.slice(0, at).trim() === name) return part.slice(at + 1).trim();
  }
  return "";
}

export const sessionCookie = (value, { secure, clear = false }) =>
  `${COOKIE}=${clear ? "" : value}; Path=/api/analytics; HttpOnly; SameSite=Strict; Max-Age=${clear ? 0 : SESSION_DAYS * 86400}${secure ? "; Secure" : ""}`;

/**
 * Counts an attempt before the password is checked. Returns false when the hour's limit is used up, and also when the
 * count cannot be saved, so parallel guesses never slip past it. Addresses are stored hashed, one record overwritten hourly.
 */
export async function allowAttempt(store, address, now = Date.now()) {
  const hour = Math.floor(now / 36e5);
  const who = sha(`${hour}:${address}`).toString("hex").slice(0, 16);
  for (let tries = 0; tries < 6; tries++) {
    const saved = await store.getWithMetadata("sign-in-attempts", { type: "json" });
    const count = saved?.data?.hour === hour ? saved.data : { hour, total: 0, by: {} };
    if (count.total >= MAX_TOTAL || (count.by[who] || 0) >= MAX_PER_ADDRESS) return false;
    const next = { hour, total: count.total + 1, by: { ...count.by, [who]: (count.by[who] || 0) + 1 } };
    const written = await store.setJSON("sign-in-attempts", next, saved ? { onlyIfMatch: saved.etag } : { onlyIfNew: true });
    if (written.modified) return true;
  }
  return false;
}
