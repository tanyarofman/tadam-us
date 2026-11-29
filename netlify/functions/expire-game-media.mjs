import {getStore} from '@netlify/blobs';
import {ordersStore} from '../lib/orders.mjs';
import {MEDIA_CHUNK} from '../lib/media.mjs';

export default async (_request,context)=>{
  const store=getStore({name:ordersStore(context),consistency:'strong'});
  for await(const page of store.list({prefix:'media/',paginate:true})){
    for(const blob of page.blobs){
      if(!blob.key.endsWith('/meta.json'))continue;
      const meta=await store.get(blob.key,{type:'json'});
      if(!meta||Date.parse(meta.expiresAt)>Date.now())continue;
      const prefix=blob.key.slice(0,-'meta.json'.length);
      for(let i=0;i<Math.ceil(meta.size/MEDIA_CHUNK);i++)await store.delete(`${prefix}${i}`);
      await store.delete(blob.key);
    }
  }
};
export const config={schedule:'0 3 * * *'};
