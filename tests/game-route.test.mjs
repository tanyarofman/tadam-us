import test from 'node:test';import assert from 'node:assert/strict';import handler from '../netlify/functions/game-route.mjs';
test('host and participant routes work with original Netlify request URLs and internal rewrites',async t=>{
 const paths=[];t.mock.method(globalThis,'fetch',async url=>{paths.push(String(url));return new Response('<html>Game</html>',{headers:{'Content-Type':'text/html'}})});
 for(const path of ['/host/TD-QATEST','/play/TD-QATEST','/.netlify/functions/game-route?role=host&id=TD-QATEST'])assert.equal((await handler(new Request('https://preview.example'+path))).status,200);
 assert.deepEqual(paths,Array(3).fill('https://preview.example/game-player/index.html'));
 assert.equal((await handler(new Request('https://preview.example/host/H1234567890123'))).status,200);assert.equal(paths.at(-1),'https://tadam.base44.app/host/H1234567890123');
 assert.equal((await handler(new Request('https://preview.example/play/b44-'+ 'a'.repeat(32)+'?demo=tom'))).status,200);assert.equal(paths.at(-1),'https://tadam.base44.app/play/b44-'+'a'.repeat(32)+'?demo=tom');
 assert.equal((await handler(new Request('https://preview.example/host/invalid'))).status,404);
});
