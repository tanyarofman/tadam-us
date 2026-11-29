import {getStore} from '@netlify/blobs';
import {ordersStore} from '../lib/orders.mjs';
import {hash,secret,gameId,readGame,owner,active,fail,json} from '../lib/games.mjs';
import {MEDIA_CHUNK,MEDIA_MAX,MEDIA_EXT,sniffMedia} from '../lib/media.mjs';

export function createMediaHandler(store) {
  return async req => {
    try {
      const url = new URL(req.url), asset = url.searchParams.get('asset');
      const valid = /^[a-f0-9]{64}$/.test(asset || '');
      if (req.method === 'GET' || req.method === 'HEAD') {
        if (!valid) throw fail(404,'Not found.');
        const meta = await store.get(`media/${asset}/meta.json`, {type:'json'});
        if (!meta?.complete || Date.parse(meta.expiresAt) < Date.now()) throw fail(404,'This file is no longer available.');
        let start=0, end=meta.size-1;
        const range=req.headers.get('range');
        if (range) {
          const match=/^bytes=(\d*)-(\d*)$/.exec(range);
          if (!match || (!match[1] && !match[2])) throw fail(416,'Invalid range.');
          if (!match[1]) start=Math.max(0,meta.size-Number(match[2]));
          else {start=Number(match[1]); if(match[2]) end=Math.min(end,Number(match[2]));}
          if(start>end || start>=meta.size) throw fail(416,'Invalid range.');
        }
        let part=Math.floor(start/MEDIA_CHUNK);
        const stream=new ReadableStream({async pull(controller){
          if(part>Math.floor(end/MEDIA_CHUNK)){controller.close();return;}
          const index=part++, bytes=await store.get(`media/${asset}/${index}`,{type:'arrayBuffer'});
          if(!bytes){controller.error(new Error('Missing media chunk.'));return;}
          controller.enqueue(new Uint8Array(bytes).slice(Math.max(0,start-index*MEDIA_CHUNK),Math.min(MEDIA_CHUNK,end-index*MEDIA_CHUNK+1)));
        }});
        return new Response(req.method==='HEAD'?null:stream,{status:range?206:200,headers:{'Content-Type':meta.type,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes',...(range?{'Content-Range':`bytes ${start}-${end}/${meta.size}`} : {}),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'}});
      }
      if (req.method !== 'POST') return json(405,{error:'method'});
      if (req.headers.get('origin') && req.headers.get('origin') !== url.origin) throw fail(403,'origin');
      const token=req.headers.get('authorization')?.replace(/^Bearer /,'') || '';
      if (!/^[a-zA-Z0-9-]{20,64}$/.test(token)) throw fail(403,'Invalid upload key.');
      const tokenHash=hash(token), action=url.searchParams.get('action');
      if(action==='start') {
        const body=await req.json(), id=gameId(body.id);
        if(!Number.isInteger(body.size) || body.size<1 || body.size>MEDIA_MAX || !Object.hasOwn(MEDIA_EXT,body.type)) throw fail(400,'Choose a photo or an MP4, MOV or WebM video up to 15 MB.');
        let expiresAt=new Date(Date.now()+120*86400000).toISOString();
        if(body.scope==='game') {
          const {data:game}=await readGame(store,id); owner(game,token); active(game); expiresAt=game.expiresAt;
        } else if(body.scope==='order') {
          const order=await store.get(`${id}/order.json`,{type:'json'});
          if(order && (order.tokenHash!==tokenHash || order.status!=='awaiting-payment')) throw fail(403,'This order cannot be changed.');
          await store.setJSON(`media-owners/${id}.json`,{tokenHash},{onlyIfNew:true});
          const auth=await store.get(`media-owners/${id}.json`,{type:'json'});
          if(auth?.tokenHash!==tokenHash) throw fail(403,'Invalid upload key.');
        } else throw fail(400,'Invalid upload.');
        const newAsset=secret();
        await store.setJSON(`media/${newAsset}/meta.json`,{id,scope:body.scope,tokenHash,size:body.size,type:body.type,complete:false,createdAt:new Date().toISOString(),expiresAt},{onlyIfNew:true});
        return json(200,{asset:newAsset,chunkSize:MEDIA_CHUNK});
      }
      if(!valid) throw fail(400,'Invalid upload.');
      const snapshot=await store.getWithMetadata(`media/${asset}/meta.json`,{type:'json'}),meta=snapshot?.data;
      if(!meta || meta.tokenHash!==tokenHash || Date.parse(meta.expiresAt)<Date.now()) throw fail(403,'Invalid upload key.');
      if(action==='chunk') {
        if(meta.complete) throw fail(409,'This upload is complete.');
        const part=Number(url.searchParams.get('part')), bytes=new Uint8Array(await req.arrayBuffer());
        if(!Number.isInteger(part)||part<0||part>=Math.ceil(meta.size/MEDIA_CHUNK)||bytes.length!==Math.min(MEDIA_CHUNK,meta.size-part*MEDIA_CHUNK)) throw fail(400,'Invalid upload part.');
        if(part===0 && sniffMedia(bytes)!==meta.type) throw fail(400,'This file format is not supported. Use JPEG, PNG, WebP, GIF, MP4, MOV or WebM.');
        await store.set(`media/${asset}/${part}`,bytes,{onlyIfNew:true});
        return json(200,{ok:true});
      }
      if(action==='complete') {
        for(let part=0;part<Math.ceil(meta.size/MEDIA_CHUNK);part++) if(!await store.getMetadata(`media/${asset}/${part}`)) throw fail(409,'This upload is incomplete. Please retry.');
        meta.complete=true;
        await store.setJSON(`media/${asset}/meta.json`,meta,{onlyIfMatch:snapshot.etag});
        return json(200,{url:`/api/game-media?asset=${asset}`,asset,type:meta.type});
      }
      throw fail(400,'Invalid upload action.');
    } catch(error) { return json(error.status||400,{error:error.message||'Upload failed. Please try again.'}); }
  };
}
export default async(req,context) => createMediaHandler(getStore({name:ordersStore(context),consistency:'strong'}))(req);
export const config={path:'/api/game-media'};
