import test from 'node:test';
import assert from 'node:assert/strict';
import order from '../netlify/functions/order.mjs';
import {gameTitle, ordinal, EVENTS, SHAPES, birthdayAbout} from '../src/content/create.ts';
const request = (brief, pkg='basic', attachments={}) => {
  const fd=new FormData();
  for(const [k,v] of Object.entries({'order-id':'TD-TEST123',email:'test@example.com',package:pkg,token:'a-valid-test-token-123456789','brief-json':JSON.stringify(brief)})) fd.set(k,v);
  for(const [k,v] of Object.entries(attachments)) fd.set(k,v);
  return new Request('http://localhost/api/order',{method:'POST',body:fd});
};
test('titles use event details and English age endings',()=>{
  assert.equal(ordinal('11'),'11th'); assert.equal(ordinal('22'),'22nd'); assert.equal(ordinal('113'),'113th');
  assert.equal(gameTitle('bar-bat','Alex','12'),"Alex's Bat Mitzvah Party Quiz!");
  assert.equal(gameTitle('bar-bat','Alex','13'),"Alex's Bar Mitzvah Party Quiz!");
  assert.equal(gameTitle('bachelor','Alex','Sam'),'Alex and Sam Are Getting Married Party Quiz!');
  assert.equal(gameTitle('family','The Miller family','Thanksgiving'),"The Miller family's Thanksgiving Quiz!");
  for(const event of EVENTS) {
    const prompts=event.override?.prompts || SHAPES[event.shape].prompts;
    assert.equal(prompts.length,5,event.id); assert.ok(prompts.every(p=>p?.label && p?.hint && p?.placeholder),event.id);
  }
});
test('server rejects Basic for extra questions or a custom host',async()=>{
  for(const brief of [{questionCount:9,host:'ido'},{questionCount:8,host:'custom'}]) {
    const res=await order(request(brief),{}); assert.equal(res.status,400); assert.equal((await res.json()).error,'vip-required');
  }
});
test('server validates question count and custom media before storing',async()=>{
  for(const count of [0,1,7,13,8.5,'8']) assert.equal((await order(request({questionCount:count,host:'ido'}),{})).status,400);
  let res=await order(request({questionCount:8,host:'custom'},'vip'),{}); assert.equal((await res.json()).error,'host-photo');
  res=await order(request({questionCount:8,host:'custom'},'vip',{'host-photo':new Blob(['not an image'],{type:'image/png'})}),{}); assert.equal((await res.json()).error,'host-photo');
  res=await order(request({questionCount:8,host:'custom'},'vip',{'host-photo':new Blob([new Uint8Array([255,216,255,0])]),'host-voice':new Blob(['not audio'])}),{}); assert.equal((await res.json()).error,'host-voice');
});

test('birthday prompts cover age boundaries and omitted ages', () => {
  for (const age of ['8', '17']) assert.match(birthdayAbout(age).hint, /school/);
  for (const age of ['18', '23']) assert.match(birthdayAbout(age).hint, /major/);
  for (const age of ['24', '60']) assert.match(birthdayAbout(age).hint, /title\/position/);
  for (const age of ['', 'unknown']) assert.match(birthdayAbout(age).hint, /study or do for a living/);
  assert.match(birthdayAbout('12').placeholder, /School/);
  assert.match(birthdayAbout('18').placeholder, /majors/);
  assert.match(birthdayAbout('24').placeholder, /designer/);
});

test('server rejects more than three event photos', async () => {
  const res = await order(request({questionCount:8,host:'ido'},'basic',{'photo-4':new Blob(['photo'])}),{});
  assert.equal(res.status,400);
  assert.equal((await res.json()).error,'photo-limit');
});
