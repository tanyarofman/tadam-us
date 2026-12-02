import test from 'node:test';
import assert from 'node:assert/strict';
import {classify, merge, mayStore, describe} from '../src/lib/attribution.ts';
import order from '../netlify/functions/order.mjs';
import {ORDER_FIELDS} from '../netlify/lib/orders.mjs';
import {orderEmailText} from '../netlify/lib/notify.mjs';

const H='tadamevents.com', D=new Date('2026-12-02T10:00:00Z');
const at=(path,ref='')=>classify(`https://tadamevents.com${path}`,ref,H,D);

test('classifies search, AI, social, referral, utm and direct entries',()=>{
  assert.deepEqual(at('/blog/60th-birthday-party-ideas/','https://www.google.com/'),{s:'google',m:'organic',l:'/blog/60th-birthday-party-ideas/',t:'2026-12-02'});
  assert.equal(at('/','https://www.google.co.uk/').s,'google');
  assert.equal(at('/','https://www.bing.com/search?q=x').s,'bing');
  assert.deepEqual([at('/','https://gemini.google.com/app').s,at('/','https://gemini.google.com/app').m],['gemini.google.com','ai']);
  assert.equal(at('/','https://chatgpt.com/').m,'ai');
  assert.equal(at('/','https://www.pinterest.com/pin/1').m,'social');
  assert.equal(at('/','https://some-blog.example/post').m,'referral');
  assert.deepEqual(at('/?utm_source=Pinterest&utm_medium=Social&utm_campaign=Xmas','https://www.google.com/'),{s:'pinterest',m:'social',c:'xmas',l:'/',t:'2026-12-02'});
  assert.equal(at('/').s,'(direct)');
  assert.equal(at('/create/','https://tadamevents.com/blog/x/'),null,'a click inside the site is not a new entry');
  assert.equal(at('/create/','https://www.tadamevents.com/'),null);
  assert.equal(at('/','not a url').s,'(direct)');
});

test('first touch stays, last touch ignores later direct visits',()=>{
  const g=at('/blog/a/','https://www.google.com/'), d=at('/'), p=at('/blog/b/','https://pinterest.com/');
  let s=merge({},g); s=merge(s,d); assert.deepEqual(s,{first:g,last:g});
  s=merge(s,p); assert.deepEqual(s,{first:g,last:p});
  assert.deepEqual(merge({},d),{first:d,last:d});
  assert.deepEqual(merge(s,null),s);
});

test('storage follows the cookie banner rule',()=>{
  assert.equal(mayStore(null,'America/New_York'),true);
  assert.equal(mayStore(null,'Europe/London'),false);
  assert.equal(mayStore('granted','Europe/London'),true);
  assert.equal(mayStore('denied','America/Chicago'),false);
});

test('describe gives one readable line',()=>{
  const g=at('/blog/a/','https://www.google.com/'), p=at('/blog/b/','https://pinterest.com/');
  assert.equal(describe({first:g,last:g}),'first: google / organic, landed on /blog/a/, 2026-12-02');
  assert.match(describe({first:g,last:p}),/ \| last: pinterest\.com \/ social, landed on \/blog\/b\//);
  assert.equal(describe({}),'unknown');
  assert.equal(describe({},false),'unknown (no cookie consent)');
});

test('the order keeps the source and the team email shows it',async()=>{
  assert.ok(ORDER_FIELDS.includes('source'));
  assert.match(orderEmailText({source:'first: google / organic, landed on /blog/a/, 2026-12-02'}),/^Source: first: google \/ organic/m);
  const fd=new FormData();
  for(const [k,v] of Object.entries({'order-id':'TD-TEST124',email:'test@example.com',package:'basic',token:'a-valid-test-token-123456789','brief-json':JSON.stringify({questionCount:9,host:'ido'}),source:'x'.repeat(900)})) fd.set(k,v);
  // a Basic order with 9 questions is refused before anything is stored; this only checks the field is accepted
  const res=await order(new Request('http://localhost/api/order',{method:'POST',body:fd}),{});
  assert.equal((await res.json()).error,'vip-required');
});
