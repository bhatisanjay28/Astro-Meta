/** Public Vastu launch smoke test. Optional VASTU_TEST_URL selects deployed site. */
import { chromium } from "playwright-core";
const root=process.env.VASTU_TEST_URL??"http://127.0.0.1:4332";
const browser=await chromium.launch({channel:"chrome",headless:true});
let passes=0,failures=0;
const check=(value,label)=>{if(value)passes++;else failures++;console.log(value?"PASS":"FAIL",label);};
try{
  for(const [lang,width] of [["",1440],["/hi",360]]){
    const page=await browser.newPage({viewport:{width,height:850},isMobile:width===360,hasTouch:width===360});
    for(const path of ["","residential/"]){
      const response=await page.goto(root+lang+"/vastu/"+path);
      await page.locator(".plan-example img").scrollIntoViewIfNeeded();
      await page.locator(".plan-example img").evaluate(img=>img.decode());
      const pixels=await page.locator(".plan-example img").evaluate(img=>{
        const canvas=document.createElement("canvas");
        canvas.width=canvas.height=32;
        const context=canvas.getContext("2d");
        context.drawImage(img,0,0,32,32);
        const data=context.getImageData(0,0,32,32).data;
        const colors=new Set();
        for(let i=0;i<data.length;i+=4)colors.add(data.slice(i,i+4).join(","));
        return {width:img.naturalWidth,colors:colors.size};
      });
      check(response?.status()===200&&pixels.width===960&&pixels.colors>40,lang+" "+path+" illustrative floor plan renders");
      check(await page.locator("figure.plan-example figcaption").isVisible(),lang+" "+path+" visible illustration caption");
      check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),lang+" "+path+" no horizontal overflow");
    }
    await page.goto(root+lang+"/vastu/");
    if(width===1440){
      const trigger=page.locator('.nav-mega a[href="/vastu/"]');
      await trigger.hover();
      await page.locator(".nav-mega #mm-vastu").waitFor({state:"visible"});
      check(await page.locator(".nav-mega #mm-vastu .mm-title").count()===6,"Desktop six-group Vastu menu");
    }else{
      await page.locator("[data-drawer-toggle]").click();
      const accordion=page.locator("#mobile-drawer .acc").filter({has:page.locator('a[href="/hi/vastu/"]')});
      await accordion.locator("[data-acc-toggle]").click();
      check(await accordion.locator("[data-acc-panel]").isVisible(),"Hindi mobile Vastu accordion");
    }
    await page.goto(root+lang+"/vastu/tools/direction/");
    await page.locator('[name="bearing"]').fill("135");
    await page.locator('[name="uncertainty"]').fill("0");
    await page.locator('[data-vastu-tool] button[type="submit"]').click();
    await page.locator('[data-vastu-result]').getByText(/SE/).waitFor();
    check((await page.locator('[data-compass-needle]').getAttribute("visibility"))==="visible"&&(await page.locator('[data-compass-needle]').getAttribute("transform"))==="rotate(135 100 100)",lang+" live measured compass result");
    await page.goto(root+lang+"/vastu/tools/checklist/");
    check(await page.locator('[data-vastu-tool="checklist"]').count()===0,lang+" pending findings do not offer evaluation form");
    check(await page.locator(".notice").first().isVisible(),lang+" pending review explanation visible");
    await page.close();
  }
}finally{await browser.close();}
console.log(passes+"/"+(passes+failures)+" passed");
if(failures)process.exitCode=1;
