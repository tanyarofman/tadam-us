import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
const next = (page: any) => page.locator('[data-bar-next]').click();
async function start(page: any, event='birthday') {
  await page.goto('/create/?new');
  await expect(page.locator('section[data-step="1"]')).toBeVisible();
  await page.locator(`[data-event="${event}"]`).click();
  await expect(page.locator('[data-step-count]')).toHaveText('Step 1 of 6');
  await page.locator('#f-name').fill('Alex');
}
const STORY = 'Alex loves painting on weekends, plays basketball every Tuesday, collects old postcards and makes the best pancakes.';
const fillAll = async (page: any, text=STORY) => { for (const box of await page.locator('.in-textarea').all()) await box.fill(text); };
async function media(page: any) {
  await next(page);
  for(let i=0;i<2;i++) { await fillAll(page); await next(page); }
  await expect(page.locator('[data-step-count]')).toHaveText('Step 4 of 6');
}
test('all events start directly, use event titles and reach review with enough material', async ({page}) => {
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
  await expect(page.locator('[data-step-count]')).toHaveText('Step 6 of 6');
  await expect(page.locator('[data-pkg][value="vip"]')).toBeChecked();
  await expect(page.locator('[data-pkg][value="basic"]')).toBeDisabled();
  await expect(page.locator('[data-agree]')).toBeHidden();
  expect(errors).toEqual([]);
});
test('reset is confirmed and clears a draft; basic can upgrade',async({page,isMobile})=>{
  await page.goto('/create/?new'); await expect(page.locator('[data-bar-back]')).toBeDisabled();
  if(isMobile) {
    await expect(page.locator('[data-bar]')).toBeHidden();
    await page.getByRole('link',{name:'Close creation and return to homepage'}).click();
    await expect(page).toHaveURL(/\/$/);
  }
  await start(page); await page.locator('#f-extra').fill('12');
  await expect(page.locator('[data-create-close]')).toBeHidden();
  await page.locator('[data-bar-back]').click();
  await expect(page.locator('[data-bar]')).toBeVisible();
  await expect(page.locator('[data-bar-back]')).toHaveText('Reset');
  page.once('dialog',d=>d.dismiss()); await page.locator('[data-bar-back]').click();
  await expect(page.locator('[data-event="birthday"]')).toHaveAttribute('aria-checked','true');
  page.once('dialog',d=>d.accept()); await page.locator('[data-bar-back]').click();
  await expect(page.locator('[data-bar-back]')).toBeDisabled();
  if(isMobile) await expect(page.locator('[data-bar]')).toBeHidden();
  await start(page); await media(page); await next(page); await next(page);
  await expect(page.locator('[data-pkg][value="basic"]')).toBeChecked();
  await expect(page.locator('[data-pkg][value="vip"]')).toBeEnabled();
  await page.locator('.in-pkg').filter({has:page.locator('[value="vip"]')}).click();
  await expect(page.locator('[data-order-pay]')).toHaveText('Pay $149');
});
test('gallery and custom host uploads survive reload and travel with the order',async({page})=>{
  await start(page); await media(page);
  await expect(page.getByRole('button',{name:'Fewer questions',exact:true})).toBeDisabled();
  await page.locator('#question-count').fill('7'); await page.locator('#question-count').blur();
  await expect(page.locator('#question-count')).toHaveValue('8');
  const image={name:'memory.webp',mimeType:'image/webp',buffer:readFileSync('public/create/hosts/ido.webp')};
  await page.locator('[data-gallery-input]').setInputFiles(Array.from({length:3},(_,i)=>({...image,name:`memory${i}.png`})));
  await expect(page.locator('[data-gallery] img')).toHaveCount(3);
  await page.getByLabel('Details for media 1',{exact:true}).fill('Alex and Grandma at the lake, age 8.');
  await page.reload();
  await expect(page.getByLabel('Details for media 1',{exact:true})).toHaveValue('Alex and Grandma at the lake, age 8.');
  await expect(page.locator('[data-gallery] img')).toHaveCount(3);
  await page.locator('[data-gallery-input]').setInputFiles(image);
  await expect(page.locator('[data-media-error]')).toHaveText('Choose up to 3 photos/videos in total.');
  await next(page);
  const firstPicker = page.waitForEvent('filechooser');
  await page.locator('[data-host="custom"]').click();
  await (await firstPicker).setFiles(image);
  await expect(page.locator('[data-host="custom"] img')).toBeVisible();
  await expect(page.locator('[data-host-voice]')).toHaveCount(0);
  const picker = page.waitForEvent('filechooser');
  await page.locator('[data-host="custom"]').click();
  expect((await picker).isMultiple()).toBe(false);
  await (await picker).setFiles({...image,name:'replacement.webp'});
  await expect.poll(()=>page.evaluate(async()=>{
    const db = await new Promise<IDBDatabase>((res,rej)=>{const r=indexedDB.open('tadam-create-media',1);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
    return await new Promise<boolean>((res,rej)=>{const r=db.transaction('draft').objectStore('draft').get('media');r.onsuccess=()=>res(!!r.result?.host && r.result.host.name === "replacement.webp");r.onerror=()=>rej(r.error)});
  })).toBe(true);
  await page.reload(); await expect(page.locator('[data-host="custom"] img')).toBeVisible();
  await expect(page.locator('[data-host-photo]')).not.toHaveAttribute('multiple','');
  await next(page); await expect(page.locator('[data-pkg][value="basic"]')).toBeDisabled();
  await page.route('**/api/game-media?**',async route=>{const url=new URL(route.request().url());await route.fulfill({json:url.searchParams.get('action')==='start'?{asset:'a'.repeat(64),chunkSize:1048576}:{ok:true,asset:'a'.repeat(64)}})});
  let body=''; await page.route('**/api/order',async route=>{body=route.request().postData()||'';await route.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});});
  await page.route('https://cdn.paddle.com/**',route=>route.abort());
  await page.locator('#o-email').fill('test@example.com');
  await page.locator('[data-order-form]').evaluate((form:HTMLFormElement)=>form.requestSubmit());
  await expect.poll(()=>body).toContain('host-photo');
  expect(body).not.toContain('host-voice');
  expect(body).toContain('Alex and Grandma at the lake, age 8.');
  expect(body).toContain('host-photo'); expect(body).toContain('photo-3'); expect(body).toContain('"questionCount":8');
});

