import { verifyPublishedGame } from '../lib/game-publication.mjs';
import { getStore } from '@netlify/blobs';
import { ordersStore } from '../lib/orders.mjs';
import { createGameService, json } from '../lib/games.mjs';
import { gameCheckout } from '../lib/game-payments.mjs';
import { sendRevisionEmail } from '../lib/notify.mjs';

export default async (req, context) => {
  if (req.method !== 'POST') return json(405, {error:'method'});
  if (req.headers.get('origin') && req.headers.get('origin') !== new URL(req.url).origin) return json(403, {error:'origin'});
  try {
    const raw = await req.text();
    if (raw.length > 300000) return json(413, {error:'This script is too large.'});
    const body = JSON.parse(raw);
    const store = getStore({name:ordersStore(context), consistency:'strong'}), payments = gameCheckout();
    const service = createGameService({store, orders:store, send:sendRevisionEmail, paidUpdatesAvailable:payments.enabled, checkout:payments.create, cancelCheckout:payments.cancel, adminKey:process.env.GAME_ADMIN_KEY, verifyPublished:verifyPublishedGame, siteOrigin:new URL(req.url).origin});
    return json(200, await service(body, req.headers.get('authorization') || ''));
  } catch (error) { return json(error.status || 400, {error:error.status || error instanceof SyntaxError ? (error instanceof SyntaxError ? 'Invalid request.' : error.message) : error.message || 'Please try again.'}); }
};
export const config = {path:'/api/game'};
