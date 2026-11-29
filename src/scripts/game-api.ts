export const gameId = location.pathname.split('/').filter(Boolean)[1] || new URLSearchParams(location.search).get('id') || '';
export const gameToken = location.hash.slice(1);
export async function api(action:string, data:Record<string,unknown> = {}) {
  const response = await fetch('/api/game', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id:gameId,token:gameToken,action,...data})});
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Please try again.');
  return result;
}
export const escape = (value:unknown) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
