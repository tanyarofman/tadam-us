import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
const next = (page: any) => page.locator('[data-bar-next]').click();
async function start(page: any, event='birthday') {
  await page.goto('/create/?new');
  await expect(page.locator('section[data-step="1"]')).toBeVisible();
  await page.locator(`[data-event="${event}"]`).click();
  await expect(page.locator('[data-step-count]')).toHaveText('Step 1 of 10');
  await page.locator('#f-name').fill('Alex');
}
async function media(page: any) {
  await next(page);
  for(let i=0;i<6;i++) await next(page);
  await expect(page.locator('[data-step-count]')).toHaveText('Step 8 of 10');
}
test('all events start directly, use event titles and allow empty stories through review', async ({page}) => {
  const errors:string[]=[]; page.on('pageerror', e=>errors.push(e.message));
  const titles:Record<string,string>={birthday:'Alex Birthday Party Quiz!','round-birthday':'Alex Birthday Party Quiz!','bar-bat':"Alex's Mitzvah Party Quiz!",farewell:"Alex's Retirement Party Quiz!",bachelor:'Alex Is Getting Married Party Quiz!',shower:"Alex's Baby Shower Quiz!",wedding:'Alex Wedding Party Quiz!',anniversary:'Alex Anniversary Quiz!',family:'Alex Quiz!',reunion:'Alex Quiz!',teambuilding:'Alex Quiz!',toast:'Alex Quiz!'};
  for(const [id,title] of Object.entries(titles)) {
    await start(page,id);
    await expect(page.locator('[data-title-preview]')).toHaveText(title);
  }
  await start(page);
  for(const [age,ordinal] of [['3','3rd'],['8','8th'],['12','12th'],['21','21st'],['112','112th']]) {
    await page.locator('#f-extra').fill(age);
    await expect(page.locator('[data-title-preview]')).toHaveText(`Alex's ${ordinal} Birthday Party Quiz!`);
  }
  await media(page);
  await page.locator('#question-count').fill('9'); await page.locator('#question-count').blur();
  await next(page);
  await expect(page.locator('[data-host]')).toHaveCount(6);
  await expect(page.getByText('Pick for me',{exact:true})).toHaveCount(0);
  await next(page);
  await expect(page.locator('[data-step-count]')).toHaveText('Step 10 of 10');
  await expect(page.locator('[data-pkg][value="vip"]')).toBeChecked();
  await expect(page.locator('[data-pkg][value="basic"]')).toBeDisabled();
  await expect(page.locator('[data-agree]')).toBeHidden();
  expect(errors).toEqual([]);
});
test('reset is confirmed and clears a draft; basic can upgrade',async({page})=>{
  await page.goto('/create/?new'); await expect(page.locator('[data-bar-back]')).toBeDisabled();
  await start(page); await page.locator('#f-extra').fill('12');
  await page.locator('[data-bar-back]').click();
  await expect(page.locator('[data-bar-back]')).toHaveText('Reset');
  page.once('dialog',d=>d.dismiss()); await page.locator('[data-bar-back]').click();
  await expect(page.locator('[data-event="birthday"]')).toHaveAttribute('aria-checked','true');
  page.once('dialog',d=>d.accept()); await page.locator('[data-bar-back]').click();
  await expect(page.locator('[data-bar-back]')).toBeDisabled();
  await start(page); await media(page); await next(page); await next(page);
  await expect(page.locator('[data-pkg][value="basic"]')).toBeChecked();
  await expect(page.locator('[data-pkg][value="vip"]')).toBeEnabled();
  await page.locator('.in-pkg').filter({has:page.locator('[value="vip"]')}).click();
  await expect(page.locator('[data-order-pay]')).toHaveText('Pay $149');
});
test('gallery and custom host uploads survive reload and travel with the order',async({page})=>{
  await start(page); await media(page);
  const image={name:'memory.webp',mimeType:'image/webp',buffer:readFileSync('public/create/hosts/ido.webp')};
  await page.locator('[data-gallery-input]').setInputFiles(Array.from({length:5},(_,i)=>({...image,name:`memory${i}.png`})));
  await expect(page.locator('[data-gallery] img')).toHaveCount(5);
  await page.locator('[data-gallery-input]').setInputFiles(image);
  await expect(page.locator('[data-media-error]')).toHaveText('Choose up to 5 photos in total.');
  await next(page); await page.locator('[data-host="custom"]').click();
  await page.locator('[data-host-photo]').setInputFiles(image);
  await expect(page.locator('[data-voice-wrap]')).toBeVisible();
  await page.locator('[data-host-voice]').setInputFiles({name:'voice.wav',mimeType:'audio/wav',buffer:Buffer.from('RIFF0000WAVEfmt ')});
  await expect.poll(()=>page.evaluate(async()=>{
    const db = await new Promise<IDBDatabase>((res,rej)=>{const r=indexedDB.open('tadam-create-media',1);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
    return await new Promise<boolean>((res,rej)=>{const r=db.transaction('draft').objectStore('draft').get('media');r.onsuccess=()=>res(!!r.result?.host && !!r.result?.voice);r.onerror=()=>rej(r.error)});
  })).toBe(true);
  await page.reload(); await expect(page.locator('[data-host-preview] img')).toBeVisible();
  await expect(page.locator('[data-voice-name]')).toHaveText('voice.wav');
  await next(page); await expect(page.locator('[data-pkg][value="basic"]')).toBeDisabled();
  let body=''; await page.route('**/api/order',async route=>{body=route.request().postData()||'';await route.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});});
  await page.route('https://cdn.paddle.com/**',route=>route.abort());
  await page.locator('#o-email').fill('test@example.com');
  await page.locator('[data-order-form]').evaluate((form:HTMLFormElement)=>form.requestSubmit());
  await expect.poll(()=>body).toContain('host-voice');
  expect(body).toContain('host-photo'); expect(body).toContain('photo-5'); expect(body).toContain('"questionCount":8');
});

test('older saved stories and multiple-choice answers remain editable', async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('tadam-create-v1',JSON.stringify({v:1,step:2,sub:0,eventId:'birthday',name:'Alex',extra:'12',host:'auto',answers:{'b-gift':'Grandpa gave Alex a telescope.'},modes:{'b-age':'choice'},choices:{'b-age':{q:'Favorite cake?',answers:['Chocolate','Vanilla','Lemon','Carrot'],correct:0}},photos:{}})));
  await page.goto('/create/'); await next(page);
  await expect(page.locator('[data-pswitch]')).toHaveCount(0);
  await expect(page.locator('[data-attach]')).toHaveCount(0);
  await expect(page.locator('[data-bar-meter]')).toBeHidden();
  for(let i=0;i<5;i++) await next(page);
  await expect(page.locator('#pt-extra')).toHaveValue(/Grandpa gave Alex a telescope/);
  await expect(page.locator('#pt-extra')).toHaveValue(/Correct: Chocolate/);
});
