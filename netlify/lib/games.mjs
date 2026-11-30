import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { GAME_PLANS, EXTRA_UPDATE, EXTRA_QUESTION, quoteUpdate, validateScript } from '../../shared/game-rules.mjs';
import { ORDER_ID } from './orders.mjs';

export const hash = value => createHash('sha256').update(value).digest('hex');
export const secret = () => randomBytes(32).toString('hex');
export const sameSecret = (a, b) => typeof a === 'string' && typeof b === 'string' && Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));
export const gameKey = id => `games/${id}.json`;
export const json = (status, body) => new Response(JSON.stringify(body), {status, headers:{'Content-Type':'application/json','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'}});
export const fail = (status, message) => Object.assign(new Error(message), {status});
export function gameId(value) { if (!ORDER_ID.test(String(value || ''))) throw fail(400, 'Invalid game link.'); return value; }
export function owner(game, token) { if (!token || !sameSecret(hash(token), game.ownerHash)) throw fail(403, 'This private game link is not valid.'); }
// Retirement/deletion is a manual operation; the advertised date is metadata only.
export function active(game) { if (game.retiredAt) throw fail(410, 'This game is no longer available.'); }
// Older records used pending for both an unpaid quote and a submitted request.
function normalizeRequests(game) {
  if (game.pending?.state === 'awaiting-payment') { game.updateDraft = game.pending; game.pending = null; }
  return game;
}
const editVersion = game => hash(JSON.stringify([game.revision, game.pending?.id, game.pending?.script || game.script]));
const publicRequest = request => request ? {id:request.id, state:request.state, quote:request.quote, script:request.script, createdAt:request.createdAt} : null;
export function publicGame(game) {
  normalizeRequests(game);
  return {id:game.id, package:game.package, script:game.script, revision:game.revision, updatesUsed:game.updatesUsed, extraQuestionSlots:game.extraQuestionSlots, expiresAt:game.expiresAt, hostToken:game.hostToken,
    editVersion:editVersion(game), pending:publicRequest(game.pending), updateDraft:publicRequest(game.updateDraft)};
}
export async function readGame(store, id) {
  const snapshot = await store.getWithMetadata(gameKey(gameId(id)), {type:'json'});
  if (!snapshot?.data) throw fail(404, 'This game is not ready yet.');
  normalizeRequests(snapshot.data);
  return snapshot;
}
async function writeGame(store, game, etag) {
  const result = await store.setJSON(gameKey(game.id), game, etag ? {onlyIfMatch:etag} : {onlyIfNew:true});
  if (!result.modified) throw fail(409, 'This game changed in another window. Reload and try again.');
}

async function submitDraft(store, game, etag) {
  const draft = game.updateDraft;
  // The last submitted request keeps running until a new submission succeeds.
  if (game.pending) await store.setJSON(`game-history/${game.id}/${game.pending.id}.json`, game.pending, {onlyIfNew:true});
  draft.state = 'submitted'; draft.submittedAt = new Date().toISOString();
  game.pending = draft; game.updateDraft = null; game.updatesUsed++;
  game.extraQuestionSlots += draft.quote.extraQuestions;
  await writeGame(store, game, etag);
}

// A submitted revision is durable before email is attempted. A retry uses the same
// request ID and Resend idempotency key, and never spends an edit a second time.
export async function notifyRevision(store, game, send) {
  const pending = game.pending;
  if (!pending || pending.state !== 'submitted' || pending.notifiedAt) return;
  const result = await send(game, pending);
  if (!result.ok) throw fail(502, 'Your update is saved. Email delivery is being retried; do not pay again.');
  const fresh = await readGame(store, game.id);
  if (fresh.data.pending?.id !== pending.id || fresh.data.pending.notifiedAt) return;
  fresh.data.pending.notifiedAt = new Date().toISOString();
  await writeGame(store, fresh.data, fresh.etag);
}

