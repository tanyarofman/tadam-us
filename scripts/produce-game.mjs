#!/usr/bin/env node
// Manual, authenticated production from reviewed script + finished media. No AI jobs or email.
import {readFile,writeFile,open} from 'node:fs/promises';
import {randomBytes,createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {assertPublishedGame} from '../netlify/lib/game-publication.mjs';
const [input,output]=process.argv.slice(2);
if(!input||!output||!process.env.GAME_ADMIN_KEY||!process.env.GAME_BACKEND_DIR)throw new Error('Set GAME_ADMIN_KEY, GAME_BACKEND_DIR and optionally GAME_API_ORIGIN; use: node scripts/produce-game.mjs <reviewed-game.json> <private-output.json>');
const origin=process.env.GAME_API_ORIGIN||'https://tadamevents.com', source=JSON.parse(await readFile(input,'utf8'));
const fingerprint=createHash('sha256').update(JSON.stringify(source)).digest('hex');
let state;
try{const f=await open(output,'wx',0o600);state={fingerprint,origin,ownerToken:randomBytes(32).toString('hex'),state:'prepared'};await f.writeFile(JSON.stringify(state));await f.close();}
catch(e){if(e.code!=='EEXIST')throw e;state=JSON.parse(await readFile(output,'utf8'));if(state.fingerprint!==fingerprint||state.origin!==origin)throw new Error('Use a new output for a different game/revision.');}
if(state.state==='complete'){console.log('Publication already completed; no email sent.');process.exit(0);}
if(state.state==='produced'){
  const registration=resolve(dirname(output),`${source.id}-${source.requestId||'initial'}-registration.json`);
  execFileSync(process.execPath,[resolve('scripts/game-admin.mjs'),'publish',registration,resolve(output)+'.delivery.json'],{stdio:['ignore','pipe','pipe']});
  await writeFile(output,JSON.stringify({...state,state:'complete',deliveryFile:resolve(output)+'.delivery.json'},null,2)+'\n',{mode:0o600});
  console.log('Resumed publication successfully. No email sent.');process.exit(0);
}
const auth=await fetch(origin+'/api/game',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.GAME_ADMIN_KEY},body:JSON.stringify({action:'publication-info',id:source.id,requestId:source.requestId,script:source.script})});
const info=await auth.json();if(!auth.ok)throw new Error(info.error);
const content={...source.content,entitlement:info.entitlement,locale:'en',rehearsal:false};
assertPublishedGame({content,guestCode:'validation'},{guestCode:'validation',entitlement:info.entitlement,script:info.script});
const digest=createHash('sha256').update(state.ownerToken).digest('hex');
// The owner token is persisted before creating data, so a retry finds the same project.
const program=`const ownerHash=${JSON.stringify(digest)};let p=(await base44.entities.CreatorProject.filter({owner_hash:ownerHash},undefined,1))[0];
if(!p){p=await base44.entities.CreatorProject.create({owner_hash:ownerHash,status:'manual',draft_json:'{}',revision:0});}
const content=${JSON.stringify(content)};content.id=p.id;
await base44.entities.CreatorProject.update(p.id,{published_json:JSON.stringify(content),status:'ready'});
const links=(await base44.functions.invoke('tadamGameLinks',{action:'create',id:p.id,token:${JSON.stringify(state.ownerToken)}})).data;
console.log('PUBLICATION_RESULT '+JSON.stringify({projectId:p.id,...links}));`;
const result=execFileSync('npx',['--no-install','base44','exec'],{cwd:process.env.GAME_BACKEND_DIR,input:program,encoding:'utf8',stdio:['pipe','pipe','pipe'],maxBuffer:4*1024*1024});
const match=result.match(/PUBLICATION_RESULT (\{[^\n]+\})/);if(!match)throw new Error('Backend publication response missing; retry with the same output file.');
const links=JSON.parse(match[1]);state={...state,...links,state:'produced'};
const registration=resolve(dirname(output),`${source.id}-${source.requestId||'initial'}-registration.json`);
await writeFile(registration,JSON.stringify({id:source.id,requestId:source.requestId,script:info.script,...links},null,2)+'\n',{mode:0o600});
await writeFile(output,JSON.stringify(state,null,2)+'\n',{mode:0o600});
execFileSync(process.execPath,[resolve('scripts/game-admin.mjs'),'publish',registration,resolve(output)+'.delivery.json'],{stdio:['ignore','pipe','pipe']});
await writeFile(output,JSON.stringify({...state,state:'complete',deliveryFile:resolve(output)+'.delivery.json'},null,2)+'\n',{mode:0o600});
console.log('Produced and registered '+source.id+'. Private links saved beside '+resolve(output)+'. No email sent.');
