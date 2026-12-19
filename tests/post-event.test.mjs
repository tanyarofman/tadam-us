import {test} from 'node:test';
import assert from 'node:assert/strict';
import {memoryStore} from './helpers/memory-store.mjs';
import {runPostEvent,skipReason,postEventHtml,postEventText,eventDay} from '../netlify/lib/post-event.mjs';

const on={POST_EVENT_EMAIL_ENABLED:'true'};
const now=new Date('2027-02-11T15:00:00Z');
const order=(o={})=>({'order-id':'TD-AAAA1','status':'paid',email:'a@example.com','event-date':'2027-02-10','game-title':'Emma 40',paidAt:'2027-01-20T10:00:00Z',...o});
function storeWith(orders){const s=memoryStore();for(const o of orders)s.values.set(`${o['order-id']}/order.json`,{data:o,etag:'x'});
  s.list=async function*(){yield{blobs:[...s.values.keys()].map(key=>({key}))}};return s}

test('sends once, one day after the event, and records it',async()=>{
  const s=storeWith([order()]);const sent=[];const send=async o=>{sent.push(o.email);return{ok:true}};
  assert.equal((await runPostEvent({store:s,send,now,env:on})).sent,1);
  assert.equal((await runPostEvent({store:s,send,now,env:on})).sent,0);
  assert.equal(sent.length,1);assert.ok(s.values.get('TD-AAAA1/post-event.json').data.sentAt);
});
test('off switch: nothing is sent unless the variable is exactly "true"',async()=>{
  for(const env of [{},{POST_EVENT_EMAIL_ENABLED:'1'},{POST_EVENT_EMAIL_ENABLED:'false'}]){
    const r=await runPostEvent({store:storeWith([order()]),send:async()=>assert.fail('sent'),now,env});assert.equal(r.disabled,true);}
});
test('skips complimentary, unpaid, test-like, too early and too late orders',()=>{
  assert.equal(skipReason(order({paymentSource:'complimentary-email-exemption'}),now),'complimentary');
  assert.equal(skipReason(order({status:'awaiting-payment'}),now),'not-paid');
  assert.equal(skipReason(order({status:'needs-review'}),now),'not-paid');
  assert.equal(skipReason(order({email:''}),now),'no-email');
  assert.equal(skipReason(order({'event-date':'2027-02-11'}),now),'too-early');
  assert.equal(skipReason(order({'event-date':'2027-01-01'}),now),'too-late');
  assert.equal(skipReason(order(),now),'');
});
test('falls back to payment date plus 14 days when there is no event date',()=>{
  const o=order({'event-date':''});assert.equal(eventDay(o).source,'paid-at');
  assert.equal(skipReason(o,new Date('2027-02-04T15:00:00Z')),'');
  assert.equal(skipReason(o,new Date('2027-01-25T15:00:00Z')),'too-early');
  assert.equal(skipReason(order({'event-date':'',paidAt:''}),now),'no-date');
});
test('a failed send releases the claim so the next run retries',async()=>{
  const s=storeWith([order()]);let ok=false;const send=async()=>({ok,status:500,error:'x'});
  assert.equal((await runPostEvent({store:s,send,now,env:on})).failed,1);
  assert.equal(s.values.has('TD-AAAA1/post-event.json'),false);
  ok=true;assert.equal((await runPostEvent({store:s,send,now,env:on})).sent,1);
});
test('an existing claim blocks a second send',async()=>{
  const s=storeWith([order()]);s.values.set('TD-AAAA1/post-event.json',{data:{claimedAt:'x'},etag:'y'});
  assert.equal((await runPostEvent({store:s,send:async()=>assert.fail('sent'),now,env:on})).skipped.already,1);
});
test('email copy: escaped, no dashes, no prices, no invented reviews, consent stated',()=>{
  const html=postEventHtml(order({'game-title':'<b>Emma</b>'}));const text=postEventText(order());
  assert.match(html,/&lt;b&gt;Emma/);assert.doesNotMatch(html,/<b>Emma/);
  for(const t of [html,text]){assert.doesNotMatch(t,/[–—]/);assert.doesNotMatch(t,/\$\d/);assert.match(t,/without asking you first|only use it if you tell us/);}
  assert.match(html,/mailto:hey@tadamevents\.com\?subject=/);
  assert.doesNotMatch(html,/referral|discount|code/i);
});
