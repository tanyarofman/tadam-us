import {test,expect} from '@playwright/test';
async function ready(page:any,email='leibov@gmail.com') {
  await page.addInitScript(()=>{const story='Painting, basketball, postcards, pancakes, hiking, sushi, karaoke.';localStorage.setItem('tadam-create-v1',JSON.stringify({v:1,questionCount:8,step:5,sub:0,eventId:'birthday',name:'Alex',title:'Alex Birthday Party Quiz!',host:'ido',answers:{'b-about':story,'b-favorites':story,'b-people':story,'b-quirk':story,extra:story},photos:{}}))});
  let orders=0,comps=0;
  await page.route('**/api/order',async(route:any)=>{orders++;await route.fulfill({json:{ok:true}})});
  await page.route('**/api/complimentary-order',async(route:any)=>{comps++;await route.fulfill({json:{ok:true}})});
  await page.route('https://cdn.paddle.com/**',async(route:any)=>route.fulfill({contentType:'text/javascript',body:'window.Paddle={Environment:{set(){}},Initialize(){},Checkout:{open(){document.body.dataset.checkoutOpened="true"}}};'}));
  await page.goto('/create/#s5-0'); await page.locator('#o-email').fill(email);
  const button=page.locator('[data-order-pay]:visible, [data-bar-next]:visible').last();
  await expect(button).toContainText('Pay');
  const now=new Date('2026-11-29T12:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(+now+1000));
  const down=async()=>{const b=await button.boundingBox();await page.mouse.move(b!.x+b!.width/2,b!.y+b!.height/2);await page.mouse.down()};
  return {button,down,orders:()=>orders,comps:()=>comps};
}
test('ten-second hold completes only the eligible email order and bypasses checkout',async({page})=>{
  const t=await ready(page);await t.down();await page.clock.runFor(9999);expect(t.orders()).toBe(0);expect(t.comps()).toBe(0);
  await page.clock.runFor(1);await page.mouse.up();await expect(page).toHaveURL(/create\/thanks/);
  expect(t.orders()).toBe(1);expect(t.comps()).toBe(1);expect(await page.locator('body').getAttribute('data-checkout-opened')).toBeNull();
});
test('short click still opens Paddle for the eligible email',async({page})=>{
  const t=await ready(page);await t.down();await page.clock.runFor(100);await page.mouse.up();
  await expect(page.locator('body')).toHaveAttribute('data-checkout-opened','true');expect(t.comps()).toBe(0);
});
test('different email cannot activate the hold shortcut',async({page})=>{
  const t=await ready(page,'customer@example.com');await t.down();await page.clock.runFor(10000);expect(t.comps()).toBe(0);
  await page.mouse.up();await expect(page.locator('body')).toHaveAttribute('data-checkout-opened','true');expect(t.comps()).toBe(0);
});
test('leaving the button cancels a partial hold',async({page})=>{
  const t=await ready(page);await t.down();await page.clock.runFor(5000);await page.mouse.move(0,0);await page.clock.runFor(6000);await page.mouse.up();
  expect(t.orders()).toBe(0);expect(t.comps()).toBe(0);await expect(t.button).toContainText('Pay');
});

test('keyboard hold can complete the same shortcut',async({page})=>{
  const t=await ready(page);await t.button.focus();await page.keyboard.down('Space');await page.clock.runFor(10000);await page.keyboard.up('Space');
  await expect(page).toHaveURL(/create\/thanks/);expect(t.comps()).toBe(1);
});
test('touch cancellation and an email change cancel a hold',async({page})=>{
  const t=await ready(page);
  await t.button.dispatchEvent('pointerdown',{button:0,isPrimary:true,pointerType:'touch',pointerId:1});await page.clock.runFor(5000);
  await t.button.dispatchEvent('pointercancel',{pointerType:'touch',pointerId:1});await page.clock.runFor(6000);expect(t.orders()).toBe(0);
  await t.down();await page.clock.runFor(5000);await page.locator('#o-email').fill('someone@example.com');await page.clock.runFor(6000);await page.mouse.up();expect(t.comps()).toBe(0);
});
test('failed complimentary completion stays on review without opening Paddle',async({page})=>{
  const t=await ready(page);
  await page.route('**/api/complimentary-order',async route=>route.fulfill({status:503,json:{error:'unavailable'}}));
  await t.down();await page.clock.runFor(10000);await page.mouse.up();
  await expect(page.locator('[data-order-err]')).toBeVisible();await expect(page.locator('[data-step-count]')).toHaveText('Step 6 of 6');
  expect(await page.locator('body').getAttribute('data-checkout-opened')).toBeNull();
});
