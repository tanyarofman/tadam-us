// POST /api/order: the game creator (/create) sends the finished order here just before the Paddle checkout opens.
// The order (fields + brief-json) and up to 3 photos are kept in Netlify Blobs, store "orders" on production and
// "orders-test" on deploy previews and local runs, under the order id. Status "awaiting-payment" until Paddle's
// webhook (paddle-webhook.mjs) marks it paid and emails the team.
// See the orders: Netlify > tadam-us > Blobs, or ask Claude to list them with the Netlify CLI.
import { createHash } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { ORDER_FIELDS, ORDER_ID, PACKAGES, ordersStore } from "../lib/orders.mjs";
import { MEDIA_EXT } from '../lib/media.mjs';
import { attachOfferTransaction, offerCheckout, orderOffer, readOffer } from '../lib/exit-offer.mjs';

const MAX_PHOTOS = 3;
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const MAX_TEXT = 60_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The real image type from the file's first bytes; the browser's name and type are not trusted. */
function sniffImage(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  if (String.fromCharCode(...b.slice(0, 4)) === "GIF8") return "image/gif";
  return "";
}
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export default async (req, context) => {
  if (req.method !== "POST") return json(405, { error: "method" });

  let form;
  try {
    form = await req.formData();
  } catch {
    return json(400, { error: "body" });
  }
  const field = (k) => String(form.get(k) ?? "").slice(0, MAX_TEXT).trim();

  const order = Object.fromEntries(ORDER_FIELDS.map((k) => [k, field(k)]));
  order.source = order.source.slice(0, 400);
  if (!ORDER_ID.test(order["order-id"])) return json(400, { error: "order-id" });
  if (!EMAIL.test(order.email) || order.email.length > 120) return json(400, { error: "email" });
  if (!PACKAGES.includes(order.package)) return json(400, { error: "package" });
  // A random secret made with the draft in the browser: only that browser can send the same order again.
  const token = field("token");
  if (!/^[A-Za-z0-9-]{20,64}$/.test(token)) return json(400, { error: "token" });
  const tokenHash = createHash("sha256").update(token).digest("hex");
  // The exit offer: a pass from /api/offer. A pass that has ended is refused here, before anything is saved, so the
  // customer sees the full price on the page and is never charged it by surprise.
  const offerPass = field("offer");
  const offer = offerPass ? readOffer(offerPass) : null;
  if (offerPass && !offer) return json(409, { error: "offer-expired" });
  let brief;
  try {
    brief = JSON.parse(order["brief-json"]);
  } catch {
    return json(400, { error: "brief-json" });
  }

  if (!brief || typeof brief !== "object") return json(400, {error: "brief-json"});
  if (!Number.isInteger(brief.questionCount) || brief.questionCount < 8 || brief.questionCount > 12) return json(400, {error: "question-count"});
  const custom = brief.host === "custom";
  if ((brief.questionCount > 8 || custom) && order.package !== "vip") return json(400, {error: "vip-required"});
  if (custom && !form.get("host-photo")) return json(400, {error: "host-photo"});
  if ([...form.keys()].some(key => /^(photo|media)-\d+$/.test(key) && Number(key.split("-")[1]) > MAX_PHOTOS) || (Array.isArray(brief.photos) && brief.photos.length > MAX_PHOTOS)) return json(400, {error: "photo-limit"});
  const photos = [];
  let store;
  for (let i = 1; i <= MAX_PHOTOS; i++) {
    const asset = form.get(`media-${i}`);
    if (asset) {
      if (!/^[a-f0-9]{64}$/.test(String(asset)) || form.get(`photo-${i}`)) return json(400,{error:`media-${i}`});
      store ||= getStore({ name: ordersStore(context), consistency: "strong" });
      const uploaded = await store.get(`media/${asset}/meta.json`,{type:'json'});
      if (!uploaded?.complete || uploaded.id !== order['order-id'] || uploaded.scope !== 'order' || uploaded.tokenHash !== tokenHash || Date.parse(uploaded.expiresAt) <= Date.now()) return json(400,{error:`media-${i}`});
      photos.push({field:`photo-${i}`,name:`media-${i}.${MEDIA_EXT[uploaded.type]}`,type:uploaded.type,asset,url:new URL(`/api/game-media?asset=${asset}`,req.url).href});
      continue;
    }
    const f = form.get(`photo-${i}`);
    if (!f || typeof f === "string") continue;
    if (f.size > MAX_PHOTO_BYTES) return json(400, { error: `photo-${i}` });
    const bytes = new Uint8Array(await f.arrayBuffer());
    const type = sniffImage(bytes);
    if (!type) return json(400, { error: `photo-${i}` });
    // Saved under a fixed name with the checked type, so an email attachment can't pose as another kind of file.
    photos.push({ field: `photo-${i}`, name: `photo-${i}.${EXT[type]}`, type, bytes });
  }

  if (custom) {
    for (const field of ["host-photo", "host-voice"]) {
      const file = form.get(field);
      if (!file || typeof file === "string") continue;
      if (file.size > (field === "host-voice" ? 2 : 4) * 1024 * 1024) return json(400, {error: field});
      const bytes = new Uint8Array(await file.arrayBuffer());
      let type = field === "host-photo" ? sniffImage(bytes) : "";
      if (field === "host-voice") {
        const ascii = (start, end) => String.fromCharCode(...bytes.slice(start, end));
        if (ascii(0,3) === "ID3" || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) type = "audio/mpeg";
        else if (ascii(0,4) === "RIFF" && ascii(8,12) === "WAVE") type = "audio/wav";
        else if (ascii(4,8) === "ftyp") type = "video/mp4";
      }
      if (!type) return json(400, {error: field});
      const ext = EXT[type] || {"audio/mpeg":"mp3", "audio/wav":"wav", "video/mp4":"mp4"}[type];
      photos.push({field, name: `${field}.${ext}`, type, bytes});
    }
  }
  if (photos.reduce((n,p) => n + (p.bytes?.length || 0), 0) > 4 * 1024 * 1024) return json(400, {error: "uploads-too-large"});

  store ||= getStore({ name: ordersStore(context), consistency: "strong" });
  const id = order["order-id"];
  const saved = await store.getWithMetadata(`${id}/order.json`, { type: "json" });
  const previous = saved?.data ?? null;
  // The same draft may be sent again (the customer closed the checkout and pressed again): allow it only from the
  // browser that made it (same secret token), and never change an order once Paddle reported a payment.
  if (previous && (previous.status !== "awaiting-payment" || previous.tokenHash !== tokenHash)) {
    return json(409, { error: "exists" });
  }

  const now = new Date().toISOString();
  const record = {
    ...order,
    status: "awaiting-payment",
    tokenHash,
    photos: photos.map(({ field, name, type, asset, url }) => ({ field, name, type, ...(asset ? {asset,url} : {}) })),
    // Discounted transactions already made for this draft stay known, each with the package it was made for.
    ...(offer ? { offer: { ...orderOffer(offer), transactions: previous?.offer?.transactions ?? [] } } : {}),
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
  };
  // Only onto the version read above: if a payment or another submission landed in between, nothing is overwritten.
  // Without a version to compare, or without a clear answer from the store, nothing is assumed saved.
  if (saved && !saved.etag) return json(503, { error: "storage" });
  const written = await store.setJSON(`${id}/order.json`, record, saved ? { onlyIfMatch: saved.etag } : { onlyIfNew: true });
  if (written?.modified !== true) return json(409, { error: "exists" });
  // The files change only after the order itself was accepted, so a refused submission never touches the files of
  // an order that was paid in the meantime.
  for (const old of previous?.photos ?? []) await store.delete(`${id}/${old.field}`);
  for (const p of photos) {
    if (p.bytes) await store.set(`${id}/${p.field}`, p.bytes, { metadata: { name: p.name, type: p.type } });
  }
  console.log(`Order ${id} saved (${order.package}, ${photos.length} photos${offer ? ", exit offer" : ""})`);
  if (offer) {
    // The discounted checkout is a transaction made here, so the browser cannot choose the discount.
    try {
      const transactionId = await offerCheckout()({ orderId: id, pkg: order.package });
      // Kept on the order: the webhook accepts the discount only on a transaction made here, for this package.
      const kept = await attachOfferTransaction(store, `${id}/order.json`, { tokenHash, pkg: order.package, transactionId });
      if (!kept) return json(409, { error: "exists" });
      return json(200, { ok: true, orderId: id, transactionId });
    } catch (error) {
      console.error(`Order ${id}: the exit offer checkout could not be created`, error.status || 500, error.message);
      return json(502, { error: "offer-checkout" });
    }
  }
  return json(200, { ok: true, orderId: id });
};

export const config = { path: "/api/order" };
