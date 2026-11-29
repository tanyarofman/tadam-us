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
const program=`try { const r=await base44.functions.invoke('tadamManualPublish',${JSON.stringify({ownerToken:state.ownerToken,content})}); console.log('PUBLICATION_RESULT '+JSON.stringify(r.data)); } catch(e) { console.log('PUBLICATION_ERROR '+JSON.stringify({status:e.status||e.response?.status||500,message:e.response?.data?.error||'Backend publication failed'})); }`;
let result;
try {result=execFileSync('npx',['--no-install','base44','exec'],{cwd:process.env.GAME_BACKEND_DIR,input:program,encoding:'utf8',stdio:['pipe','pipe','pipe'],maxBuffer:4*1024*1024});}
catch {throw new Error('Base44 CLI publication failed. Check login/access and retry with the same output file.');}
if(result.includes('PUBLICATION_ERROR '))throw new Error(result.split('PUBLICATION_ERROR ')[1].split('\n')[0]);
const match=result.match(/PUBLICATION_RESULT (\{[^\n]+\})/);if(!match)throw new Error('Backend publication response missing; retry with the same output file.');
const links=JSON.parse(match[1]);state={...state,...links,state:'produced'};
const registration=resolve(dirname(output),`${source.id}-${source.requestId||'initial'}-registration.json`);
await writeFile(registration,JSON.stringify({id:source.id,requestId:source.requestId,script:info.script,...links},null,2)+'\n',{mode:0o600});
await writeFile(output,JSON.stringify(state,null,2)+'\n',{mode:0o600});
execFileSync(process.execPath,[resolve('scripts/game-admin.mjs'),'publish',registration,resolve(output)+'.delivery.json'],{stdio:['ignore','pipe','pipe']});
await writeFile(output,JSON.stringify({...state,state:'complete',deliveryFile:resolve(output)+'.delivery.json'},null,2)+'\n',{mode:0o600});
console.log('Produced and registered '+source.id+'. Private links saved beside '+resolve(output)+'. No email sent.');
