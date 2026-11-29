import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const source=process.argv[2];
if(!source)throw new Error('Pass the directory containing the four English demo script/template JSON files.');
const maxima={title:0,opening:0,ending:0,question:0,option:0,reveal:0,transition:0};
const demos=['tom-13','friends-wedding','homer-retirement','eleven-18'];
const count=value=>Array.from(value||'').length;
for(const name of demos){
 const script=JSON.parse(await readFile(resolve(source,`${name}.scripts.json`))),template=JSON.parse(await readFile(resolve(source,`${name}.template.json`)));
 maxima.title=Math.max(maxima.title,count(script.title));
 for(const clip of script.clips){
  if(clip.id==='host_welcome')maxima.opening=Math.max(maxima.opening,count(clip.display));
  if(clip.id==='host_end')maxima.ending=Math.max(maxima.ending,count(clip.display));
  if(/^host_question_\d+$/.test(clip.id)){const resume=script.clips.find(c=>c.id===`${clip.id}_resume`);maxima.question=Math.max(maxima.question,count([clip.display,resume?.display].filter(Boolean).join(' ')));}
  if(/^host_answer_\d+$/.test(clip.id))maxima.reveal=Math.max(maxima.reveal,count(clip.display));
  maxima.transition=Math.max(maxima.transition,count(clip.transition));
 }
 for(const round of template.rounds)for(const option of round.options||[])maxima.option=Math.max(maxima.option,count(option));
}
console.log(JSON.stringify({demos,maxima,headroom:0.1,limits:Object.fromEntries(Object.entries(maxima).map(([key,n])=>[key,Math.ceil(n*1.1)]))},null,2));
