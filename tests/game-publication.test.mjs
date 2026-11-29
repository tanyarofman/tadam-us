import test from 'node:test';
import assert from 'node:assert/strict';
import {assertPublishedGame} from '../netlify/lib/game-publication.mjs';
test('registration rejects mismatched backend package, script, codes and question media',()=>{
 const entitlement={orderId:'TD-TEST',package:'basic',questionSlots:8,scriptHash:'a'.repeat(64)};
 const q={id:'q1',type:'media',mediaType:'video',question:'Who is here?',options:['A','B','C','D'],correct:0};
 const publication={guestCode:'P12345678',entitlement,script:{title:'Test game',questions:[q]}};
 const result={guestCode:publication.guestCode,content:{title:'Test game',entitlement,rounds:[{...q,kind:'video-choice',questionVideoClip:{url:'https://example.com/video.mp4',durationMs:2000}}]}};
 assert.doesNotThrow(()=>assertPublishedGame(result,publication));
 for(const mutate of [r=>r.content.entitlement.package='vip',r=>r.content.entitlement.scriptHash='b'.repeat(64),r=>r.guestCode='Pwrong',r=>r.content.rounds[0].correct=2,r=>r.content.rounds[0].questionVideoClip.url=null,r=>r.content.rounds.push(r.content.rounds[0])]){const wrong=structuredClone(result);mutate(wrong);assert.throws(()=>assertPublishedGame(wrong,publication));}
});