test('older saved stories and multiple-choice answers remain editable', async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('tadam-create-v1',JSON.stringify({v:1,step:2,sub:0,eventId:'birthday',name:'Alex',extra:'12',host:'auto',answers:{'b-gift':'Grandpa gave Alex a telescope.'},modes:{'b-age':'choice'},choices:{'b-age':{q:'Favorite cake?',answers:['Chocolate','Vanilla','Lemon','Carrot'],correct:0}},photos:{}})));
  await page.goto('/create/#s2-0'); await next(page);
  await expect(page.locator('[data-pswitch]')).toHaveCount(0);
  await expect(page.locator('[data-attach]')).toHaveCount(0);
  await expect(page.locator('[data-bar-meter]')).toBeVisible();
  await next(page);
  await expect(page.locator('#pt-extra')).toHaveValue(/Grandpa gave Alex a telescope/);
  await expect(page.locator('#pt-extra')).toHaveValue(/Correct: Chocolate/);
});

test('age prompts update on back navigation; shared media controls and Basic requirements stay in sync', async ({page}) => {
  await start(page);
  for (const [age, hint, example] of [['17','school','School'],['18','major','majors'],['23','major','majors'],['24','title/position','designer']]) {
    await page.locator('#f-extra').fill(age); await next(page);
    await expect(page.locator('.in-q__hint')).toContainText(hint);
    await expect(page.locator('#pt-b-about')).toHaveAttribute('placeholder',new RegExp(example));
    await page.locator('[data-bar-back]').click();
  }
  await start(page,'wedding'); await media(page);
  await expect(page.locator('[data-story-lead]')).not.toContainText('Optional.');
  await page.locator('#question-count').fill('12'); await page.locator('#question-count').blur();
  await expect(page.getByRole('button',{name:'More questions',exact:true})).toBeDisabled();
  await next(page); await next(page);
  await expect(page.locator('[data-basic-requirements]')).toHaveText('Reduce questions to 8 to switch to Basic.');
  await page.locator('[data-bar-back]').click();
  const picker = page.waitForEvent('filechooser'); await page.locator('[data-host="custom"]').click();
  await (await picker).setFiles({name:'host.webp',mimeType:'image/webp',buffer:readFileSync('public/create/hosts/ido.webp')});
  await expect(page.locator('[data-host="custom"] img')).toBeVisible();
  await next(page);
  await expect(page.locator('[data-basic-requirements]')).toHaveText('Select one of our hosts and reduce questions to 8 to switch to Basic.');
  await page.locator('[data-bar-back]').click(); await page.locator('[data-bar-back]').click();
  await page.locator('#question-count').fill('8'); await page.locator('#question-count').blur();
  await next(page); await next(page);
  await expect(page.locator('[data-basic-requirements]')).toHaveText('Select one of our hosts to switch to Basic.');
  await page.locator('[data-bar-back]').click(); await page.locator('[data-host="ido"]').click(); await next(page);
  await expect(page.locator('[data-pkg][value="basic"]')).toBeEnabled();
  await expect(page.locator('[data-pkg][value="basic"]')).toBeChecked();
  await expect(page.locator('[data-basic-requirements]')).toBeHidden();
});

