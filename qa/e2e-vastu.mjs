/** Vastu local e2e; requires the isolated QA fixture and Astro dev server. */
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
const axe=readFileSync(new URL("./node_modules/axe-core/axe.min.js",import.meta.url),"utf8");
const root="http://127.0.0.1:4332";
const screenshotDir=new URL("../_bmad-output/vastu/qa/",import.meta.url);
const browser=await chromium.launch({channel:"chrome",headless:true});
const results=[];
const check=(condition,label)=>{results.push({label,pass:!!condition});console.log(condition?"PASS":"FAIL",label);};
const paths=["","residential/","industrial/","office/","tools/","tools/direction/","tools/checklist/","learn/","consultation/"];
try{
  const desktop=await browser.newPage({viewport:{width:1440,height:900}});
  for(const prefix of ["","/hi"]){
    for(const path of paths){
      const response=await desktop.goto(`${root}${prefix}/vastu/${path}`,{waitUntil:"domcontentloaded"});
      await desktop.locator(".vastu-page h1").waitFor({state:"visible"});
      check(response?.status()===200&&await desktop.locator(".vastu-page h1").count()===1,`${prefix}/vastu/${path} loads`);
    }
    await desktop.goto(`${root}${prefix}/vastu/`);
    await desktop.evaluate(()=>document.fonts.ready);
    const nav=desktop.locator(".nav-mega");
    check(await nav.isVisible()&&await nav.locator(".nav-tab").count()===10,`1440 ${prefix||"en"} ten tabs`);
    const bounds=await desktop.evaluate(()=>{
      const nav=document.querySelector(".nav-mega").getBoundingClientRect();
      const header=document.querySelector(".site-header-inner");
      const left=header.firstElementChild.getBoundingClientRect(),right=header.lastElementChild.getBoundingClientRect();
      return {nav:nav.toJSON(),left:left.toJSON(),right:right.toJSON(),width:innerWidth,scroll:document.documentElement.scrollWidth};
    });
    check(bounds.nav.left>=bounds.left.right-1&&bounds.nav.right<=bounds.right.left+1&&bounds.scroll<=bounds.width+1,`1440 ${prefix||"en"} chrome fits`);
    const trigger=nav.locator(`a[href="${prefix}/vastu/"]`);
    check(await trigger.getAttribute("aria-current")==="page",`${prefix||"en"} active Vastu`);
    await trigger.hover();
    const panel=nav.locator("#mm-vastu");
    await panel.waitFor({state:"visible",timeout:5000});
    if(!prefix)await desktop.screenshot({path:new URL("desktop-megamenu.png",screenshotDir).pathname.replace(/^\/(?=[A-Z]:)/i,"")});
    check(await panel.isVisible()&&await panel.locator(".mm-title").count()===6,`${prefix||"en"} six hover groups`);
    await trigger.focus(); await desktop.keyboard.press("Escape");
    check(!(await panel.isVisible()),`${prefix||"en"} escape closes`);
    await trigger.focus();await desktop.keyboard.press("Enter");
    check(new URL(desktop.url()).pathname===`${prefix}/vastu/`,`${prefix||"en"} main tab navigates`);
  }
  for(const width of [1280,1024,360]){
    const mobile=await browser.newPage({viewport:{width,height:800},isMobile:width===360,hasTouch:true});
    await mobile.goto(root+"/hi/vastu/");
    check(await mobile.locator(".nav-mega").isHidden(),`${width} drawer mode`);
    await mobile.locator("[data-drawer-toggle]").click();
    const accordion=mobile.locator("#mobile-drawer .acc").filter({has:mobile.locator('a[href="/hi/vastu/"]')});
    await accordion.locator("[data-acc-toggle]").click();
    check(await accordion.locator("[data-acc-panel]").isVisible(),`${width} mobile Vastu accordion`);
    if(width===360)await mobile.screenshot({path:new URL("mobile-hindi-menu.png",screenshotDir).pathname.replace(/^\/(?=[A-Z]:)/i,"")});
    check(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${width} no page overflow`);
    await mobile.close();
  }
  await desktop.goto(root+"/vastu/tools/direction/");
  await desktop.evaluate(axe); const violations=await desktop.evaluate(async()=> (await window.axe.run(".vastu-page",{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}})).violations.map(v=>v.id));
  check(violations.length===0,"Direction page accessibility: "+violations.join(","));
  await desktop.locator('[name=bearing]').fill("135");
  await desktop.locator('[name=uncertainty]').fill("0");
  await desktop.locator('[data-vastu-tool] button[type=submit]').click();
  await desktop.locator('[data-vastu-result]').getByText("Possible sectors: SE").waitFor();
  check(true,"Direction finder true bearing");
  await desktop.locator('[name=bearing]').fill("22.5");
  await desktop.locator('[name=uncertainty]').fill("1");
  await desktop.locator('[data-vastu-tool] button[type=submit]').click();
  await desktop.locator('[data-vastu-result]').getByText("Possible sectors: N, NE").waitFor();
  check(true,"Compass ambiguity preserved");
  await desktop.goto(root+"/hi/vastu/tools/checklist/");
  await desktop.locator('[name=room_type]').first().selectOption("kitchen");
  await desktop.locator('[name=room_bearing]').first().fill("135");
  await desktop.locator('[name=room_uncertainty]').first().fill("0");
  await desktop.locator('[data-add-room]').click();
  await desktop.locator('[name=room_type]').nth(1).selectOption("living-room");
  await desktop.locator('[name=room_bearing]').nth(1).fill("0");
  await desktop.locator('[name=room_uncertainty]').nth(1).fill("0");
  await desktop.locator('[data-vastu-tool] button[type=submit]').click();
  await desktop.locator('[data-vastu-result]').getByText(/qa-synthetic-only/).waitFor();
  check((await desktop.locator('[data-vastu-result]').innerText()).includes("1 / 2"),"Hindi checklist distinguishes assessed/unassessed");
  check(await desktop.locator('[data-vastu-result] a').count()===2,"Cited history links rendered");
  check((await desktop.locator('[data-vastu-result]').innerText()).includes("रिपोर्ट प्रारूप संस्करण"),"Versioned Hindi report template");
  await desktop.goto(root+"/vastu/upload/");
  check(await desktop.locator("#plan-form").isHidden(),"Upload page without invitation is gated");
  await desktop.goto(root+"/vastu/consultation/");
  await desktop.locator("#bk-name").fill("Synthetic QA");
  await desktop.locator("#bk-phone").fill("9876543210");
  await desktop.locator("#bk-city").fill("Delhi");
  await desktop.locator("#bk-property-type").selectOption("industrial");
  await desktop.locator("#bk-privacy").check();
  await desktop.locator("[data-booking-endpoint] button[type=submit]").click();
  await desktop.locator('[data-booking-result]').getByText("Your Vastu enquiry has been received.").waitFor({timeout:15000});
  const saved=await (await fetch("http://127.0.0.1:3198/_qa/saved")).json();
  check(saved?.vastu_details?.property_type==="industrial"&&saved?.vastu_details?.city==="Delhi"&&saved?.birth_details===null,"Structured legacy enquiry integration, no birth data");
}finally{await browser.close();}
console.log(`${results.filter(r=>r.pass).length}/${results.length} passed`);
if(results.some(r=>!r.pass))process.exitCode=1;
