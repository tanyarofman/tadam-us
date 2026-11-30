import {getStore} from '@netlify/blobs';
import {ordersStore} from '../lib/orders.mjs';
import {json} from '../lib/games.mjs';
import {createReadyService} from '../lib/game-ready.mjs';

export default async(req,context)=>{
  if(req.method!=='POST')return json(405,{error:'method'});
  if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return json(403,{error:'origin'});
  try{
    const raw=await req.text();if(raw.length>2000)return json(413,{error:'Request too large.'});
    const service=createReadyService({store:getStore({name:ordersStore(context),consistency:'strong'}),adminKey:process.env.GAME_ADMIN_KEY,siteOrigin:new URL(req.url).origin});
    return json(200,await service(JSON.parse(raw),req.headers.get('authorization')||''));
  }catch(error){return json(error.status||400,{error:error instanceof SyntaxError?'Invalid request.':error.message});}
};
export const config={path:'/api/game-ready'};