export function createGameService({store, orders, send, checkout, cancelCheckout, adminKey, verifyPublished, paidUpdatesAvailable = false, siteOrigin = 'https://tadamevents.com'}) {
  return async (body, authorization = '') => {
    const id = gameId(body.id);
    if (body.action === 'publish' || body.action === 'publication-info') {
      if (!adminKey || adminKey.length < 32 || !sameSecret(authorization, `Bearer ${adminKey}`)) throw fail(403, 'Admin access required.');
      const order = await orders.get(`${id}/order.json`, {type:'json'});
      if (order?.status !== 'paid' || !GAME_PLANS[order.package]) throw fail(409, 'Only a confirmed paid order can be published.');
      const script = validateScript(body.script);
      const old = await store.getWithMetadata(gameKey(id), {type:'json'});
      const existing = old?.data && normalizeRequests(old.data);
      const entitlement = {orderId:id, package:existing?.package || order.package, questionSlots:GAME_PLANS[existing?.package || order.package].questions + (existing?.extraQuestionSlots || 0), scriptHash:hash(JSON.stringify(script))};
      if (script.questions.length > entitlement.questionSlots) throw fail(400, 'The published script exceeds the paid question allowance.');
      if (body.action === 'publication-info') {
        if (existing && (existing.pending?.state !== 'submitted' || body.requestId !== existing.pending.id)) throw fail(409, 'A submitted revision request is required.');
        return {entitlement, script};
      }
      if (!/^H[A-Za-z0-9]{13}$/.test(body.hostCode || '') || !/^P[A-Za-z0-9]{8}$/.test(body.guestCode || '')) throw fail(400, 'Provide the existing game’s private host code and public participant code.');
      // The backend must agree with the paid order before customer links switch.
      if (!verifyPublished) throw fail(503, 'Game backend verification is not configured.');
      await verifyPublished({hostCode:body.hostCode, guestCode:body.guestCode, entitlement, script});
      if (old?.data) {
        const game = old.data;
        if (body.requestId && game.lastPublishedRequest === body.requestId) return {ok:true, id, revision:game.revision};
        if (!body.requestId && /^[a-f0-9]{64}$/.test(body.deliveryToken || '') && sameSecret(hash(body.deliveryToken), game.ownerHash)) return {ok:true, id, deliveryLink:`${siteOrigin}/game/${id}#${body.deliveryToken}`};
        if (!game.pending || game.pending.state !== 'submitted' || body.requestId !== game.pending.id) throw fail(409, 'Publish the current submitted revision using its request ID.');
        // Archive the full requested script and payment record before publishing.
        await store.setJSON(`game-history/${id}/${game.pending.id}.json`, game.pending, {onlyIfNew:true});
        if (script.questions.length > GAME_PLANS[game.package].questions + game.extraQuestionSlots) throw fail(400, 'The published script exceeds the paid question allowance.');
        const now = new Date();
        Object.assign(game, {script, hostCode:body.hostCode, guestCode:body.guestCode, pending:null, lastPublishedRequest:body.requestId, revision:game.revision + 1, publishedAt:now.toISOString(), ...(game.draftOnly ? {draftOnly:false, status:'published', expiresAt:new Date(+now + GAME_PLANS[game.package].days * 86400000).toISOString()} : {})});
        await writeGame(store, game, old.etag);
        return {ok:true, id, revision:game.revision};
      }
      if (script.questions.length > GAME_PLANS[order.package].questions) throw fail(400, 'The initial script exceeds the purchased package.');
      if (body.deliveryToken && !/^[a-f0-9]{64}$/.test(body.deliveryToken)) throw fail(400, 'Invalid delivery key.');
      const token = body.deliveryToken || secret(), now = new Date();
      const game = {id, siteOrigin, package:order.package, email:order.email, script, hostCode:body.hostCode, guestCode:body.guestCode, hostToken:secret(), ownerHash:hash(token), updatesUsed:0, extraQuestionSlots:0, revision:1, pending:null, publishedAt:now.toISOString(), expiresAt:new Date(+now + GAME_PLANS[order.package].days * 86400000).toISOString()};
      await writeGame(store, game);
      // No customer email here. Sending delivery is a separate, explicitly requested action.
      return {ok:true, id, deliveryLink:`${siteOrigin}/game/${id}#${token}`};
    }
    const snapshot = await readGame(store, id), game = snapshot.data;
    active(game);
    if (body.action === 'play') return {path:`/play/${game.guestCode}`};
    if (body.action === 'host') {
      if (!sameSecret(body.token || '', game.hostToken)) owner(game, body.token);
      return {path:`/host/${game.hostCode}`};
    }
    owner(game, body.token);
    if (body.action === 'get') return {...publicGame(game), paidUpdatesAvailable};
    if (body.action === 'quote') {
      const script = validateScript(body.script);
      if (game.updateDraft) {
        if (JSON.stringify(game.updateDraft.script) === JSON.stringify(script)) return {request:game.updateDraft.id, quote:game.updateDraft.quote};
        throw fail(409, 'You already have an update in progress. Finish or cancel it first.');
      }
      if (body.revision !== game.revision || (game.pending || body.editVersion) && body.editVersion !== editVersion(game)) throw fail(409, 'A newer game script is available. Reload before editing.');
      const before = game.pending?.script || game.script;
      if (JSON.stringify(script) === JSON.stringify(before)) throw fail(400, 'Make a change before updating your game.');
      game.updateDraft = {id:secret(), state:'awaiting-payment', createdAt:new Date().toISOString(), script, before, supersedesRequestId:game.pending?.id || null, quote:quoteUpdate(game, script.questions.length), transactionId:null};
      await writeGame(store, game, snapshot.etag);
      return {request:game.updateDraft.id, quote:game.updateDraft.quote};
    }
    if (body.action === 'submit' && game.pending?.id === body.request) { await notifyRevision(store, game, send); return {ok:true, submitted:true}; }
    if (!game.updateDraft || body.request !== game.updateDraft.id) {
      const archived = body.action === 'submit' && /^[a-f0-9]{64}$/.test(body.request || '') ? await store.get(`game-history/${id}/${body.request}.json`, {type:'json'}) : null;
      if (archived?.state === 'submitted') return {ok:true, submitted:true};
      throw fail(409, 'This update is no longer current. Reload and try again.');
    }
    const pending = game.updateDraft;
    if (body.action === 'cancel') {
      if (pending.state !== 'awaiting-payment') throw fail(409, 'This update is already submitted.');
      if (pending.transactionId) await cancelCheckout(pending.transactionId);
      game.updateDraft = null;
      await writeGame(store, game, snapshot.etag);
      return {ok:true};
    }
    if (body.action === 'submit') {
      if (pending.state === 'submitted') { await notifyRevision(store, game, send); return {ok:true, submitted:true}; }
      if (pending.quote.totalCents) {
        if (!paidUpdatesAvailable) throw fail(503, 'Paid extras are not available yet. Your changes are saved; you can keep editing.');
        if (pending.transactionId) return {transactionId:pending.transactionId};
        // The snapshot lock stops concurrent tabs creating two payable transactions.
        if (pending.checkoutStartedAt && Date.now() - Date.parse(pending.checkoutStartedAt) < 60000) throw fail(409, 'Checkout is opening. Please wait a moment and try again.');
        pending.checkoutStartedAt = new Date().toISOString();
        await writeGame(store, game, snapshot.etag);
        const transactionId = await checkout(game, pending);
        const fresh = await readGame(store, id);
        if (fresh.data.updateDraft?.id !== pending.id || fresh.data.updateDraft.state !== 'awaiting-payment') {
          await cancelCheckout(transactionId);
          throw fail(409, 'This update changed. Please reload.');
        }
        fresh.data.updateDraft.transactionId = transactionId;
        await writeGame(store, fresh.data, fresh.etag);
        return {transactionId};
      }
      await submitDraft(store, game, snapshot.etag);
      await notifyRevision(store, game, send);
      return {ok:true, submitted:true};
    }
    throw fail(400, 'Unknown action.');
  };
}

