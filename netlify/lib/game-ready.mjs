import {active,fail,gameKey,owner,readGame,sameSecret} from './games.mjs';
import {esc,FONT,emailStep,customerEmailLayout} from './email-layout.mjs';

export function readyEmailBody(record,env=process.env){
  const title=String(record.title).replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g,' ').slice(0,100);
  const host='Open Host Game on your big screen. Guests can join using the QR code on the host screen.';
  const edit='Choose Edit Game to review your script and request changes.';
  const privacy='Keep this link private, as it gives access to your host screen and editor.';
  const packageName={basic:'Basic',vip:'VIP'}[record.package];
  const rows=[['Order number',record.gameId || ''],...(packageName?[['Package',packageName]]:[])];
  if(/^\d{4}-\d{2}-\d{2}$/.test(record.eventDate || '')){
    const date=new Date(`${record.eventDate}T00:00:00Z`);
    if(!Number.isNaN(+date))rows.push(['Event date',date.toLocaleDateString('en-US',{timeZone:'UTC',dateStyle:'long'})]);
  }
  const detail=rows.map(([label,value],i)=>`<tr><td style="padding:${i ? "10px" : "0"} 0 0;font:15px/1.4 ${FONT};color:#5a6aa8;">${label}</td><td align="right" style="padding:${i ? "10px" : "0"} 0 0;font:bold 16px/1.4 ${FONT};color:#00176a;">${esc(value)}</td></tr>`).join('');
  const card=`<p style="margin:0 0 8px;font:bold 14px/1.4 ${FONT};letter-spacing:1px;text-transform:uppercase;color:#e836a1;">Game ready</p>
<h1 class="h1" style="margin:0 0 16px;font:bold 32px/1.15 ${FONT};color:#00176a;">Your game is ready!</h1>
<p style="margin:0 0 24px;font:17px/1.5 ${FONT};color:#00176a;">Hi, your game, &ldquo;${esc(title)}&rdquo;, is ready!</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f1f4ff;border-radius:12px;"><tr><td style="padding:18px 20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${detail}</table></td></tr></table>
<h2 style="margin:30px 0 14px;font:bold 22px/1.2 ${FONT};color:#00176a;">Ready to play?</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${emailStep(1,host)}${emailStep(2,edit)}</table>
<p style="margin:10px 0 0;font:15px/1.5 ${FONT};color:#5a6aa8;">${privacy}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;border-top:1px solid #e3e8fb;"><tr><td style="padding-top:24px;font:17px/1.5 ${FONT};color:#00176a;">Have a wonderful celebration! Need a hand? <strong>Just reply to this email.</strong></td></tr></table>
<p style="margin:24px 0 0;font:bold 17px/1.5 ${FONT};color:#00176a;">The Tadam! team</p>`;
  return {from:env.CUSTOMER_EMAIL_FROM || 'Tadam! <hey@tadamevents.com>',to:[record.email],reply_to:'hey@tadamevents.com',subject:'Your Tadam! game is ready!',
    text:`Hi, your game, "${title}", is ready!\n\n${rows.map(([label,value])=>`${label}: ${value}`).join('\n')}\n\nReady to play?\n1. ${host}\n2. ${edit}\n\n${privacy}\n\nHave a wonderful celebration! Need a hand? Just reply to this email.\n\nThe Tadam! team\n\nOpen your game:\n${record.deliveryLink}\n`,
    html:customerEmailLayout({pageTitle:'Your Tadam! game is ready!',preheader:`Your game, ${title}, is ready to play.`,card,actionLabel:'Open your game',actionUrl:record.deliveryLink})};
}

export async function sendReadyEmail(record,env=process.env){
  if(!env.RESEND_API_KEY)return {ok:false};
  try{
    const response=await fetch(env.RESEND_API_URL || 'https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':record.idempotencyKey},body:JSON.stringify(record.message)});
    if(!response.ok)return {ok:false,status:response.status};
    const result=await response.json();return {ok:typeof result.id==='string',id:result.id,status:response.status};
  }catch{return {ok:false};}
}

