// Preserve existing Base44 short links; new order IDs use the private delivery wrapper.
export default async req => {
  const url=new URL(req.url), route=/^\/(host|play)\/([^/]+)\/?$/.exec(url.pathname);
  // Netlify's Request retains the original URL when a redirect targets a function.
  const role=route?.[1] || url.searchParams.get('role'), id=route?.[2] || url.searchParams.get('id');
  if(!['host','play'].includes(role))return new Response('Not found',{status:404});
  const legacy=role==='host'?/^H[A-Za-z0-9]{13}$/:/^P[A-Za-z0-9]{8}$/;
  const room=/^(?:[a-z0-9]{12}|b44-[a-f0-9]{32})$/.test(id||'');
  const query=route ? url.search : '';
  const path=/^TD-[A-Z0-9]{4,16}$/.test(id||'')?new URL('/game-player/index.html',url.origin).href:(legacy.test(id||'') || room)?`https://tadam.base44.app/${role}/${id}${query}`:'';
  if(!path)return new Response('Not found',{status:404});
  const result=await fetch(path);
  return new Response(result.body,{status:result.status,headers:{'Content-Type':result.headers.get('content-type')||'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'}});
};
