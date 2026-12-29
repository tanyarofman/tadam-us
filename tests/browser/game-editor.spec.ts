import {test,expect} from '@playwright/test';
import {createGameService,acceptRevisionPayment,gameKey} from '../../netlify/lib/games.mjs';
import {memoryStore} from '../helpers/memory-store.mjs';
import {createMediaHandler} from '../../netlify/functions/game-media.mjs';
import {readFileSync} from 'node:fs';
const id='TD-BROWSER1',adminKey='a'.repeat(40),txId='txn_'+'a'.repeat(26);
function script(count=8){return{title:'Alex Birthday Party Quiz!',opening:'Welcome to Alex’s birthday!',ending:'Thank you for playing!',questions:Array.from({length:count},(_,i)=>({id:`q${i}`,type:'text',question:`What is Alex’s favorite number ${i}?`,options:['One','Two','Three','Four'],correct:1,reveal:'Alex likes two.',transition:'Next question!'}))};}
async function setup(page:any,used=0,paidUpdatesAvailable=true){
 const store=memoryStore();await store.setJSON(`${id}/order.json`,{status:'paid',package:'basic',email:'customer@example.com'});
 let emails=0;const send=async()=>{emails++;return{ok:true}};
 const service=createGameService({store,orders:store,send,adminKey,paidUpdatesAvailable,verifyPublished:async()=>{},checkout:async()=>txId,cancelCheckout:async()=>{}});
 const registered:any=await service({id,action:'publish',script:script(),hostCode:'H'+'a'.repeat(13),guestCode:'P'+'b'.repeat(8)},`Bearer ${adminKey}`),token=registered.deliveryLink.split('#')[1];
 const game=await store.get(gameKey(id));game.updatesUsed=used;await store.setJSON(gameKey(id),game);
 await page.route('**/api/game',async(route:any)=>{try{await route.fulfill({json:await service(route.request().postDataJSON())})}catch(error:any){await route.fulfill({status:error.status||400,json:{error:error.message}})}});
 const upload=createMediaHandler(store);
 await page.route('**/api/game-media?**',async(route:any)=>{const request=route.request();const res=await upload(new Request(request.url(),{method:request.method(),headers:request.headers(),body:request.method()==='POST'?request.postDataBuffer():undefined}));await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())});});
 await page.route('https://cdn.paddle.com/**',async(route:any)=>route.fulfill({contentType:'text/javascript',body:'window.Paddle={Environment:{set(){}},Initialize(o){window.paymentCallback=o.eventCallback},Checkout:{open(o){window.lastTransaction=o.transactionId}}};'}));
 return {store,token,emails:()=>emails,async paid(){const game=await store.get(gameKey(id)),p=game.updateDraft;await acceptRevisionPayment(store,{id:txId,currency_code:'USD',custom_data:{gameId:id,revisionRequest:p.id},items:[...(p.quote.extraUpdate?[{quantity:1,price:{unit_price:{amount:'1900',currency_code:'USD'}}}]:[]),...(p.quote.extraQuestions?[{quantity:p.quote.extraQuestions,price:{unit_price:{amount:'900',currency_code:'USD'}}}]:[])],details:{totals:{discount:'0'}}},send);}};
}
async function addText(page:any){await page.getByRole('button',{name:'Add a question'}).click();await page.getByRole('button',{name:'Text Question',exact:true}).click();const card=page.locator('[data-question]').last();await card.getByLabel('Question',{exact:true}).fill('Where did Alex go on vacation?');for(let i=1;i<=4;i++)await card.getByRole('textbox',{name:`Question 9, answer ${i}`}).fill(['Rome','Paris','London','Madrid'][i-1]);await card.getByLabel('Reveal text',{exact:true}).fill('Alex went to Paris with friends.');}
test('delivery page contains only private host and editor links',async({page})=>{
 const f=await setup(page);await page.goto(`/game/?id=${id}#${f.token}`);
 await expect(page.locator('[data-edit-link]')).toHaveAttribute('href',`/editor/${id}#${f.token}`);await expect(page.locator('[data-host-link]')).toHaveAttribute('href',new RegExp(`/host/${id}#[a-f0-9]{64}`));
 await expect(page.locator('[data-links] a')).toHaveCount(2);await expect(page.locator('[data-play-link]')).toHaveCount(0);await expect(page.getByRole('heading',{name:'Join Game',exact:true})).toHaveCount(0);
 await expect(page.locator('.game-note')).toContainText('QR code on the host screen');await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`/tmp/tadam-delivery-${test.info().project.name}.png`,fullPage:true});
 await expect(page.locator('body')).not.toContainText('customer@example.com');expect(f.emails()).toBe(0);
});
test('Basic can add a ninth question; exhausted edits show $19 plus $9, then wait for payment confirmation',async({page})=>{
 const f=await setup(page,2);await page.goto(`/editor/?id=${id}#${f.token}`);await expect(page.locator('[data-question]')).toHaveCount(8);await addText(page);
 await page.getByRole('button',{name:'Update Game',exact:true}).click();await expect(page.locator('[data-quote]')).toBeVisible();await expect(page.locator('[data-quote-details]')).toContainText('used all your included updates');await expect(page.locator('.game-total')).toContainText('$28');expect(f.emails()).toBe(0);await page.screenshot({path:`/tmp/tadam-editor-quote-${test.info().project.name}.png`});
 await page.getByRole('button',{name:'Continue to payment'}).click();await expect.poll(()=>page.evaluate(()=>(window as any).lastTransaction)).toBe(txId);await expect(page.locator('[data-quote]')).not.toBeVisible();expect(f.emails()).toBe(0);
 await f.paid();await page.evaluate(()=>(window as any).paymentCallback({name:'checkout.completed'}));await expect(page.locator('[data-pending]')).toContainText('update request has been received');expect(f.emails()).toBe(1);expect((await f.store.get(gameKey(id))).script.questions.length).toBe(8);
 await page.screenshot({path:`/tmp/tadam-editor-submitted-${test.info().project.name}.png`,fullPage:false});
});
test('canceling the itemized quote restores editing; all four question types and media replacements are available',async({page})=>{
 const f=await setup(page);await page.goto(`/editor/?id=${id}#${f.token}`);await page.getByLabel("Your Game's Name",{exact:true}).fill('Alex’s big birthday quiz');await page.getByRole('button',{name:'Update Game',exact:true}).click();await expect(page.locator('.game-total')).toContainText('$0');await page.locator('[data-quote]').getByRole('button',{name:'Keep editing',exact:true}).click();await expect(page.locator('[data-quote]')).not.toBeVisible();await expect(page.getByLabel("Your Game's Name",{exact:true})).toBeEnabled();expect((await f.store.get(gameKey(id))).updatesUsed).toBe(0);
 for(const name of ['Photo/Video Question','Song Question (YouTube Reveal)','Movie Ghosts (before and after photos)']){await page.getByRole('button',{name:'Add a question'}).click();await page.getByRole('button',{name,exact:true}).click();}
 await expect(page.getByLabel('YouTube link',{exact:true})).toBeVisible();await page.getByLabel('YouTube link',{exact:true}).fill('https://youtu.be/abcdefghijk');await page.getByLabel('Start time (seconds)',{exact:true}).fill('24');
 const image={name:'photo.webp',mimeType:'image/webp',buffer:readFileSync('public/create/hosts/ido.webp')};await page.getByLabel('Before photo',{exact:true}).setInputFiles(image);await expect(page.getByRole('img',{name:'Before photo',exact:true})).toBeVisible();await page.getByRole('button',{name:'Remove photo',exact:true}).click();await expect(page.getByRole('img',{name:'Before photo',exact:true})).toHaveCount(0);
 await page.reload();await expect(page.locator('[data-question]')).toHaveCount(11);await expect(page.getByLabel('Start time (seconds)',{exact:true})).toHaveValue('24');
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`/tmp/tadam-editor-${test.info().project.name}.png`,fullPage:false});
});
test('create gallery accepts videos, retains descriptions on reload and uses media labels',async({page})=>{
 await page.addInitScript(()=>{if(!localStorage.getItem('tadam-create-v1'))localStorage.setItem('tadam-create-v1',JSON.stringify({v:1,questionCount:8,step:3,sub:6,eventId:'shower',name:'Alex',photos:{}}));});
 await page.goto('/create/');await expect(page.getByText('Add photos/video to your game (optional)',{exact:true})).toBeVisible();await expect(page.getByText('Add media',{exact:true})).toBeVisible();await expect(page.locator('[data-story-title]')).toContainText('family and pregnancy pictures/videos');
 const video=Buffer.from([0,0,0,24,...Buffer.from('ftypisom'),0,0,0,0]);await page.locator('[data-gallery-input]').setInputFiles({name:'memory.mp4',mimeType:'video/mp4',buffer:video});await expect(page.locator('[data-gallery] video')).toHaveCount(1);await page.getByLabel('Details for media 1',{exact:true}).fill('The family finding out the news.');await page.reload();await expect(page.locator('[data-gallery] video')).toHaveCount(1);await expect(page.getByLabel('Details for media 1',{exact:true})).toHaveValue('The family finding out the news.');
});
test('launch without paid extras keeps edits recoverable and included updates usable',async({page})=>{
 const f=await setup(page,0,false);await page.goto(`/editor/?id=${id}#${f.token}`);await addText(page);
 await page.getByRole('button',{name:'Update Game',exact:true}).click();await expect(page.getByRole('button',{name:'Paid extras coming soon'})).toBeDisabled();await expect(page.locator('[data-checkout-error]')).toContainText('Your changes are saved');
 await page.getByRole('dialog').getByRole('button',{name:'Keep editing',exact:true}).click();await expect(page.locator('[data-question]')).toHaveCount(9);expect((await f.store.get(gameKey(id))).updatesUsed).toBe(0);
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Remove question 9',exact:true}).click();await page.getByLabel("Your Game's Name",{exact:true}).fill('Included update still works');await page.getByRole('button',{name:'Update Game',exact:true}).click();await expect(page.getByRole('button',{name:'Send update',exact:true})).toBeEnabled();await page.getByRole('button',{name:'Send update',exact:true}).click();await expect(page.locator('[data-pending]')).toContainText('Your update request has been received');expect(f.emails()).toBe(1);
});