// Explicit admin action only. Publication and customer page views never call this.
export function createReadyService({store,adminKey,send=sendReadyEmail,env=process.env,siteOrigin='https://tadamevents.com',now=()=>new Date()}){
  return async(body,authorization='')=>{
    if(!adminKey||adminKey.length<32||!sameSecret(authorization,`Bearer ${adminKey}`))throw fail(403,'Admin access required.');
    const {data:game}=await readGame(store,body.id);active(game);owner(game,body.token);
    if(!Number.isInteger(body.revision)||body.revision!==game.revision)throw fail(409,'Confirm the current published revision before sending.');
    if(game.draftOnly||!game.publishedAt||!/^H[A-Za-z0-9]{13}$/.test(game.hostCode||'')||!/^P[A-Za-z0-9]{8}$/.test(game.guestCode||'')||game.pending)throw fail(409,'Finish production of the current script before sending.');
    const order=await store.get(`${game.id}/order.json`,{type:'json'});
    if(order?.status!=='paid'||!game.email||order.email!==game.email)throw fail(409,'The confirmed order email must match the game.');
    const resend=body.resendId!==undefined;
    if(resend&&(typeof body.resendId!=='string'||!/^[a-z0-9][a-z0-9-]{7,63}$/.test(body.resendId)||typeof body.resendReason!=='string'||!body.resendReason.trim()||body.resendReason.length>300))throw fail(400,'Provide a stable resend ID and the reason for this explicitly requested resend.');
    const originalKey=`game-ready/${game.id}/${game.revision}.json`;
    const original=resend?await store.get(originalKey,{type:'json'}):null;
    if(resend&&!original?.sentAt)throw fail(409,'Send the original ready email before requesting a resend.');
    const key=resend?`game-ready/${game.id}/${game.revision}/resends/${body.resendId}.json`:originalKey;
    let saved=await store.getWithMetadata(key,{type:'json'});
    if(!saved){
      // A legacy manual send without a receipt must not accidentally be repeated.
      if(!resend&&game.preparation?.customerNotificationSent&&(!game.preparation.customerNotification?.revision||game.preparation.customerNotification.revision===game.revision))throw fail(409,'This game was already emailed manually. Check the saved receipt.');
      const record={gameId:game.id,revision:game.revision,email:game.email,title:game.script.title,package:order.package,eventDate:order['event-date'],deliveryLink:`${siteOrigin}/game/${game.id}#${body.token}`,createdAt:now().toISOString(),idempotencyKey:`game-ready/${game.id}/revision-${game.revision}${resend?`/resend-${body.resendId}`:''}`,...(resend?{resendId:body.resendId,resendReason:body.resendReason.trim(),resendOf:original.id}:{})};
      record.message=readyEmailBody(record,env);
      await store.setJSON(key,record,{onlyIfNew:true});saved=await store.getWithMetadata(key,{type:'json'});
    }
    let record=saved.data;
    if(!record.sentAt){
      // Resend retains idempotency keys for 24 hours. An uncertain older attempt
      // needs manual provider reconciliation before another send is allowed.
      if(+now()-Date.parse(record.createdAt)>=23*60*60*1000)throw fail(409,'An earlier send attempt needs provider review before retrying.');
      const result=await send(record);
      if(!result.ok||!result.id)throw fail(502,'Ready email was not confirmed. Retry this same revision.');
      record={...record,sentAt:now().toISOString(),provider:'resend',id:result.id};
      const written=await store.setJSON(key,record,{onlyIfMatch:saved.etag});
      if(!written.modified){const current=await store.get(key,{type:'json'});if(!current?.sentAt)throw fail(409,'Check the email receipt before retrying.');record=current;}
    }
    for(let attempt=0;attempt<3;attempt++){
      const fresh=await readGame(store,game.id);
      if(fresh.data.revision!==record.revision||fresh.data.preparation?.customerNotification?.id===record.id||Date.parse(fresh.data.preparation?.customerNotification?.sentAt)>Date.parse(record.sentAt))break;
      fresh.data.preparation={...fresh.data.preparation,customerNotificationSent:true,customerNotification:{provider:record.provider,id:record.id,sentAt:record.sentAt,revision:record.revision}};
      if((await store.setJSON(gameKey(game.id),fresh.data,{onlyIfMatch:fresh.etag})).modified)break;
    }
    return {ok:true,id:record.id,to:record.email,sentAt:record.sentAt,revision:record.revision};
  };
}
