import test from 'node:test';
import assert from 'node:assert/strict';
import {createReadyService,readyEmailBody,sendReadyEmail} from '../netlify/lib/game-ready.mjs';
import {gameKey,hash} from '../netlify/lib/games.mjs';
import {memoryStore} from './helpers/memory-store.mjs';
const id='TD-READYTEST',token='b'.repeat(64),adminKey='a'.repeat(40),authorization=`Bearer ${adminKey}`;
async function setup(){
  const store=memoryStore(),calls=[],providerIds=new Map();let fail=false,date=new Date('2026-11-30T10:00:00Z');
  await store.setJSON(`${id}/order.json`,{status:'paid',package:'vip',email:'buyer@example.com'});
  await store.setJSON(gameKey(id),{id,email:'buyer@example.com',ownerHash:hash(token),revision:2,publishedAt:date.toISOString(),hostCode:'H'+'a'.repeat(13),guestCode:'P'+'b'.repeat(8),script:{title:'Alex Birthday Quiz!'},updatesUsed:1});
  const service=createReadyService({store,adminKey,now:()=>date,send:async record=>{calls.push(structuredClone(record));if(!fail&&!providerIds.has(record.idempotencyKey))providerIds.set(record.idempotencyKey,`email-${providerIds.size+1}`);return {ok:!fail,id:fail?undefined:providerIds.get(record.idempotencyKey)}}});
  return {store,calls,service,body:{id,token,revision:2},failure:value=>fail=value,advance:()=>date=new Date(+date+24*60*60*1000)};
}
test('ready email requires admin, owner key and exact published revision',async()=>{
  const f=await setup();
  for(const [body,auth,status] of [[f.body,'',403],[{...f.body,token:'wrong'},authorization,403],[{...f.body,revision:1},authorization,409]])await assert.rejects(f.service(body,auth),e=>e.status===status);
  assert.equal(f.calls.length,0);
});
test('drafts, pending revisions, retired games and mismatched order email cannot be sent',async()=>{
  for(const change of [{draftOnly:true},{publishedAt:null},{pending:{state:'submitted'}},{retiredAt:'now'},{email:'other@example.com'}]){
    const f=await setup(),game=await f.store.get(gameKey(id));await f.store.setJSON(gameKey(id),{...game,...change});
    await assert.rejects(f.service(f.body,authorization));assert.equal(f.calls.length,0);
  }
});
test('explicit ready send stores a receipt, preserves edits, and retries do not resend',async()=>{
  const f=await setup(),first=await f.service(f.body,authorization),second=await f.service(f.body,authorization);
  assert.deepEqual(first,second);assert.equal(f.calls.length,1);
  assert.equal(f.calls[0].deliveryLink,`https://tadamevents.com/game/${id}#${token}`);
  const game=await f.store.get(gameKey(id));assert.equal(game.updatesUsed,1);assert.equal(game.preparation.customerNotificationSent,true);assert.equal(game.preparation.customerNotification.id,'email-1');
});
test('failed sends reuse identical message and idempotency key; uncertain older attempts are blocked',async()=>{
  const f=await setup();f.failure(true);await assert.rejects(f.service(f.body,authorization),e=>e.status===502);
  assert.equal((await f.store.get(gameKey(id))).preparation,undefined);
  f.failure(false);await f.service(f.body,authorization);assert.deepEqual(f.calls[0],f.calls[1]);
  const old=await setup();old.failure(true);await assert.rejects(old.service(old.body,authorization));old.advance();old.failure(false);await assert.rejects(old.service(old.body,authorization),e=>e.status===409);assert.equal(old.calls.length,1);
});
test('legacy manually emailed game is not sent again',async()=>{
  const f=await setup(),game=await f.store.get(gameKey(id));game.preparation={customerNotificationSent:true};await f.store.setJSON(gameKey(id),game);
  await assert.rejects(f.service(f.body,authorization),e=>e.status===409);assert.equal(f.calls.length,0);
});
test('ready template escapes title, carries one private link and server send records provider ID',async()=>{
  const record={gameId:id,package:'vip',email:'buyer@example.com',title:'<b>Alex</b>',deliveryLink:`https://tadamevents.com/game/${id}#${token}`,idempotencyKey:'ready-test'};
  const message=readyEmailBody(record,{});assert.match(message.html,/&lt;b&gt;Alex/);assert.doesNotMatch(message.html,/<b>Alex/);assert.equal(message.html.split(`href="${record.deliveryLink}"`).length-1,1);assert.match(message.text,/QR code/);assert.match(message.html,/VIP/);assert.match(message.html,/font-family:'Almoni'/);assert.match(message.html,/class="card"/);
  const original=globalThis.fetch;try{
    globalThis.fetch=async(url,options)=>{assert.equal(url,'https://api.resend.com/emails');assert.equal(options.headers['Idempotency-Key'],'ready-test');assert.deepEqual(JSON.parse(options.body),message);return Response.json({id:'provider-123'});};
    assert.deepEqual(await sendReadyEmail({...record,message},{RESEND_API_KEY:'test'}),{ok:true,id:'provider-123',status:200});
  }finally{globalThis.fetch=original;}
});
test('explicit resend keeps the original receipt and sends once under a new stable ID',async()=>{
  const f=await setup(),original=await f.service(f.body,authorization);f.advance();
  const body={...f.body,resendId:'updated-design-20261130',resendReason:'Owner requested matching the payment email and sending again.'};
  await assert.rejects(f.service(body,''),e=>e.status===403);
  const resent=await f.service(body,authorization);assert.notEqual(resent.id,original.id);
  assert.deepEqual(await f.service(body,authorization),resent);assert.equal(f.calls.length,2);
  assert.notEqual(f.calls[0].idempotencyKey,f.calls[1].idempotencyKey);
  assert.equal(f.calls[1].resendOf,original.id);
  assert.equal((await f.store.get(`game-ready/${id}/2.json`)).id,original.id);
  await f.service(f.body,authorization);
  const game=await f.store.get(gameKey(id));assert.equal(game.preparation.customerNotification.id,resent.id);assert.equal(game.updatesUsed,1);
});
test('resend requires a valid stable ID, reason, and an already sent original',async()=>{
  const f=await setup();
  for(const fields of [{resendId:'bad'},{resendId:'valid-resend-id',resendReason:''},{resendId:'../invalid-path',resendReason:'Owner request'}])await assert.rejects(f.service({...f.body,...fields},authorization),e=>e.status===400);
  await assert.rejects(f.service({...f.body,resendId:'valid-resend-id',resendReason:'Owner request'},authorization),e=>e.status===409);assert.equal(f.calls.length,0);
});