test('returning buyers edit the latest request, retain new drafts, and spend one credit per submission',async({page})=>{
 const f=await setup(page);await page.goto(`/editor/?id=${id}#${f.token}`);
 const title=page.getByLabel("Your Game's Name",{exact:true});
 await title.fill('First requested title');await page.getByRole('button',{name:'Update Game',exact:true}).click();await page.getByRole('button',{name:'Send update',exact:true}).click();
 await expect(page.locator('[data-pending]')).toContainText('Each new submission counts as another update');await expect(title).toBeEnabled();
 await page.reload();await expect(title).toHaveValue('First requested title');expect((await f.store.get(gameKey(id))).updatesUsed).toBe(1);
 await title.fill('Second requested title');await page.reload();await expect(title).toHaveValue('Second requested title');
 await page.getByRole('button',{name:'Update Game',exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'Keep editing',exact:true}).click();
 expect((await f.store.get(gameKey(id))).pending.script.title).toBe('First requested title');expect((await f.store.get(gameKey(id))).updatesUsed).toBe(1);
 await page.getByRole('button',{name:'Update Game',exact:true}).click();await page.getByRole('button',{name:'Send update',exact:true}).click();
 await expect(page.locator('[data-summary]')).toContainText('0 included updates remaining');expect((await f.store.get(gameKey(id))).updatesUsed).toBe(2);expect(f.emails()).toBe(2);
 await page.reload();await expect(title).toHaveValue('Second requested title');await title.fill('Third requested title');
 await page.getByRole('button',{name:'Update Game',exact:true}).click();await expect(page.locator('.game-total')).toContainText('$19');
 expect((await f.store.get(gameKey(id))).pending.script.title).toBe('Second requested title');
 await page.getByRole('button',{name:'Continue to payment'}).click();await expect.poll(()=>page.evaluate(()=>(window as any).lastTransaction)).toBe(txId);
 await f.paid();await page.evaluate(()=>(window as any).paymentCallback({name:'checkout.completed'}));
 await expect(title).toBeEnabled();await expect(title).toHaveValue('Third requested title');expect((await f.store.get(gameKey(id))).updatesUsed).toBe(3);expect(f.emails()).toBe(3);
 await page.reload();await expect(title).toHaveValue('Third requested title');expect((await f.store.get(gameKey(id))).script.title).toBe(script().title);
});
