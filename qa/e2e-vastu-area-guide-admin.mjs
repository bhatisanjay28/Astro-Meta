/** Browser editor smoke test. Admin responses are synthetic; never send a live mutation. */
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const root=process.env.VASTU_TEST_URL??"http://127.0.0.1:4330";
const source=(await (await fetch("http://127.0.0.1:3196/rest/v1/vastu_area_catalog")).json());
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:1024,height:900}});
  let saved=null;
  await page.addInitScript(()=>sessionStorage.setItem("vyotish.admin.token","synthetic-admin"));
  await page.route("**/api/v1/admin/**",async route=>{
    const path=new URL(route.request().url()).pathname,method=route.request().method();
    const headers={"Access-Control-Allow-Origin":root,"Access-Control-Allow-Headers":"authorization,content-type","Access-Control-Allow-Methods":"GET,POST,PATCH,OPTIONS"};
    if(method==="OPTIONS")return route.fulfill({status:204,headers});
    let data=[];
    if(path.endsWith("/admin/me"))data={user_id:"synthetic",role:"admin",email:"qa@example.invalid",capabilities:["vastu.read","vastu.publish","vastu.review","vastu.edit"]};
    else if(path.endsWith("/releases"))data={active:{generation:1},releases:[]};
    else if(path.endsWith("/areas"))data=source;
    else if(method==="PATCH"&&path.includes("/areas/")){
      saved=route.request().postDataJSON();
      data=saved;
    }
    return route.fulfill({json:{data},headers});
  });
  assert.equal((await page.goto(root+"/admin/vastu/")).status(),200);
  await page.locator("#vastu-area-select option").first().waitFor({state:"attached"});
  assert.equal(await page.locator("#vastu-area-select option").count(),46);
  await page.locator("#vastu-area-select").selectOption({label:"industrial · Production area"});
  const en=page.locator('[name="detail_en.observation"]'),hi=page.locator('[name="detail_hi.observation"]');
  assert.ok((await en.inputValue()).length>0);
  assert.ok((await hi.inputValue()).length>0);
  await en.fill("Fixture observation: trace production.");
  await hi.fill("उदाहरण: उत्पादन का मार्ग दिखाएँ।");
  await page.locator("#vastu-area-save").click();
  await page.getByText("Area guidance saved.",{exact:true}).waitFor();
  assert.equal(saved.detail_en.observation,"Fixture observation: trace production.");
  assert.equal(saved.detail_hi.observation,"उदाहरण: उत्पादन का मार्ग दिखाएँ।");
  assert.ok(Array.isArray(saved.source_refs));
  assert.equal(saved.status,"UNSOURCED");
  assert.deepEqual(saved.directions,[]);
  await en.fill("");
  assert.equal(await en.evaluate(node=>node.validity.valueMissing),true);
  console.log("Admin browser: 46 records visible, bilingual detail save, private sources and required fields passed");
}finally{await browser.close()}
