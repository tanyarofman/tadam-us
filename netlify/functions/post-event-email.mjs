import {getStore} from '@netlify/blobs';
import {ordersStore} from '../lib/orders.mjs';
import {runPostEvent} from '../lib/post-event.mjs';

// Daily. Sends nothing unless POST_EVENT_EMAIL_ENABLED=true. Only the production store is ever mailed: preview
// deploys use the separate "orders-test" store, which this function skips.
export default async (_req, context) => {
  if (ordersStore(context) !== 'orders') return;
  const store = getStore({name: 'orders', consistency: 'strong'});
  const result = await runPostEvent({store, log: console.error});
  console.log('post-event-email', JSON.stringify(result));
};
export const config = {schedule: '0 15 * * *'};
