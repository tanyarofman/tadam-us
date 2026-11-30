import {active,fail,gameKey,owner,readGame,sameSecret} from './games.mjs';
import {esc} from './email-layout.mjs';

export function readyEmailBody(record,env=process.env){
  const title=String(record.title).replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g,' ').slice(0,100);
  const instructions='Choose Host Game to open it on your big screen, or Edit Game to review the script and request changes. Guests can join by scanning the QR code on the host screen.';
  const privacy='Keep this link private, as it gives access to your host screen and editor.';
  const closing='Have a wonderful celebration! If you need anything, just reply to this email.';
  return {from:env.CUSTOMER_EMAIL_FROM || 'Tadam! <hey@tadamevents.com>',to:[record.email],reply_to:'hey@tadamevents.com',subject:'Your Tadam! game is ready!',
    text:`Hi,\n\nYour game, "${title}", is ready!\n\nOpen your private game page:\n${record.deliveryLink}\n\n${instructions}\n\n${privacy}\n\n${closing}\n\nThe Tadam! team\n`,
    html:`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Your Tadam! game is ready!</title></head><body style="margin:0;background:#00176a;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px"><tr><td align="center" style="padding-bottom:24px"><img src="https://tadamevents.com/brand/tadam-logo-email.png" width="200" alt="Tadam!" style="border:0;max-width:100%;height:auto"></td></tr><tr><td style="padding:32px;background:#fff;border-top:6px solid #e836a1;border-radius:16px;color:#00176a;font-size:17px;line-height:1.6"><h1 style="font-size:30px;line-height:1.2;margin:0 0 24px">Your game is ready!</h1><p>Hi,</p><p>Your game, &ldquo;${esc(title)}&rdquo;, is ready!</p><p style="margin:28px 0"><a href="${esc(record.deliveryLink)}" style="display:inline-block;padding:14px 28px;border-radius:999px;background:#ffe600;color:#00176a;font-weight:bold;text-decoration:none">Open your game</a></p><p>${instructions}</p><p style="font-size:15px;color:#5a6aa8">${privacy}</p><p>${closing}</p><p style="margin-bottom:0"><strong>The Tadam! team</strong></p></td></tr></table></td></tr></table></body></html>`};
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