// Called only AFTER Paddle signature verification. The exact transaction ID,
// line quantities and USD prices must match the server-created frozen quote.
export async function acceptRevisionPayment(store, tx, send) {
  const id = gameId(tx.custom_data?.gameId), request = tx.custom_data?.revisionRequest;
  const snapshot = await readGame(store, id), game = snapshot.data, p = game.updateDraft;
  if (!p || p.id !== request) {
    if (game.pending?.id === request && game.pending.transactionId === tx.id) { await notifyRevision(store, game, send); return; }
    const archived = typeof request === 'string' && /^[a-f0-9]{64}$/.test(request) ? await store.get(`game-history/${id}/${request}.json`, {type:'json'}) : null;
    if (archived?.transactionId === tx.id) return;
    throw fail(409, 'No matching revision request.');
  }
  if (p.transactionId !== tx.id) throw fail(409, 'Payment does not match this update.');
  if (p.state === 'submitted') { await notifyRevision(store, game, send); return; }
  const expected = [];
  if (p.quote.extraUpdate) expected.push([EXTRA_UPDATE, 1]);
  if (p.quote.extraQuestions) expected.push([EXTRA_QUESTION, p.quote.extraQuestions]);
  const actual = (tx.items || []).map(item => [Number(item.price?.unit_price?.amount), item.quantity]);
  const sort = list => list.sort((a,b) => a[0]-b[0]);
  if (!expected.length || JSON.stringify(sort(expected)) !== JSON.stringify(sort(actual)) || tx.currency_code !== 'USD' || tx.items.some(item => item.price?.unit_price?.currency_code !== 'USD' || item.price?.billing_cycle) || tx.discount_id || Number(tx.details?.totals?.discount || 0) > 0) throw fail(409, 'Unexpected revision payment amount.');
  await submitDraft(store, game, snapshot.etag);
  await notifyRevision(store, game, send);
}
