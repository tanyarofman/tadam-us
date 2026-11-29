import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createComplimentaryHandler } from '../netlify/functions/complimentary-order.mjs';
import { customerEmailText, customerEmailHtml, orderEmailText } from '../netlify/lib/notify.mjs';
const token = 'a-valid-owner-token-123456789';
const id = 'TD-COMPTEST';
const hash = createHash('sha256').update(token).digest('hex');
const req = (changes={}) => new Request('https://example.com/api/complimentary-order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId:id,token,...changes})});
function setup(overrides={}, options={}) {
  let data = {'order-id':id,status:'awaiting-payment',email:'leibov@gmail.com',tokenHash:hash,package:'vip',photos:[{field:'host-photo',type:'image/jpeg',name:'host.jpg'}],...overrides}, etag=1;
  const calls={team:0,customer:0,writes:0};
  const store={
    async getWithMetadata(){return {data:structuredClone(data),etag:String(etag)}},
    async get(){return new Uint8Array([1,2,3]).buffer},
    async setJSON(_key,value,condition){ if(condition.onlyIfMatch!==String(etag)) return {modified:false}; data=structuredClone(value); calls.writes++;return {modified:true,etag:String(++etag)}; },
  };
  const handler=createComplimentaryHandler({storeFor:()=>store,team:async(order,photos)=>{calls.team++; assert.equal(order.paid,'0.00 USD (complimentary)');assert.equal(photos.length,1);return {ok:!options.failTeam}},customer:async()=>{calls.customer++;return {ok:true}}});
  return {handler,calls,data:()=>data};
}
test('email exemption marks paid with zero-charge provenance, attachments and idempotent notifications',async()=>{
  const f=setup({email:'LEIBOV@gmail.com'});
  assert.equal((await f.handler(req(),{deploy:{context:'production'}})).status,200);
  assert.equal(f.data().status,'paid'); assert.equal(f.data().paymentSource,'complimentary-email-exemption');
  assert.match(f.data().transaction,/^complimentary:/); assert.ok(f.data().complimentaryNotificationsAt);
  assert.equal((await f.handler(req(),{})).status,200); assert.equal(f.calls.team,1);assert.equal(f.calls.customer,1);
});
test('server rejects a different stored email or a different browser token',async()=>{
  for(const [overrides,body] of [[{email:'someone@example.com'},{}],[{email:'leibov@gmail.com'},{token:'another-owner-token-123456789'}]]){
    const f=setup(overrides); assert.equal((await f.handler(req(body),{})).status,403); assert.equal(f.calls.writes,0);
  }
});
test('cannot override real paid or review-required orders',async()=>{
  for(const status of ['paid','needs-review']){const f=setup({status});assert.equal((await f.handler(req(),{})).status,409);assert.equal(f.calls.writes,0);}
});
test('notification failure can be retried without collecting payment or creating another order',async()=>{
  const options={failTeam:true},f=setup({},options);
  assert.equal((await f.handler(req(),{})).status,502);assert.equal(f.data().status,'paid');assert.equal(f.calls.customer,0);
  options.failTeam=false; assert.equal((await f.handler(req(),{})).status,200); assert.equal(f.calls.customer,1);
});
test('rejects cross-origin requests, malformed JSON and unsupported methods',async()=>{
  const f=setup();
  assert.equal((await f.handler(new Request('https://example.com/api/complimentary-order'),{})).status,405);
  assert.equal((await f.handler(new Request('https://example.com/api/complimentary-order',{method:'POST',body:'broken'}),{})).status,400);
  const cross=req();cross.headers.set('origin','https://other.example');assert.equal((await f.handler(cross,{})).status,403);
  assert.equal(f.calls.writes,0);
});
test('complimentary emails do not claim a charge or a Paddle receipt',()=>{
  const order={status:'paid',paymentSource:'complimentary-email-exemption','order-id':id,'game-title':'Alex Birthday Party Quiz!',package:'basic'};
  for(const text of [customerEmailText(order),customerEmailHtml(order)]){assert.match(text,/complimentary/i);assert.doesNotMatch(text,/received your payment|receipt comes separately|PADDLE.NET/);}
  assert.match(orderEmailText(order),/No payment was collected/);
});
