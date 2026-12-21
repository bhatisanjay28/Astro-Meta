import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const root=process.env.VASTU_TEST_URL??"http://127.0.0.1:4330";
const api=process.env.VASTU_TEST_API??"http://127.0.0.1:3197/api/v1/vastu";
const expected={residential:16,industrial:18,office:12};
const chosen={residential:"kitchen",industrial:"production",office:"reception"};
const forbidden=/Housing\.com|Aparna|ArchiCrew|Layered Vastu|Different traditional views|Needs sourced rule|Verified traditional rule|परंपराओं में मतभेद|स्रोतयुक्त नियम आवश्यक|स्रोत सत्यापित पारंपरिक नियम|(?:chapter|verse|अध्याय|श्लोक)\s*\d+|Chidambaram|Acharya/i;
const privateKey=/"(?:source_refs|sources|evidence_status|school|references|observations)"\s*:/;
for(const lang of ["en","hi"]){
  const guide=(await (await fetch(`${api}/pages/room-guide?lang=${lang}`)).json()).data;
  assert.equal(guide.sections.length,46);
  assert.equal(new Set(guide.sections.map(x=>x.detail.observation)).size,46);
  assert.equal(guide.sections.filter(x=>x.recommendation).length,2);
  assert.ok(!privateKey.test(JSON.stringify(guide)));
  for(const [property,count] of Object.entries(expected)){
    const areas=guide.sections.filter(x=>x.property_type===property);
    assert.equal(areas.length,count);
    const result=await fetch(`${api}/evaluate`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({property_type:property,scope:property==="residential"?"unit":"site",lang,floors:[{key:"floor",spaces:areas.map((a,i)=>({key:`area-${i}`,type:a.space_type,direction:{model:"compass8",reference:"true",bearing:135,uncertainty:0}}))}]})});
    assert.equal(result.status,200);
    const payload=(await result.json()).data;
    assert.equal(payload.findings.length,count);
    assert.equal(payload.findings.filter(x=>x.recommendation).length,property==="residential"?2:0);
    assert.ok(!privateKey.test(JSON.stringify(payload)));
    assert.ok(payload.findings.every(f=>f.detail?.observation&&f.guidance&&f.remedy));
  }
}
console.log("API: all 92 localized area results, public provenance allowlist and two verified comparisons passed");
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  for(const lang of ["en","hi"]){
    for(const width of [360,768,1024,1440]){
      const prefix=lang==="hi"?"/hi":"";
      const page=await browser.newPage({viewport:{width,height:900}});
      const base=root+prefix;
      try{
        assert.equal((await page.goto(`${base}/vastu/room-guide/`)).status(),200);
        const consent=page.locator("[data-consent-ok]");if(await consent.isVisible())await consent.click();
        await page.locator("[data-search-controls]").waitFor();
        for(const [property,count] of Object.entries(expected)){
          await page.locator(`[data-property-tab="${property}"]`).click();
          await page.waitForFunction(p=>document.querySelector(`[data-property-tab="${p}"]`)?.getAttribute("aria-current")==="page",property);
          const group=page.locator(`[data-guide-property="${property}"]`);
          assert.equal(await group.locator("article[data-guide-area]:visible").count(),count);
          const target=group.locator(`#area-${property}-${chosen[property]}`);
          const title=await target.locator("h3").innerText();
          await page.locator("#area-search").fill(title);
          assert.equal(await group.locator("article[data-guide-area]:visible").count(),1);
          await target.locator("summary").click();
          assert.equal(await target.locator("details").getAttribute("open"),"");
          await page.locator("#area-search").fill("xyz-no-exact-area");
          assert.equal(await group.locator("article[data-guide-area]:visible").count(),0);
          await page.locator("[data-clear-search]").click();
          assert.equal(await group.locator("article[data-guide-area]:visible").count(),count);
          await page.goto(`${base}/vastu/room-guide/?property=${property}&area=${chosen[property]}`);
          await page.waitForFunction(id=>document.activeElement?.id===id,`area-${property}-${chosen[property]}`);
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
          assert.ok(!forbidden.test(await page.locator(".vastu-page").innerText()));
        }
        await page.goto(`${base}/vastu/room-guide/?property=industrial&area=production`);
        await page.locator("#area-industrial-production .checklist-link").click();
        await page.locator("[name=room_type] option").first().waitFor({state:"attached"});
        assert.equal(await page.locator("[data-vastu-tool] [name=property_type]").inputValue(),"industrial");
        assert.equal(await page.locator("[name=room_type]").first().inputValue(),"production");
        await page.locator("[name=room_sector]").first().selectOption("135");
        await page.locator("[data-vastu-tool] button[type=submit]").click();
        await page.locator(".vastu-report").waitFor({timeout:10000});
        const link=page.locator(".vastu-report-card a[href*=room-guide]");
        assert.match(await link.getAttribute("href"),/property=industrial&area=production/);
        assert.ok(!forbidden.test(await page.locator(".vastu-report").innerText()));
        await link.click();
        await page.waitForFunction(()=>document.activeElement?.id==="area-industrial-production");
        if([360,1440].includes(width)){
          for(const path of ["","residential/","industrial/","office/","learn/","learn-brihat-samhita/","learn-manasara/","learn-agni-purana/","tools/","tools/direction/","tools/checklist/","consultation/"]){
            const result=await page.goto(`${base}/vastu/${path}`);
            assert.equal(result.status(),200,path);
            assert.ok(!forbidden.test(await page.locator(".vastu-page").innerText()),`citation ${path}`);
            assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`overflow ${path} ${width} ${lang}`);
          }
        }
        console.log(`${lang} ${width}px: three property filters, search, FAQ, deep links, checklist, report, pages passed`);
      }finally{await page.close()}
    }
  }
}finally{await browser.close()}
