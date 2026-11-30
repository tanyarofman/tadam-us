import test from 'node:test';
import assert from 'node:assert/strict';
import {quoteUpdate,validateScript,SCRIPT_LIMITS} from '../shared/game-rules.mjs';
import {createGameService,acceptRevisionPayment,gameKey} from '../netlify/lib/games.mjs';
import {gameCheckout} from '../netlify/lib/game-payments.mjs';
import {sendRevisionEmail} from '../netlify/lib/notify.mjs';
import {memoryStore} from './helpers/memory-store.mjs';
const id='TD-TESTGAME',adminKey='a'.repeat(40),hostCode='H'+'a'.repeat(13),guestCode='P'+'b'.repeat(8);
const script=(count=8)=>({title:'Alex Birthday Party Quiz!',opening:'Welcome to the party!',ending:'Thank you for playing!',questions:Array.from({length:count},(_,i)=>({id:`q${i}`,type:'text',question:`What is Alex’s favorite number ${i}?`,options:['One','Two','Three','Four'],correct:1,reveal:'Alex likes two.',transition:'Next question!'}))});
const txId='txn_'+'a'.repeat(26);
async function setup(pkg='basic',options={}){
 const store=memoryStore(),calls={send:0,checkouts:0,cancel:0};
 await store.setJSON(`${id}/order.json`,{status:'paid',package:pkg,email:'customer@example.com'});
 const send=async()=>{calls.send++;return{ok:!options.failEmail}};
 const service=createGameService({store,orders:store,adminKey,verifyPublished:async()=>{},paidUpdatesAvailable:options.paidUpdatesAvailable??true,send,checkout:async()=>{calls.checkouts++;return txId},cancelCheckout:async()=>{calls.cancel++}});
 const publish=await service({id,action:'publish',script:script(pkg==='basic'?8:12),hostCode,guestCode},`Bearer ${adminKey}`);
 const token=publish.deliveryLink.split('#')[1];
 const call=(action,body={})=>service({id,token,action,...body});
 return{store,calls,send,call,service,publish,token};
}
const transaction=(request,extras=0,update=false)=>({id:txId,currency_code:'USD',custom_data:{kind:'game-revision',gameId:id,revisionRequest:request},items:[...(update?[{quantity:1,price:{unit_price:{amount:'1900',currency_code:'USD'},billing_cycle:null}}]:[]),...(extras?[{quantity:extras,price:{unit_price:{amount:'900',currency_code:'USD'},billing_cycle:null}}]:[])],details:{totals:{discount:'0'}}});
test('pricing combines exhausted edits with only new permanent question slots',()=>{
 assert.deepEqual(quoteUpdate({package:'basic',updatesUsed:2,extraQuestionSlots:0},10),{extraQuestions:2,extraUpdate:true,questionCents:1800,updateCents:1900,totalCents:3700});
 assert.equal(quoteUpdate({package:'vip',updatesUsed:3,extraQuestionSlots:2},14).totalCents,0);
 assert.equal(quoteUpdate({package:'vip',updatesUsed:4,extraQuestionSlots:2},15).totalCents,2800);
 assert.equal(quoteUpdate({package:'basic',updatesUsed:1,extraQuestionSlots:3},8).totalCents,0);
 assert.equal(quoteUpdate({package:'basic',updatesUsed:1,extraQuestionSlots:3},11).totalCents,0);
});
test('one private delivery link; public participants cannot retrieve answers or editor access',async()=>{
 const f=await setup();assert.match(f.publish.deliveryLink,/^https:\/\/tadamevents.com\/game\/TD-TESTGAME#[a-f0-9]{64}$/);
 assert.deepEqual(await f.service({id,action:'play'}),{path:`/play/${guestCode}`});
 await assert.rejects(f.service({id,action:'get'}),e=>e.status===403);
 await assert.rejects(f.service({id,action:'host',token:'wrong'}),e=>e.status===403);
 const game=await f.call('get');assert.deepEqual(await f.service({id,action:'host',token:game.hostToken}),{path:`/host/${hostCode}`});
 await assert.rejects(f.service({id,action:'get',token:game.hostToken}),e=>e.status===403);
 assert.equal(f.calls.send,0);
});
test('free request spends once, survives failed email and does not alter the published script',async()=>{
 const options={failEmail:true},f=await setup('basic',options),changed=script();changed.title='Updated game title';
 const quote=await f.call('quote',{script:changed,revision:1});assert.equal(quote.quote.totalCents,0);
 await assert.rejects(f.call('submit',{request:quote.request}),e=>e.status===502);
 let game=await f.call('get');assert.equal(game.updatesUsed,1);assert.equal(game.script.title,'Alex Birthday Party Quiz!');assert.equal(game.pending.script.title,changed.title);
 options.failEmail=false;await f.call('submit',{request:quote.request});await f.call('submit',{request:quote.request});
 game=await f.call('get');assert.equal(game.updatesUsed,1);assert.equal(f.calls.send,2);assert.equal(f.calls.checkouts,0);
});
test('paid extra slots are credited once after verified matching payment and persist across published revisions',async()=>{
 const f=await setup(),quote=await f.call('quote',{script:script(10),revision:1});assert.equal(quote.quote.totalCents,1800);
 assert.deepEqual(await f.call('submit',{request:quote.request}),{transactionId:txId});
 assert.deepEqual(await f.call('submit',{request:quote.request}),{transactionId:txId});assert.equal(f.calls.checkouts,1);
 assert.equal((await f.call('get')).updatesUsed,0);
 const tx=transaction(quote.request,2);await acceptRevisionPayment(f.store,tx,f.send);await acceptRevisionPayment(f.store,tx,f.send);
 let game=await f.call('get');assert.equal(game.extraQuestionSlots,2);assert.equal(game.updatesUsed,1);assert.equal(f.calls.send,1);
 await f.service({id,action:'publish',requestId:quote.request,script:script(10),hostCode,guestCode},`Bearer ${adminKey}`);
 assert.equal((await f.service({id,action:'publish',requestId:quote.request,script:script(10),hostCode,guestCode},`Bearer ${adminKey}`)).revision,2);
 await acceptRevisionPayment(f.store,tx,f.send);assert.equal(f.calls.send,1);
 game=await f.call('get');assert.equal(game.revision,2);assert.equal(game.pending,null);assert.equal(game.script.questions.length,10);
 const changed=script(10);changed.title='A new title';assert.equal((await f.call('quote',{script:changed,revision:2})).quote.totalCents,0);
});
test('tampered payment amount, ID, quantity, currency and discount never grant an edit',async()=>{
 for(const change of [tx=>tx.id='wrong',tx=>tx.items[0].quantity=1,tx=>tx.items[0].price.unit_price.amount='1',tx=>tx.currency_code='EUR',tx=>tx.discount_id='discount']){
  const f=await setup(),q=await f.call('quote',{script:script(10),revision:1});await f.call('submit',{request:q.request});const tx=transaction(q.request,2);change(tx);
  await assert.rejects(acceptRevisionPayment(f.store,tx,f.send),e=>e.status===409);assert.equal((await f.call('get')).updatesUsed,0);assert.equal(f.calls.send,0);
 }
});
test('concurrent submissions cannot spend twice; pending requests freeze the quote and can be canceled',async()=>{
 const f=await setup(),changed=script();changed.title='Changed';
 const q=await f.call('quote',{script:changed,revision:1});const results=await Promise.allSettled([f.call('submit',{request:q.request}),f.call('submit',{request:q.request})]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal((await f.call('get')).updatesUsed,1);
 await assert.rejects(f.call('cancel',{request:q.request}),e=>e.status===409);
 const g=await setup(),pending=await g.call('quote',{script:script(9),revision:1});await g.call('submit',{request:pending.request});
 await assert.rejects(g.call('quote',{script:script(11),revision:1}),e=>e.status===409);await g.call('cancel',{request:pending.request});assert.equal(g.calls.cancel,1);assert.equal((await g.call('get')).updatesUsed,0);
});
test('publishing requires admin and a paid order; manually retired games reject access',async()=>{
 const f=await setup();await assert.rejects(f.service({id,action:'publish',script:script(),hostCode,guestCode},'Bearer wrong'),e=>e.status===403);
 await f.store.setJSON(`${id}/order.json`,{status:'awaiting-payment',package:'basic'});
 await assert.rejects(f.service({id,action:'publish',script:script(),hostCode,guestCode},`Bearer ${adminKey}`),e=>e.status===409);
 const game=await f.store.get(gameKey(id));game.retiredAt='2026-11-29';await f.store.setJSON(gameKey(id),game);
 await assert.rejects(f.call('get'),e=>e.status===410);await assert.rejects(f.service({id,action:'play'}),e=>e.status===410);
});
test('scripts validate four choices, media, song URLs and measured character limits',()=>{
 const s=script(4);s.questions[1]={...s.questions[1],type:'media',mediaType:'video',mediaUrl:'https://example.com/clip.mp4'};s.questions[2]={...s.questions[2],type:'song',youtubeUrl:'https://youtu.be/abcdefghijk',startTime:23};s.questions[3]={...s.questions[3],type:'movie-ghost',imageUrl:'https://example.com/before.jpg',originalImageUrl:'https://example.com/after.jpg'};
 assert.equal(validateScript(s).questions[2].youtubeUrl,'https://www.youtube.com/watch?v=abcdefghijk');
 for(const mutate of [s=>s.title='x'.repeat(SCRIPT_LIMITS.title+1),s=>s.questions[0].correct=4,s=>s.questions[0].options[1]=s.questions[0].options[0],s=>s.questions[1].mediaUrl='javascript:alert(1)',s=>s.questions[2].startTime=-1,s=>s.questions[3].originalImageUrl='']){const invalid=structuredClone(s);mutate(invalid);assert.throws(()=>validateScript(invalid));}
});
test('server creates exact one-time Paddle items; unconfigured payments fail closed',async()=>{
 let payload;const payments=gameCheckout({PADDLE_GAME_UPDATES_ENABLED:'true',PADDLE_API_KEY:'test',PADDLE_GAME_PRODUCT_ID_BASIC:'pro_'+'b'.repeat(26),PADDLE_GAME_PRODUCT_ID_VIP:'pro_'+'v'.repeat(26)},async(_url,init)=>{payload=JSON.parse(init.body);return Response.json({data:{id:txId}})});
 await payments.create({id,package:'basic'},{id:'request',quote:{extraUpdate:true,extraQuestions:3}});
 assert.deepEqual(payload.items.map(i=>[i.price.unit_price.amount,i.quantity]),[['1900',1],['900',3]]);
 assert.ok(payload.items.every(i=>i.price.product_id==='pro_'+'b'.repeat(26)));
 await payments.create({id,package:'vip'},{id:'request',quote:{extraUpdate:true}});
 assert.equal(payload.items[0].price.product_id,'pro_'+'v'.repeat(26));
 await assert.rejects(payments.create({id,package:'unknown'},{id:'request',quote:{extraUpdate:true}}),e=>e.status===503);
 assert.equal(payload.items[0].price.billing_cycle,null);assert.equal(payload.custom_data.kind,'game-revision');
 await assert.rejects(gameCheckout({}).create({id},{quote:{}}),e=>e.status===503);
});
test('revision emails require configured delivery and never send a customer-ready message',async()=>{
 assert.equal((await sendRevisionEmail({}, {}, {})).ok,false);
});
test('manual registration retries preserve the saved key and preview origin',async()=>{
 const store=memoryStore();await store.setJSON(`${id}/order.json`,{status:'paid',package:'basic',email:'customer@example.com'});
 const service=createGameService({store,orders:store,adminKey,verifyPublished:async()=>{},siteOrigin:'https://preview.example.com'});
 const body={id,action:'publish',script:script(),hostCode,guestCode,deliveryToken:'b'.repeat(64)};
 const first=await service(body,`Bearer ${adminKey}`),retry=await service(body,`Bearer ${adminKey}`);
 assert.equal(first.deliveryLink,`https://preview.example.com/game/${id}#${body.deliveryToken}`);assert.deepEqual(retry,first);assert.equal((await store.get(gameKey(id))).revision,1);
 await assert.rejects(service({...body,deliveryToken:'c'.repeat(64)},`Bearer ${adminKey}`),e=>e.status===409);
});
test('publication authorization derives package and slots from the paid record, not the caller',async()=>{
 const f=await setup();const game=await f.store.get(gameKey(id));game.extraQuestionSlots=2;await f.store.setJSON(gameKey(id),game);
 const changed=script(10);changed.title='Review this';const q=await f.call('quote',{script:changed,revision:1});await f.call('submit',{request:q.request});
 const info=await f.service({id,action:'publication-info',requestId:q.request,script:changed,package:'vip',questionSlots:100},`Bearer ${adminKey}`);
 assert.equal(info.entitlement.package,'basic');assert.equal(info.entitlement.questionSlots,10);
 await assert.rejects(f.service({id,action:'publication-info',requestId:q.request,script:script(11)},`Bearer ${adminKey}`),e=>e.status===400);
});
test('passing the date does not retire a game; retirement remains manual',async()=>{
 const f=await setup(),game=await f.store.get(gameKey(id));game.expiresAt='2000-01-01';await f.store.setJSON(gameKey(id),game);assert.equal((await f.call('get')).id,id);
});
test('paid extras remain disabled while included updates work and drafts can be recovered',async()=>{
 const f=await setup('basic',{paidUpdatesAvailable:false});assert.equal((await f.call('get')).paidUpdatesAvailable,false);
 const q=await f.call('quote',{script:script(9),revision:1});
 await assert.rejects(f.call('submit',{request:q.request}),e=>e.status===503);assert.equal(f.calls.checkouts,0);assert.equal((await f.call('get')).updatesUsed,0);
 await f.call('cancel',{request:q.request});const changed=script();changed.title='Included update';const free=await f.call('quote',{script:changed,revision:1});await f.call('submit',{request:free.request});assert.equal((await f.call('get')).updatesUsed,1);assert.equal(f.calls.send,1);
 const disabled=gameCheckout({PADDLE_API_KEY:'configured',PADDLE_GAME_PRODUCT_ID_BASIC:'pro_'+'b'.repeat(26),PADDLE_GAME_PRODUCT_ID_VIP:'pro_'+'v'.repeat(26)},async()=>{throw new Error('Must not contact Paddle')});assert.equal(disabled.enabled,false);await assert.rejects(disabled.create({id},{quote:{extraQuestions:1}}),e=>e.status===503);
});

test('each submitted edit counts before production; canceling keeps the last request and stale editors cannot overwrite it',async()=>{
 const f=await setup(),one=script();one.title='First request';
 const first=await f.call('quote',{script:one,revision:1});await f.call('submit',{request:first.request});
 const base=await f.call('get'),two={...one,title:'Second request'};
 await assert.rejects(f.call('quote',{script:one,revision:1,editVersion:base.editVersion}),e=>e.status===400);
 await assert.rejects(f.call('quote',{script:two,revision:1}),e=>e.status===409);
 const quote=await f.call('quote',{script:two,revision:1,editVersion:base.editVersion});
 assert.equal((await f.call('get')).pending.id,first.request);
 assert.equal((await f.call('get')).updatesUsed,1);
 await f.call('cancel',{request:quote.request});
 assert.equal((await f.call('get')).pending.script.title,one.title);
 const second=await f.call('quote',{script:two,revision:1,editVersion:base.editVersion});
 const results=await Promise.allSettled([f.call('submit',{request:second.request}),f.call('submit',{request:second.request})]);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
 await f.call('submit',{request:second.request});await f.call('submit',{request:first.request});
 const game=await f.call('get');assert.equal(game.updatesUsed,2);assert.equal(game.pending.script.title,two.title);assert.equal(game.updateDraft,null);assert.equal(game.script.title,script().title);
 assert.equal((await f.store.get(`game-history/${id}/${first.request}.json`)).script.title,one.title);
 assert.equal(f.calls.send,2);
 await assert.rejects(f.call('quote',{script:{...two,title:'Stale'},revision:1,editVersion:base.editVersion}),e=>e.status===409);
 await assert.rejects(f.service({id,action:'publish',requestId:first.request,script:one,hostCode,guestCode},`Bearer ${adminKey}`),e=>e.status===409);
 const third=await f.call('quote',{script:{...two,title:'Third request'},revision:1,editVersion:game.editVersion});assert.equal(third.quote.totalCents,1900);
 await f.call('submit',{request:third.request});assert.equal((await f.call('get')).pending.id,second.request);
 await acceptRevisionPayment(f.store,transaction(third.request,0,true),f.send);await acceptRevisionPayment(f.store,transaction(third.request,0,true),f.send);
 assert.equal((await f.call('get')).updatesUsed,3);assert.equal((await f.call('get')).pending.id,third.request);assert.equal(f.calls.send,3);
});

test('publication can finish during a later quote; paid slots and old payment retries survive superseding requests',async()=>{
 const f=await setup(),one=script(9);const first=await f.call('quote',{script:one,revision:1});await f.call('submit',{request:first.request});const tx=transaction(first.request,1);await acceptRevisionPayment(f.store,tx,f.send);
 const base=await f.call('get'),two={...one,title:'Later changes'};
 const second=await f.call('quote',{script:two,revision:1,editVersion:base.editVersion});assert.equal(second.quote.totalCents,0);
 await f.service({id,action:'publish',requestId:first.request,script:one,hostCode,guestCode},`Bearer ${adminKey}`);
 assert.equal((await f.call('get')).updateDraft.id,second.request);
 await f.call('submit',{request:second.request});await acceptRevisionPayment(f.store,tx,f.send);
 const game=await f.call('get');assert.equal(game.revision,2);assert.equal(game.extraQuestionSlots,1);assert.equal(game.updatesUsed,2);assert.equal(game.pending.script.title,two.title);
});

test('legacy unpaid requests remain resumable and cancelable',async()=>{
 const f=await setup(),one=script();one.title='Legacy quote';const q=await f.call('quote',{script:one,revision:1});
 const old=await f.store.get(gameKey(id));old.pending=old.updateDraft;delete old.updateDraft;await f.store.setJSON(gameKey(id),old);
 const view=await f.call('get');assert.equal(view.pending,null);assert.equal(view.updateDraft.id,q.request);
 await f.call('submit',{request:q.request});assert.equal((await f.call('get')).updatesUsed,1);
});

test('first production promotes an editor-only draft while retaining its private link and edit credits',async()=>{
 const f=await setup('vip');const draft=await f.store.get(gameKey(id));Object.assign(draft,{draftOnly:true,status:'script-review',publishedAt:null,expiresAt:null,hostCode:null,guestCode:null});await f.store.setJSON(gameKey(id),draft);
 const next=script(12);next.title='Approved production';const q=await f.call('quote',{script:next,revision:1});await f.call('submit',{request:q.request});
 await f.service({id,action:'publish',requestId:q.request,script:next,hostCode,guestCode},`Bearer ${adminKey}`);
 const game=await f.store.get(gameKey(id));assert.equal(game.draftOnly,false);assert.equal(game.status,'published');assert.equal(game.ownerHash,draft.ownerHash);assert.equal(game.updatesUsed,1);assert.ok(Date.parse(game.expiresAt)>Date.parse(game.publishedAt));
});