test('older drafts keep extra photos visible until the user removes them', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('tadam-create-v1',JSON.stringify({v:1,questionCount:6,step:3,sub:2,eventId:'birthday',name:'Alex',answers:{extra:'One, two, three, four, five, six, seven, eight, nine, ten.','b-about':'One, two, three, four, five, six.'},photos:{one:'one.webp',two:'two.webp',three:'three.webp',four:'four.webp'}})));
  await page.goto('/create/#s3-2');
  await expect(page.locator('[data-gallery-count]')).toHaveText('4/3');
  await expect(page.locator('#question-count')).toHaveValue('8');
  await expect(page.locator('[data-media-error]')).toContainText('Please remove 1 photo');
  await next(page); await expect(page.locator('[data-step-count]')).toHaveText('Step 4 of 6');
  await page.getByRole('button',{name:'Remove media 4',exact:true}).click();
  await expect(page.locator('[data-gallery-count]')).toHaveText('3/3');
  await next(page); await expect(page.locator('[data-step-count]')).toHaveText('Step 5 of 6');
});


test('event prompts personalize names and retain retired stories from current drafts', async ({page}) => {
  await start(page, 'bachelor');
  await page.locator('#f-extra').fill('Sam');
  await next(page);
  await expect(page.locator('label[for="pt-h-partner"]')).toHaveText("Tell us about Alex and Sam's relationship");
  await page.locator('#pt-h-partner').fill('We met on a hiking trip.');
  await page.locator('[data-bar-back]').click();
  await page.locator('#f-extra').fill('');
  await next(page);
  await expect(page.locator('label[for="pt-h-partner"]')).toHaveText('Who is Alex marrying, and how did it start?');
  await expect(page.locator('#pt-h-partner')).toHaveValue('We met on a hiking trip.');
  await start(page, 'bar-bat');
  await page.locator('#f-extra').fill('13'); await next(page);
  await expect(page.locator('.in-q__hint')).toContainText("school, collections");
  await expect(page.locator('label[for="pt-y-favs"]')).toHaveText('Their current obsessions');
  await page.locator('#pt-y-favs').fill('Soccer and sushi.');
  await expect(page.locator('label[for="pt-y-guests"]')).toHaveText('Who is in the crew?');
  await page.locator('#pt-y-guests').fill('School friends Ben and Mia.');
  await page.reload();
  await expect(page.locator('#pt-y-guests')).toHaveValue('School friends Ben and Mia.');
  await page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('tadam-create-v1')!);
    state.answers['y-family']='Mom Sarah and brother Ben.';
    state.answers['y-prep']='Practiced with Grandpa.';
    state.answers['y-favorites-more']='Percy Jackson and PlayStation.';
    state.answers.extra='A funny camping story.';
    state.step=3;state.sub=1;
    localStorage.setItem('tadam-create-v1',JSON.stringify(state));
  });
  await page.reload();
  await expect(page.locator('#pt-extra')).toHaveValue(/Mom Sarah and brother Ben/);
  await expect(page.locator('#pt-extra')).toHaveValue(/Practiced with Grandpa/);
  await expect(page.locator('#pt-extra')).toHaveValue(/A funny camping story/);
  await expect(page.locator('#pt-extra')).toHaveValue(/Percy Jackson and PlayStation/);
  const saved=await page.locator('#pt-extra').inputValue();
  await page.reload();await expect(page.locator('#pt-extra')).toHaveValue(saved);
});

