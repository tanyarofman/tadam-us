// POST /api/offer: hands the browser a signed pass for the exit offer, good for EXIT_OFFER.holdHours.
// The pop-up (src/scripts/exit-offer.ts) asks for it before it shows, so it never promises a price the server
// will not give. 503 while the offer is off. How it works and how to turn it on or off: netlify/lib/exit-offer.mjs.
import { issueOffer } from '../lib/exit-offer.mjs';

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  const offer = issueOffer();
  return offer ? json(200, offer) : json(503, { error: 'off' });
};

export const config = { path: '/api/offer' };
