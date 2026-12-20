/** Browser checks for admin presentation, using synthetic API responses only. */
import { chromium } from "playwright-core";
const root="http://127.0.0.1:4332";
const browser=await chromium.launch({channel:"chrome",headless:true});
const results=[];
const check=(condition,label)=>{results.push(!!condition);console.log(condition?"PASS":"FAIL",label);};
const first="30000000-0000-4000-8000-000000000001";
const second="30000000-0000-4000-8000-000000000002";
const reviewId="30000000-0000-4000-8000-000000000003";
try{
  const anonymous=await browser.newPage();
  await anonymous.goto(root+"/admin/vastu/");
  await anonymous.waitForURL("**/admin/login/");
  check(true,"Admin page redirects without session");
  await anonymous.close();
  for(const profile of [
    {role:"admin",capabilities:["vastu.read","vastu.edit","vastu.publish","vastu.review","inbox.read_pii","inbox.write"]},
    {role:"booking_manager",capabilities:["inbox.read_pii","inbox.write"]},
    {role:"content_editor",capabilities:["vastu.read","vastu.edit"]},
  ]){
    const page=await browser.newPage({viewport:{width:1024,height:800}});
    const requests=[];
    await page.addInitScript(role=>sessionStorage.setItem("vyotish.admin.token","synthetic-"+role),profile.role);
    await page.route("http://127.0.0.1:3199/api/v1/admin/**",async route=>{
      const url=new URL(route.request().url()),path=url.pathname;
      const headers={"Access-Control-Allow-Origin":root,"Access-Control-Allow-Headers":"authorization,content-type","Access-Control-Allow-Methods":"GET,POST,PATCH,DELETE,OPTIONS"};
      if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers});
      requests.push(path);
      let data=null,status=200;
      if(path.endsWith("/admin/me"))data={user_id:"synthetic",role:profile.role,email:"qa@example.invalid",capabilities:profile.capabilities};
      else if(path.endsWith("/releases"))data={active:{generation:0,release_id:null},releases:[]};
      else if(path.endsWith("/rules")||path.endsWith("/sources")||path.endsWith("/pages")||path.endsWith("/templates"))data=[];
      else if(path.endsWith("/requests/"+first))data={id:first,name:"Synthetic First Case"};
      else if(path.endsWith("/requests/"+first+"/reviews"))data=[{id:reviewId,revision:1,state:"draft"}];
      else if(path.endsWith("/requests/"+first+"/uploads"))data=[{id:"fixture-plan",state:"quarantine",mime:"image/png"}];
      else if(path.endsWith("/requests/"+second)){status=404;}
      else data=[];
      await route.fulfill({status,headers,contentType:"application/json",body:JSON.stringify(status===200?{data}:{error:{message:"No accessible Vastu enquiry."}})});
    });
    await page.goto(root+"/admin/vastu/");
    await page.locator("#admin-role").waitFor({state:"visible"});
    const rules=page.locator('[data-vastu-capability="vastu.read"]').first();
    const cases=page.locator('[data-vastu-capability="inbox.read_pii"]');
    const expert=page.locator('[data-vastu-capability="vastu.review"]');
    await page.waitForFunction(()=>window.__vyotishAdmin!==undefined);
    check((await rules.isVisible())===profile.capabilities.includes("vastu.read"),profile.role+" rule section permission");
    check((await cases.isVisible())===profile.capabilities.includes("inbox.read_pii"),profile.role+" case section permission");
    check((await expert.isVisible())===profile.capabilities.includes("vastu.review"),profile.role+" expert eligibility permission");
    if(profile.role==="booking_manager"){
      check(!requests.some(path=>path.endsWith("/rules")||path.endsWith("/sources")),"Booking manager skips restricted catalog API calls");
      await page.locator('#vastu-enquiry input[name="id"]').fill(first);
      await page.getByRole("button",{name:"View enquiry"}).click();
      await page.locator("#vastu-enquiry-result").getByText(/Synthetic First Case/).waitFor();
      await page.locator("#vastu-case-reviews").getByText(/draft/).waitFor();
      await page.locator("#vastu-case-uploads").getByText(/quarantine/).waitFor();
      check(await page.getByRole("button",{name:"Approve review"}).count()===0,"Booking manager cannot approve expert review");
      check(await page.getByRole("button",{name:"Get private download"}).count()===0,"Quarantined plan has no download control");
      await page.locator('#vastu-review textarea[name="observations"]').fill("Synthetic draft notes");
      await page.locator('#vastu-enquiry input[name="id"]').fill(second);
      check((await page.locator("#vastu-enquiry-result").innerText())===""&&(await page.locator("#vastu-case-reviews").innerText())===""&&(await page.locator("#vastu-case-uploads").innerText())==="","Switching case clears previous sensitive results");
      check((await page.locator('#vastu-review textarea[name="observations"]').inputValue())==="","Switching case clears previous draft observations");
      await page.getByRole("button",{name:"View enquiry"}).click();
      await page.locator("#vastu-enquiry-result").getByText("No accessible Vastu enquiry.").waitFor();
      check((await page.locator("#vastu-case-reviews").innerText())==="","Denied case cannot retain review controls");
    }
    await page.close();
  }
}finally{await browser.close();}
console.log(results.filter(Boolean).length+"/"+results.length+" passed");
if(results.some(r=>!r))process.exitCode=1;
