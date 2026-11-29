import {getStore} from '@netlify/blobs';
import {ordersStore} from '../lib/orders.mjs';
import {notifyRevision} from '../lib/games.mjs';
import {sendRevisionEmail} from '../lib/notify.mjs';

export default async (_req, context) => {
  const store = getStore({name:ordersStore(context), consistency:'strong'});
  for await (const page of store.list({prefix:'games/', paginate:true})) {
    for (const blob of page.blobs) {
      const game = await store.get(blob.key, {type:'json'});
      if (game?.pending?.state === 'submitted' && !game.pending.notifiedAt) {
        try { await notifyRevision(store, game, sendRevisionEmail); }
        catch { console.error('Revision email retry failed', game.id); }
      }
    }
  }
};
export const config = {schedule:'*/5 * * * *'};
