export async function uploadMedia(file:Blob,id:string,token:string,scope:'game'|'order',progress?:(percent:number)=>void) {
  if(file.size>15*1024*1024) throw new Error('Choose a photo or video up to 15 MB.');
  const call=async(action:string,body:BodyInit,extra='',json=false)=>{
    const response=await fetch(`/api/game-media?action=${action}${extra}`,{method:'POST',headers:{Authorization:`Bearer ${token}`,...(json?{'Content-Type':'application/json'}:{})},body});
    const result=await response.json(); if(!response.ok)throw new Error(result.error||'Upload failed. Please try again.');return result;
  };
  const {asset,chunkSize}=await call('start',JSON.stringify({id,scope,size:file.size,type:file.type}),'',true);
  for(let offset=0;offset<file.size;offset+=chunkSize){await call('chunk',await file.slice(offset,offset+chunkSize).arrayBuffer(),`&asset=${asset}&part=${offset/chunkSize}`);progress?.(Math.min(100,Math.round((offset+chunkSize)/file.size*100)));}
  return call('complete','',`&asset=${asset}`);
}
