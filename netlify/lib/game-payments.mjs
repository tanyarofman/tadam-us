import { fail } from './games.mjs';
import { EXTRA_UPDATE, EXTRA_QUESTION } from '../../shared/game-rules.mjs';

export function paddleApi(env = process.env, request = fetch) {
  return async (path, body, method = 'POST') => {
    if (!env.PADDLE_API_KEY) throw fail(503, 'Payment setup is not ready. Your changes are saved in this browser. Please contact hey@tadamevents.com.');
    const origin = env.PUBLIC_PADDLE_ENV === 'production' ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com';
    const response = await request(`${origin}${path}`, {method, headers:{Authorization:`Bearer ${env.PADDLE_API_KEY}`, 'Content-Type':'application/json'}, body:body ? JSON.stringify(body) : undefined, signal:AbortSignal.timeout(20000)});
    if (!response.ok) throw fail(502, 'Could not open or cancel checkout. Please try again.');
    return (await response.json()).data;
  };
}
const PRODUCT_ENV = {basic:'PADDLE_GAME_PRODUCT_ID_BASIC', vip:'PADDLE_GAME_PRODUCT_ID_VIP'};
/** The Paddle product the customer bought (Basic or VIP game), so extras are charged under the same product. */
export const gameProductId = (pkg, env = process.env) => {
  const id = env[PRODUCT_ENV[pkg]] || '';
  return /^pro_[a-z0-9]{26}$/.test(id) ? id : null;
};
export const paidGameUpdatesEnabled = (env = process.env) => env.PADDLE_GAME_UPDATES_ENABLED === 'true' && Boolean(env.PADDLE_API_KEY) && Object.keys(PRODUCT_ENV).every(pkg => gameProductId(pkg, env));

export function gameCheckout(env = process.env, request = fetch) {
  const api = paddleApi(env, request);
  return {
    enabled: paidGameUpdatesEnabled(env),
    async create(game, revision) {
      if (!paidGameUpdatesEnabled(env)) throw fail(503, 'Paid extras are not available yet. Your changes are saved; you can keep editing.');
      const productId = gameProductId(game.package, env);
      if (!productId) throw fail(503, 'Payment setup is not ready. Please contact hey@tadamevents.com.');
      const item = (name, amount, quantity) => ({quantity, price:{name, description:name, product_id:productId, unit_price:{amount:String(amount),currency_code:'USD'}, billing_cycle:null, tax_mode:'external', quantity:{minimum:quantity,maximum:quantity}}});
      const items = [];
      if (revision.quote.extraUpdate) items.push(item('Extra game update', EXTRA_UPDATE, 1));
      if (revision.quote.extraQuestions) items.push(item('Extra question slot', EXTRA_QUESTION, revision.quote.extraQuestions));
      const tx = await api('/transactions', {items, currency_code:'USD', collection_mode:'automatic', custom_data:{kind:'game-revision',gameId:game.id,revisionRequest:revision.id}});
      if (!/^txn_[a-z0-9]{26}$/.test(tx?.id || '')) throw fail(502, 'Checkout could not be created.');
      return tx.id;
    },
    async cancel(id) {
      if (!/^txn_[a-z0-9]{26}$/.test(id)) throw fail(400, 'Invalid checkout.');
      const tx = await api(`/transactions/${id}`, null, 'GET');
      if (tx.status === 'canceled') return;
      if (!['draft','ready'].includes(tx.status)) throw fail(409, 'Payment has already started. Please wait for confirmation.');
      await api(`/transactions/${id}`, {status:'canceled'}, 'PATCH');
    },
  };
}
