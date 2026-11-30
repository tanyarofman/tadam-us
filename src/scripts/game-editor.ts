import {api,gameId,gameToken,escape as esc} from './game-api';
import {uploadMedia} from './upload-media';
import {GAME_PLANS,QUESTION_TYPES,SCRIPT_LIMITS,MAX_GAME_QUESTIONS,length,validateScript,dollars} from '../../shared/game-rules.mjs';

type Question={id:string;type:string;question:string;options:string[];correct:number;reveal:string;transition:string;mediaType?:string;mediaUrl?:string;imageUrl?:string;originalImageUrl?:string;youtubeUrl?:string;startTime?:number};
type Script={title:string;opening:string;ending:string;questions:Question[]};
const $=<T extends HTMLElement=HTMLElement>(selector:string)=>document.querySelector<T>(selector)!;
const storageKey=`tadam-editor:${gameId}`;
let game:any, script:Script, request='', busy=false, uploads=0, paymentReady=false;
const dialog=$<HTMLDialogElement>('[data-quote]');
const checkout=JSON.parse($('#game-checkout').textContent || '{}');
const limits=SCRIPT_LIMITS as Record<string,number>;
function save() {
  try {localStorage.setItem(storageKey,JSON.stringify({editVersion:game.editVersion,script}));$('[data-saved]').textContent='Saved in this browser';}
  catch {$('[data-saved]').textContent='Could not save in this browser. Keep this page open.';}
}
function field(label:string,key:string,value:string,limit:string,index?:number,rows=2) {
  const path=index===undefined?key:`questions.${index}.${key}`,id=`field-${path.replaceAll('.','-')}`;
  return `<label class="game-field" for="${id}"><span class="game-field-head"><span>${esc(label)}</span><span class="game-count" aria-hidden="true" data-count-for="${path}">${length(value)}/${limits[limit]}</span></span><textarea id="${id}" aria-label="${esc(label)}" data-path="${path}" data-limit="${limit}" maxlength="${limits[limit]}" rows="${rows}" required>${esc(value)}</textarea></label>`;
}
function media(label:string,key:string,value:string|undefined,index:number,video=false) {
  const q=script.questions[index];
  return `<div class="game-media"><label class="game-media-label" for="upload-${index}-${key}">${esc(label)}</label>${value ? (video && q.mediaType==='video' ? `<video src="${esc(value)}" controls playsinline preload="metadata"></video>` : `<img src="${esc(value)}" alt="${esc(label)}" loading="lazy"/>`) : ''}<input id="upload-${index}-${key}" type="file" data-upload="${index}.${key}" accept="image/jpeg,image/png,image/webp,image/gif${video?',video/mp4,video/quicktime,video/webm,.mov':''}"/><label>Or paste a ${video?'photo/video':'photo'} URL<input type="url" value="${esc(value?.startsWith('/')?'':value)}" data-path="questions.${index}.${key}" placeholder="https://" maxlength="2048"/></label>${video?`<label>Media type<select data-path="questions.${index}.mediaType"><option value="image" ${q.mediaType==='image'?'selected':''}>Photo</option><option value="video" ${q.mediaType==='video'?'selected':''}>Video</option></select></label>`:''}${value?`<button type="button" class="game-icon" data-remove-media="${index}.${key}">Remove ${video?'media':'photo'}</button>`:''}</div>`;
}
function questionCard(q:Question,i:number) {
  let extra='';
  if(q.type==='media') extra=media('Question photo/video','mediaUrl',q.mediaUrl,i,true);
  if(q.type==='movie-ghost') extra=`<div class="game-two">${media('Before photo','imageUrl',q.imageUrl,i)}${media('After photo','originalImageUrl',q.originalImageUrl,i)}</div>`;
  if(q.type==='song') extra=`<div class="game-two"><label>YouTube link<input type="url" data-path="questions.${i}.youtubeUrl" value="${esc(q.youtubeUrl)}" placeholder="https://www.youtube.com/watch?v=..." required/></label><label>Start time (seconds)<input type="number" min="0" max="86400" step="0.1" data-path="questions.${i}.startTime" value="${q.startTime || 0}" required/></label></div>`;
  const names=QUESTION_TYPES as Record<string,string>;
  return `<section class="game-card" data-question="${i}" aria-labelledby="question-heading-${i}"><div class="game-question-head"><h2 id="question-heading-${i}"><span class="game-number">${i+1}</span><span>Question ${i+1}<small>${esc(names[q.type])}</small></span></h2><div class="game-tools"><button type="button" class="game-icon" data-move="${i}:-1" aria-label="Move question ${i+1} up" ${i===0?'disabled':''}>↑</button><button type="button" class="game-icon" data-move="${i}:1" aria-label="Move question ${i+1} down" ${i===script.questions.length-1?'disabled':''}>↓</button><button type="button" class="game-icon" data-remove="${i}" aria-label="Remove question ${i+1}">×</button></div></div><div class="game-fields">${field('Question','question',q.question,'question',i)}${extra}<fieldset><legend>Answers <small>(select the correct answer)</small></legend><div class="game-options">${q.options.map((option,j)=>`<div class="game-answer"><input type="radio" name="answer-${q.id}" value="${j}" data-correct="${i}" ${q.correct===j?'checked':''} aria-label="Answer ${j+1} is correct for question ${i+1}"/><input type="text" aria-label="Question ${i+1}, answer ${j+1}" data-path="questions.${i}.options.${j}" maxlength="${SCRIPT_LIMITS.option}" value="${esc(option)}" placeholder="Answer ${j+1}" required/></div>`).join('')}</div></fieldset>${field('Reveal text','reveal',q.reveal,'reveal',i)}${field('Transition to the next question (optional)','transition',q.transition,'transition',i,1).replace(' required','')}</div></section>`;
}
function render() {
  $('[data-script]').innerHTML=`<section class="game-card game-fields">${field("Your Game's Name",'title',script.title,'title',undefined,1)}${field('Game opening','opening',script.opening,'opening',undefined,4)}</section>${script.questions.map(questionCard).join('')}<section class="game-card">${field('Game ending','ending',script.ending,'ending',undefined,4)}</section>`;
  const plan=GAME_PLANS[game.package as keyof typeof GAME_PLANS];
  $('[data-summary]').textContent=`${game.package==='vip'?'VIP':'Basic'} · ${plan.questions + game.extraQuestionSlots} question slots · ${Math.max(0,plan.updates-game.updatesUsed)} included updates remaining`;
  $<HTMLFieldSetElement>('[data-fields]').disabled=!!game.updateDraft;
  $('[data-editor-form]').hidden=false;$('[data-footer]').hidden=false;
  $<HTMLButtonElement>('[data-add]').disabled=!!game.updateDraft||script.questions.length>=MAX_GAME_QUESTIONS;
  $<HTMLButtonElement>('[data-update]').disabled=!!game.updateDraft;
  const pending=$('[data-pending]');pending.hidden=!game.pending&&!game.updateDraft;
  if(game.updateDraft) pending.innerHTML='<strong>Your update is waiting for confirmation.</strong><p>No additional update request has been sent yet.</p><div class="game-actions"><button class="game-button game-secondary" data-resume-edit>Keep editing</button><button class="game-button" data-resume>Continue update</button></div>';
  else if(game.pending?.state==='submitted') pending.innerHTML='<strong>Your update request has been received.</strong><p>You can keep editing while we prepare your game. Each new submission counts as another update and replaces the previous request. Your current playable game is unchanged.</p>';
}
function setPath(path:string,value:unknown) {
  const keys=path.split('.'); let target:any=script;
  for(const key of keys.slice(0,-1)) target=target[key];
  target[keys.at(-1)!]=value;
}
async function reload() {
  game=await api('get');script=structuredClone(game.updateDraft?.script || game.pending?.script || game.script);render();
}
async function init() {
  try {
    await reload();
    if(!game.updateDraft) {
      try {const local=JSON.parse(localStorage.getItem(storageKey)||'null');if(local?.editVersion===game.editVersion && Array.isArray(local.script?.questions)){script=local.script;render();}}catch{}
    }
    const hub=$<HTMLAnchorElement>('[data-hub-link]');hub.hidden=false;hub.href=`/game/${gameId}#${gameToken}`;
    $('#question-menu').innerHTML=Object.entries(QUESTION_TYPES).map(([type,name])=>`<button type="button" data-new="${type}">${esc(name)}</button>`).join('');
  } catch(error){$('[data-error]').textContent=(error as Error).message;}
}
function showQuote(p:any) {
  request=p.id||p.request;
  const q=p.quote;
  $('[data-checkout-error]').textContent='';
  $('[data-quote-details]').innerHTML=`${q.extraUpdate?'<p>You’ve used all your included updates. An extra update costs $19.</p>':'<p>This update uses one of your included updates.</p>'}${q.extraQuestions?`<div class="game-price-line"><span>${q.extraQuestions} extra question slot${q.extraQuestions===1?'':'s'} × $9</span><strong>${dollars(q.questionCents)}</strong></div><p>Extra slots stay with this game. Editing those questions later won’t incur another slot charge.</p>`:''}${q.extraUpdate?`<div class="game-price-line"><span>Extra update</span><strong>$19</strong></div>`:''}<div class="game-price-line game-total"><span>${q.totalCents?'Subtotal':'Due today'}</span><strong>${dollars(q.totalCents)}</strong></div>${q.totalCents?'<p>USD. Taxes are calculated at checkout.</p>':''}<p>We’ll receive your changes and prepare your revised game.</p>`;
  const unavailable=!!q.totalCents && game.paidUpdatesAvailable===false;
  $('[data-confirm]').textContent=unavailable?'Paid extras coming soon':q.totalCents?'Continue to payment':'Send update';
  $<HTMLButtonElement>('[data-confirm]').disabled=unavailable;
  if(unavailable)$('[data-checkout-error]').textContent='Paid extras are not available yet. Your changes are saved. Choose Keep editing to continue.';
  dialog.showModal();
}
function lock(value:boolean){busy=value;$<HTMLButtonElement>('[data-confirm]').disabled=value || (!!game?.updateDraft?.quote?.totalCents && game.paidUpdatesAvailable===false);$<HTMLButtonElement>('[data-cancel-quote]').disabled=value;}
async function cancel() {
  if(busy)return;lock(true);
  try {await api('cancel',{request:request||game.updateDraft?.id});game.updateDraft=null;dialog.close();render();save();}
  catch(error){$('[data-checkout-error]').textContent=(error as Error).message;$('[data-error]').textContent=(error as Error).message;}
  finally{lock(false);}
}
async function loadPaddle() {
  if(paymentReady)return;
  if(!checkout.token)throw new Error('Checkout is not configured yet. Please contact hey@tadamevents.com.');
  if(!window.Paddle) await new Promise<void>((resolve,reject)=>{const tag=document.createElement('script');tag.src='https://cdn.paddle.com/paddle/v2/paddle.js';tag.onload=()=>resolve();tag.onerror=()=>reject(new Error('Could not load checkout. Please try again.'));document.head.append(tag);});
  if(checkout.env==='sandbox')window.Paddle.Environment.set('sandbox');
  window.Paddle.Initialize({token:checkout.token,eventCallback:(event:any)=>{if(event.name==='checkout.completed')void waitForPayment();}});
  paymentReady=true;
}
async function waitForPayment() {
  dialog.close();$('[data-error]').textContent='Confirming your payment. Please keep this page open.';
  for(let i=0;i<15;i++) {
    try {await reload();if(game.pending?.id===request && !game.updateDraft){localStorage.removeItem(storageKey);$('[data-error]').textContent='';$('[data-pending]').scrollIntoView({block:'center'});return;}}catch{}
    await new Promise(resolve=>setTimeout(resolve,2000));
  }
  $('[data-error]').textContent='Payment confirmation is still processing. You can return to this page later. Do not pay again.';
}
$('[data-editor-form]').addEventListener('submit',e=>e.preventDefault());
$('[data-editor-form]').addEventListener('input',e=>{
  const input=e.target as HTMLInputElement;
  if(input.dataset.correct!==undefined)script.questions[Number(input.dataset.correct)].correct=Number(input.value);
  else if(input.dataset.path){setPath(input.dataset.path,input.type==='number'?Number(input.value):input.value);if(input.dataset.limit){const count=document.querySelector(`[data-count-for="${input.dataset.path}"]`);if(count)count.textContent=`${length(input.value)}/${limits[input.dataset.limit]}`;}}
  else return;
  save();
});
$('[data-editor-form]').addEventListener('change',async e=>{
  const input=e.target as HTMLInputElement;if(!input.dataset.upload||!input.files?.[0])return;
  const [index,key]=input.dataset.upload.split('.'), q=script.questions[Number(index)], file=input.files[0];uploads++;
  input.disabled=true;$('[data-error]').textContent='';
  try {
    const result=await uploadMedia(file,gameId,gameToken,'game',percent=>{$('[data-saved]').textContent=`Uploading ${percent}%`;});
    (q as any)[key]=result.url;if(key==='mediaUrl')q.mediaType=result.type.startsWith('video/')?'video':'image';save();render();
  }catch(error){$('[data-error]').textContent=(error as Error).message;input.disabled=false;}
  finally{uploads--;}
});
$('[data-add]').addEventListener('click',()=>{const menu=$('#question-menu');menu.hidden=!menu.hidden;$('[data-add]').setAttribute('aria-expanded',String(!menu.hidden));});
document.addEventListener('click',async e=>{
  const target=e.target as HTMLElement;
  const add=target.closest<HTMLElement>('[data-new]');
  if(add && !game.updateDraft && script.questions.length<MAX_GAME_QUESTIONS){
    script.questions.push({id:crypto.randomUUID(),type:add.dataset.new!,question:'',options:['','','',''],correct:0,reveal:'',transition:'',mediaType:'image',mediaUrl:'',imageUrl:'',originalImageUrl:'',youtubeUrl:'',startTime:0});
    $('#question-menu').hidden=true;$('[data-add]').setAttribute('aria-expanded','false');render();save();$<HTMLTextAreaElement>(`[data-question="${script.questions.length-1}"] textarea`).focus();$(`[data-question="${script.questions.length-1}"]`).scrollIntoView({behavior:'smooth',block:'center'});
  }
  const remove=target.closest<HTMLElement>('[data-remove]');if(remove&&!game.updateDraft){if(confirm('Remove this question?')){script.questions.splice(Number(remove.dataset.remove),1);render();save();}}
  const move=target.closest<HTMLElement>('[data-move]');if(move&&!game.updateDraft){const [i,dir]=move.dataset.move!.split(':').map(Number);if(script.questions[i+dir]){[script.questions[i],script.questions[i+dir]]=[script.questions[i+dir],script.questions[i]];render();save();}}
  const media=target.closest<HTMLElement>('[data-remove-media]');if(media&&!game.updateDraft){const [i,key]=media.dataset.removeMedia!.split('.');(script.questions[Number(i)] as any)[key]='';render();save();}
  if(target.closest('[data-resume]'))showQuote(game.updateDraft);
  if(target.closest('[data-resume-edit]'))await cancel();
});
$('[data-update]').addEventListener('click',async()=>{
  if(busy)return;
  $('[data-error]').textContent='';
  if(uploads){$('[data-error]').textContent='Please wait for your upload to finish.';return;}
  if(!$<HTMLFormElement>('[data-editor-form]').reportValidity())return;
  lock(true);
  try {script=validateScript(script) as Script;save();const quote=await api('quote',{script,revision:game.revision,editVersion:game.editVersion});game.updateDraft={id:quote.request,quote:quote.quote,state:'awaiting-payment',script};render();showQuote(quote);}
  catch(error){$('[data-error]').textContent=(error as Error).message;}
  finally{lock(false);}
});
$('[data-cancel-quote]').addEventListener('click',()=>void cancel());
dialog.addEventListener('cancel',e=>{e.preventDefault();void cancel();});
$('[data-confirm]').addEventListener('click',async()=>{
  if(busy)return;lock(true);$('[data-checkout-error]').textContent='';
  try {
    if(game.updateDraft.quote.totalCents && game.paidUpdatesAvailable===false)throw new Error('Paid extras are not available yet. Your changes are saved; you can keep editing.');
    if(game.updateDraft.quote.totalCents)await loadPaddle();
    const result=await api('submit',{request});
    if(result.submitted){localStorage.removeItem(storageKey);dialog.close();await reload();$('[data-pending]').scrollIntoView({block:'center'});}
    else {dialog.close();$('[data-pending]').scrollIntoView({block:'center'});window.Paddle.Checkout.open({transactionId:result.transactionId,settings:{displayMode:'overlay',allowDiscountRemoval:false,showAddDiscounts:false,allowLogout:false}});}
  }catch(error){$('[data-checkout-error]').textContent=(error as Error).message;if(!dialog.open)dialog.showModal();}
  finally{lock(false);}
});
void init();
