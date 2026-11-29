export function memoryStore() {
  const values=new Map();let seq=0;
  const snapshot=key=>values.get(key);
  const clone=value=>value===undefined?null:structuredClone(value);
  return {
    values,
    async get(key){return clone(snapshot(key)?.data)},
    async getWithMetadata(key){const value=snapshot(key);return value?{data:clone(value.data),etag:value.etag,metadata:{}}:null},
    async getMetadata(key){const value=snapshot(key);return value?{etag:value.etag,metadata:{}}:null},
    async setJSON(key,data,condition={}){const previous=snapshot(key);if(condition.onlyIfNew&&previous||condition.onlyIfMatch&&condition.onlyIfMatch!==previous?.etag)return{modified:false};const etag=String(++seq);values.set(key,{data:clone(data),etag});return{modified:true,etag}},
    async set(key,data,condition={}){return this.setJSON(key,data instanceof Uint8Array?data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength):data,condition)},
    async delete(key){values.delete(key)},
  };
}
