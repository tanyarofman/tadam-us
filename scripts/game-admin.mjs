#!/usr/bin/env node
// Register a manually built game, or publish a requested revision. Never sends email.
import {readFile,open} from 'node:fs/promises';
import {resolve} from 'node:path';
import {randomBytes,createHash} from 'node:crypto';
const [command,input,output]=process.argv.slice(2);
if(command!=='publish'||!input||!output){console.error('Usage: node scripts/game-admin.mjs publish <game.json> <private-output.json>');process.exit(1);}
if(!process.env.GAME_ADMIN_KEY){console.error('Set GAME_ADMIN_KEY in your environment.');process.exit(1);}
const origin=process.env.GAME_API_ORIGIN || 'https://tadamevents.com';
const body=JSON.parse(await readFile(input,'utf8'));
const fingerprint=createHash('sha256').update(JSON.stringify(body)).digest('hex');
let prepared,outputFile;
try {
  outputFile=await open(resolve(output),'wx',0o600);
  prepared={state:'prepared',id:body.id,fingerprint,origin,deliveryToken:body.requestId?null:randomBytes(32).toString('hex')};
  await outputFile.writeFile(JSON.stringify(prepared,null,2)+'\n');await outputFile.close();
} catch(error) {
  if(error.code!=='EEXIST')throw error;
  prepared=JSON.parse(await readFile(resolve(output),'utf8'));
  if(prepared.fingerprint!==fingerprint || prepared.origin!==origin)throw new Error('Use a new private output filename for a different publication.');
  if(prepared.state==='complete'){console.log(`Publication already recorded in ${resolve(output)}. No email was sent.`);process.exit(0);}
}
// Persist the key before the HTTP request so a lost response can be retried safely.
const response=await fetch(`${origin}/api/game`,{method:'POST',headers:{Authorization:`Bearer ${process.env.GAME_ADMIN_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({...body,action:'publish',deliveryToken:prepared.deliveryToken})});
const result=await response.json();
if(!response.ok){console.error(result.error);process.exit(1);}
outputFile=await open(resolve(output),'w',0o600);
await outputFile.writeFile(JSON.stringify({...prepared,state:'complete',...result},null,2)+'\n');await outputFile.close();
console.log(`Published ${result.id}. Private delivery details saved to ${resolve(output)}. No email was sent.`);
