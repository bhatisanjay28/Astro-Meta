import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const root=process.env.VASTU_TEST_URL??"https://vyotish.com";
const browser=await chromium.launch({channel:"chrome",headless:true});
const expected={residential:["entrance","living-room","kitchen","dining","bedroom","child-bedroom","guest-room","worship","study","storage","toilet","stairs","balcony","water-tank","parking","centre"],industrial:["entrance","administration","boiler","generator","machinery","raw-material-storage","finished-goods-storage","dispatch","effluent","electrical","loading","security","parking","toilet","canteen","production","utilities","expansion"],office:["entrance","reception","owner-cabin","workstation","meeting-room","accounts","server-room","pantry","toilet","display","stockroom","stairs"]};
try{
 const widths=process.env.VASTU_TEST_WIDTHS?process.env.VASTU_TEST_WIDTHS.split(",").map(Number):[360,768,1024,1440];
 for(const prefix of ["","/hi"])for(const width of widths){
  const page=await browser.newPage({viewport:{width,height:900}});
  if(root.includes("127.0.0.1"))await page.route(/\/api\/v1\/vastu\/(?:evaluate|direction)$/,async route=>{if(route.request().method()==="OPTIONS"){await route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"}});return;}const response=await route.fetch({headers:{...route.request().headers(),origin:"https://vyotish.com"}});await route.fulfill({response,headers:{...response.headers(),"access-control-allow-origin":"*"}});});
  const base=root+prefix;
  assert.equal((await page.goto(base+"/vastu/tools/checklist/")).status(),200);
  await page.locator("[name=room_type] option").first().waitFor({state:"attached"});
  const consent=page.locator("[data-consent-ok]");if(await consent.isVisible())await consent.click();
  for(const [property,areas] of Object.entries(expected)){
   await page.locator("[data-vastu-tool] [name=property_type]").selectOption(property);
   for(const scope of property==="residential"?["unit","building"]:["site","building"]){
    await page.locator("[name=scope]").selectOption(scope);
    const values=await page.locator("[name=room_type] option").evaluateAll(nodes=>nodes.map(node=>node.value));assert.deepEqual(values,areas,`${prefix} ${width} ${property} ${scope}`);
   }
  }
  await page.locator("[data-vastu-tool] [name=property_type]").selectOption("residential");
  await page.locator("[data-vastu-tool] [name=property_subtype]").selectOption("house");assert.equal(await page.locator("[data-scope-label]").isVisible(),false);
  await page.locator("[data-vastu-tool] [name=property_subtype]").selectOption("flat");await page.locator("[name=scope]").selectOption("unit");
  await page.locator("[name=room_type]").selectOption("kitchen");await page.locator("[data-vastu-tool] [name=model]").selectOption("compass16");assert.equal(await page.locator("[name=room_sector] option").count(),17);
  await page.locator("[name=room_sector]").selectOption("135");await page.reload();assert.equal(await page.locator("[name=room_type]").inputValue(),"kitchen");assert.equal(await page.locator("[name=room_bearing]").inputValue(),"135");
  await page.locator("[data-vastu-tool] button[type=submit]").click();await page.locator(".vastu-report").waitFor();assert.equal(await page.locator(".zones16 .vastu-zone").count(),17);assert.equal(await page.locator(".vastu-chart-item strong").first().textContent(),"1 / 1");
  const image=await page.evaluate(()=>{const c=document.createElement("canvas");c.width=800;c.height=600;const ctx=c.getContext("2d");ctx.fillStyle="#ffffff";ctx.fillRect(0,0,800,600);ctx.strokeStyle="#243746";ctx.lineWidth=4;ctx.strokeRect(10,10,780,580);ctx.strokeRect(410,310,375,270);ctx.fillStyle="#243746";ctx.font="24px Arial";ctx.fillText("Kitchen",500,440);return c.toDataURL("image/png").split(",")[1];});
  await page.locator("[name=plan_image]").setInputFiles({name:"fixture-plan.png",mimeType:"image/png",buffer:Buffer.from(image,"base64")});
  await page.locator("[name=plan_north]").fill("0");await page.locator("[name=area_rect]").fill("65,65,20,20");
  await page.locator("[data-vastu-tool] button[type=submit]").click();await page.locator(".plan-result .plan-outline.aligns").waitFor();assert.equal(await page.locator(".plan-result .plan-outline").count(),2);assert.equal(await page.locator("#bk-plan").evaluate(el=>el.files.length),1);
  assert.equal(await page.locator(".plan-legend li").count(),1);const marker=page.locator(".plan-result .plan-marker-link");await marker.focus();await marker.press("Enter");assert.equal(new URL(page.url()).hash,"#vastu-finding-room-1");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(process.env.VASTU_SCREENSHOT_DIR&&[360,1440].includes(width))await page.locator(".vastu-report").screenshot({path:`${process.env.VASTU_SCREENSHOT_DIR}/plan-${prefix?'hi':'en'}-${width}.png`});
  await page.goto(base+"/vastu/room-guide/");for(const [property,areas] of Object.entries(expected)){await page.locator(`[data-property-tab="${property}"]`).click();assert.equal(await page.locator(`[data-guide-property="${property}"] article[data-guide-area]:visible`).count(),areas.length);}
  await page.goto(base+"/vastu/consultation/");assert.ok(await page.locator("#bk-lang").isVisible());assert.ok(await page.locator("#bk-city").isVisible());assert.ok(await page.locator("#bk-plan").isVisible());
  await page.locator("#bk-property-subtype option").first().waitFor({state:"attached"});
  await page.locator("#bk-property-type").selectOption("industrial");assert.deepEqual(await page.locator("#bk-property-subtype option").evaluateAll(nodes=>nodes.map(n=>n.value)),["factory","warehouse","workshop"]);
  if(width===1440){
    let enquiry=null,uploaded=false;
    const cors={"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS, GET","access-control-allow-headers":"content-type, authorization, x-vastu-consent"};
    await page.route("**/api/v1/places/autocomplete?*",route=>route.fulfill({json:{data:{suggestions:[{place_id:"city:delhi",main:"Delhi",secondary:"India",label:"Delhi, India"}]}},headers:cors}));
    await page.route("**/api/v1/places/resolve?*",route=>route.fulfill({json:{data:{place_id:"city:delhi",lat:28.6,lng:77.2,tz:"Asia/Kolkata",label:"Delhi, India"}},headers:cors}));
    await page.route("**/api/v1/requests/consultation",route=>{if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers:cors});enquiry=route.request().postDataJSON();return route.fulfill({status:201,json:{data:{id:"test-fixture",plan_upload:{token:"a".repeat(64)}}},headers:cors});});
    await page.route("**/api/v1/vastu/uploads",route=>{if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers:cors});uploaded=route.request().headers().authorization===`Bearer ${"a".repeat(64)}`;return route.fulfill({status:201,json:{data:{state:"quarantine"}},headers:cors});});
    await page.evaluate(()=>{window.VyotishTurnstile={ensure(){},getToken:async()=>"test-fixture"}});
    await page.locator("#bk-name").fill("Test Fixture");await page.locator("#bk-phone").fill("9876543210");await page.locator("#bk-city").fill("Del");await page.getByRole("option",{name:/Delhi/}).click();await page.locator("[data-place-selected=true]").waitFor();
    const clear=page.locator("#bk-city").locator("xpath=ancestor::*[@data-place-field]").locator("[data-place-clear]");await clear.click();assert.equal(await page.locator("#bk-city").inputValue(),"");await page.locator("#bk-city").fill("Del");await page.getByRole("option",{name:/Delhi/}).click();await page.locator("[data-place-selected=true]").waitFor();
    await page.locator("#bk-property-subtype").selectOption("warehouse");await page.locator("#bk-lang").selectOption(prefix?"hi":"en");await page.locator("#bk-privacy").check();await page.locator("#bk-plan").setInputFiles({name:"fixture.png",mimeType:"image/png",buffer:Buffer.from(image,"base64")});await page.locator("#bk-plan-consent").check();
    await page.locator("#book button[type=submit]").click();await page.waitForFunction(()=>/private review|निजी समीक्षा/.test(document.querySelector("[data-booking-result]")?.textContent??""));assert.equal(enquiry.vastu_details.property_subtype,"warehouse");assert.equal(enquiry.vastu_details.lang,prefix?"hi":"en");assert.equal(enquiry.plan_upload_consent,true);assert.ok(uploaded);
    console.log(`${prefix||"en"} enquiry form, city clear and consented upload passed using isolated browser API fixtures`);
  }
  for(const path of ["","residential/","industrial/","office/","tools/","tools/direction/","learn/","learn-brihat-samhita/","learn-manasara/","learn-agni-purana/"]){const response=await page.goto(base+"/vastu/"+path);assert.equal(response.status(),200);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
  await page.goto(base+"/vastu/tools/direction/");await page.locator('[name=model]').selectOption('compass16');await page.locator('[name=known_sector]').selectOption('22.5');await page.locator('[data-vastu-tool] button[type=submit]').click();await page.locator('[data-vastu-result] a[href*="checklist"]').click();await page.locator('[data-vastu-tool]').getByText(/Saved entrance facing|सहेजी प्रवेश दिशा/).waitFor();
  await page.goto(base+"/vastu/");
  if(width===1440){const trigger=page.locator(`.nav-mega a[href="${prefix}/vastu/"]`);await trigger.hover();const menu=page.locator('.nav-mega #mm-vastu');await menu.waitFor({state:'visible'});assert.equal(await menu.locator(`a[href="${prefix}/vastu/room-guide/"]`).count(),1);assert.equal(await menu.locator(`a[href="${prefix}/vastu/learn-agni-purana/"]`).count(),1);}
  if(width===360){await page.locator('[data-drawer-toggle]').click();const accordion=page.locator('#mobile-drawer .acc').filter({has:page.locator(`a[href="${prefix}/vastu/"]`)});await accordion.locator('[data-acc-toggle]').click();assert.ok(await accordion.locator('[data-acc-panel]').isVisible());assert.equal(await accordion.locator(`a[href="${prefix}/vastu/room-guide/"]`).count(),1);}
  console.log(`${prefix||"en"} ${width}px: property matrix, scope, 16 sectors, persistence, annotated plan, guide, form and links passed`);await page.close();
 }
}finally{await browser.close();}
