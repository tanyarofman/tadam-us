import {fail} from './games.mjs';
export function assertPublishedGame(result, {guestCode,entitlement,script}) {
  const content=result?.content, e=content?.entitlement;
  if (result.guestCode!==guestCode || !e || Object.keys(entitlement).some(key=>e[key]!==entitlement[key]) || content.rounds?.length!==script.questions.length || content.rounds.length>e.questionSlots || content.title!==script.title) throw fail(409,'The produced game does not match this order, script, or paid package.');
  for (const [i,q] of script.questions.entries()) {
    const r=content.rounds[i];
    const kind=q.type==='text'?'choice':q.type==='song'?'song':q.type==='movie-ghost'?'movie-ghost':q.mediaType==='video'?'video-choice':'photo-choice';
    if (r.id!==q.id || r.kind!==kind || r.question!==q.question || JSON.stringify(r.options)!==JSON.stringify(q.options) || r.correct!==q.correct || kind==='video-choice' && (!r.questionVideoClip?.url || !(r.questionVideoClip.durationMs>0))) throw fail(409,`Produced question ${i+1} does not match the editor script.`);
  }
}
export async function verifyPublishedGame(publication) {
  const response=await fetch('https://tadam.base44.app/functions/tadamGameLinks',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'resolve-host',code:publication.hostCode}),signal:AbortSignal.timeout(15000)});
  if (!response.ok) throw fail(502,'The produced game could not be verified. Please retry.');
  assertPublishedGame(await response.json(),publication);
}