test('speech stays in the answer box without changing its size and survives reload', async ({page}, testInfo) => {
  // Compare layout after disabling the intentional screen-entry animation.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(() => {
    (window as any).SpeechRecognition = class {
      onresult:any; onend:any; onerror:any;
      start(){(window as any).testRecognition=this;}
      stop(){this.onend?.();}
    };
  });
  await start(page);
  if(testInfo.project.name.includes('mobile')) {
    const input=await page.locator('#f-name').boundingBox();
    const footer=await page.locator('[data-bar]').boundingBox();
    expect(input!.height).toBeLessThanOrEqual(60);
    expect(footer!.height).toBeLessThan(90);
  }
  await next(page);
  const card=page.locator('[data-prompt="b-about"]');
  const answer=card.locator('.in-answer');
  const input=page.locator('#pt-b-about');
  await input.fill('Alex likes soccer.');
  const before=await answer.boundingBox();
  await card.getByRole('button',{name:'Record your answer',exact:true}).click();
  await expect(page.getByRole('button',{name:'Stop recording',exact:true})).toBeVisible();
  const status=page.locator('[data-rec="b-about"]');
  await expect(status).toContainText('Recording…');
  const recording=await answer.boundingBox();
  expect(recording!.height).toBeCloseTo(before!.height,0);
  expect(recording!.y).toBeCloseTo(before!.y,0);
  await page.evaluate(() => (window as any).testRecognition.onresult({resultIndex:0,results:[{0:{transcript:'And plays guitar'},isFinal:false}]}));
  await expect(input).toHaveValue('Alex likes soccer. And plays guitar');
  await expect(page.getByText('What we heard:',{exact:false})).toHaveCount(0);
  expect((await answer.boundingBox())!.height).toBeCloseTo(before!.height,0);
  await page.evaluate(() => (window as any).testRecognition.onresult({resultIndex:0,results:[{0:{transcript:'And plays guitar.'},isFinal:true}]}));
  await expect(input).toHaveValue('Alex likes soccer. And plays guitar.');
  await expect(page.locator('[data-save]')).toHaveText('Saved');
  await page.getByRole('button',{name:'Stop recording',exact:true}).click();
  await expect(status).toBeHidden();
  expect((await answer.boundingBox())!.height).toBeCloseTo(before!.height,0);
  await page.reload();
  await expect(input).toHaveValue('Alex likes soccer. And plays guitar.');
  await expect(status).toBeHidden();
});

test('no payment without material for 8 questions, but every screen can be seen first; chips and a shortcut help get there', async ({page}) => {
  await start(page);
  await next(page);
  await expect(page.locator('.in-textarea')).toHaveCount(3);
  await expect(page.locator('[data-meter-text]')).toHaveText('Your stories become the questions');
  await expect(page.locator('[data-meter-lights] .is-on')).toHaveCount(0);
  await expect(page.locator('[data-enough]')).toBeHidden();
  await page.getByRole('button',{name:'+ Hobby'}).click();
  await expect(page.locator('#pt-b-about')).toHaveValue('Hobby: ');
  await expect(page.locator('[data-meter-text]')).toHaveText('Your stories become the questions');
  await expect(page.locator('[data-meter-lights] .is-on')).toHaveCount(0);
  await next(page); await next(page);
  await expect(page.locator('[data-more-need-text]')).toContainText('any time before you pay');
  await expect(page.locator('[data-bar-next]')).toHaveAttribute('aria-disabled','false');
  // no stories and no photos: the hosts and the price can still be seen
  let orders=0; await page.route('**/api/order',r=>{orders++; return r.abort();});
  await next(page);
  await expect(page.locator('section[data-step="4"]')).toBeVisible();
  await next(page);
  // with the preview on for this build there is one more screen, asking for a story
  if(await page.locator('section[data-step="4"]').isVisible()) await next(page);
  await expect(page.locator('[data-step-count]')).toHaveText('Step 6 of 6');
  await expect(page.locator('[data-order-need-text]')).toContainText('at least 8 questions, and we have enough for 0');
  const pay=page.locator('[data-order-pay]:visible, [data-bar-next]:visible').first();
  await expect(pay).toHaveText('Add more stories');
  await page.locator('#o-email').fill('test@example.com');
  await pay.click();
  await expect(page.locator('[data-step-count]')).toHaveText('Step 2 of 6');
  expect(orders).toBe(0);
  await fillAll(page,'Painting, basketball, postcards, pancakes, hiking, sushi, karaoke.');
  await expect(page.locator('[data-nudge="b-about"]')).toContainText('+3 questions');
  await expect(page.locator('[data-meter-text]')).toHaveText('9 questions covered. You have a game!');
  await expect(page.locator('[data-meter-lights] .is-on')).toHaveCount(9);
  await page.locator('[data-enough]').click();
  await expect(page.locator('[data-step-count]')).toHaveText('Step 4 of 6');
  await page.goto('/create/#s5-0'); await page.reload();
  await expect(page.locator('[data-order-need]')).toBeHidden();
  await expect(pay).toHaveText(/^Pay \$/);
});
