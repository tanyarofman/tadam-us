// Owner-requested email-only exemption. This is deliberately NOT authenticated identity.
// Anyone entering the allowed address can use it; retain explicit provenance and a zero charge.
import { createHash, timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { ORDER_FIELDS, ORDER_ID, ordersStore } from '../lib/orders.mjs';
import { sendOrderEmail, sendCustomerEmail } from '../lib/notify.mjs';

const ALLOWED_EMAIL = 'leibov@gmail.com';
const json = (status, value) => new Response(JSON.stringify(value), {status, headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const hash = value => createHash('sha256').update(value).digest('hex');
function owns(order, token) {
  const expected = Buffer.from(order.tokenHash || '', 'hex');
  const actual = Buffer.from(hash(token), 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
async function notifyTeam(order, photos, origin) {
  if (process.env.RESEND_API_KEY) return sendOrderEmail(order, photos);
  const form = new FormData();
  form.set('form-name','order');
  for (const key of [...ORDER_FIELDS,'status','paid','transaction']) form.set(key,String(order[key] ?? ''));
  for (const photo of photos) form.append(photo.field,new Blob([photo.bytes],{type:photo.type}),photo.name);
  const res = await fetch(`${origin}/`,{method:'POST',body:form});
  return {ok:res.ok};
}

export function createComplimentaryHandler({
  storeFor = context => getStore({name:ordersStore(context),consistency:'strong'}),
  team = notifyTeam,
  customer = order => process.env.RESEND_API_KEY ? sendCustomerEmail(order) : Promise.resolve({ok:true}),
  now = () => new Date().toISOString(),
} = {}) {
  return async (req, context) => {
    if (req.method !== 'POST') return json(405,{error:'method'});
    const origin = new URL(req.url).origin;
    if (req.headers.get('origin') && req.headers.get('origin') !== origin) return json(403,{error:'origin'});
    let body;
    try { body = await req.json(); } catch { return json(400,{error:'body'}); }
    if (!ORDER_ID.test(body?.orderId || '') || typeof body.token !== 'string' || !/^[A-Za-z0-9-]{20,64}$/.test(body.token)) return json(400,{error:'order'});
    try {
      const store = storeFor(context);
      const key = `${body.orderId}/order.json`;
      let record = await store.getWithMetadata(key,{type:'json'});
      if (!record || !owns(record.data,body.token) || String(record.data.email).trim().toLowerCase() !== ALLOWED_EMAIL) return json(403,{error:'not-eligible'});
      if (record.data.status === 'awaiting-payment') {
        const time = now();
        const paid = {...record.data,status:'paid',paymentSource:'complimentary-email-exemption',paid:'0.00 USD (complimentary)',transaction:`complimentary:${body.orderId}`,paidAt:time,updatedAt:time};
        // Conditional write prevents a stale request from replacing a newer order/payment.
        if (!record.etag) return json(503,{error:'storage'});
        const saved = await store.setJSON(key,paid,{onlyIfMatch:record.etag});
        if (!saved.modified) return json(409,{error:'retry'});
        record = {data:paid,etag:saved.etag};
      } else if (record.data.status !== 'paid' || record.data.paymentSource !== 'complimentary-email-exemption') {
        return json(409,{error:'already-processed'});
      }
      const order = record.data;
      if (!order.complimentaryNotificationsAt) {
        const photos = [];
        for (const photo of order.photos || []) {
          const bytes = await store.get(`${body.orderId}/${photo.field}`,{type:'arrayBuffer'});
          if (bytes) photos.push({...photo,bytes});
        }
        // Existing Resend idempotency keys make retrying safe if the response was lost.
        if (!(await team(order,photos,origin)).ok) return json(502,{error:'notify'});
        if (!(await customer(order)).ok) return json(502,{error:'confirmation'});
        if (!record.etag) return json(503,{error:'storage'});
        await store.setJSON(key,{...order,complimentaryNotificationsAt:now()},{onlyIfMatch:record.etag});
      }
      return json(200,{ok:true,orderId:body.orderId});
    } catch {
      return json(503,{error:'unavailable'});
    }
  };
}
export default createComplimentaryHandler();
export const config = {path:'/api/complimentary-order'};
