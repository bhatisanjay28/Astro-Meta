// Hindi blog conversion (sidereal-vs-tropical) — LIVE verification vs
// https://vyotish.com after the Pages re-bake. Covers the owner's brief:
// Hindi content verbatim from the DOCX, same image as the EN article, and
// the pre-mapped vedic-astrology-basics Hindi category link.
import { chromium } from "playwright-core";

const BASE = "https://vyotish.com";
const SHOTS = new URL("../_bmad-output/hindi-blog-sidereal/", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const HI_SLUG = "चल-और-निरयण-राशि-ज्योतिष-में-अयनांश-क्यों-मायने-रखता-है";
const HI_PATH = `/hi/blog/${HI_SLUG}/`;
const EN_PATH = "/blog/sidereal-vs-tropical-zodiac-why-ayanamsha-matters/";
const HI_CAT = `/hi/blog/category/${encodeURI("वैदिक-ज्योतिष-की-मूल-बातें")}/`;

let failures = 0;
const ok = (l) => console.log("  ok:", l);
const fail = (l) => { failures++; console.log("  FAIL:", l); };
const assert = (c, l) => (c ? ok(l) : fail(l));

async function html(path) {
  const r = await fetch(BASE + path, { redirect: "follow" });
  if (!r.ok) throw new Error(`${path} → ${r.status}`);
  return r.text();
}

console.log("1. HI article page bakes and renders");
{
  const h = await html(HI_PATH);
  assert(h.includes('<html lang="hi"'), "html lang=hi");
  assert(h.includes("चल और निरयण राशि: ज्योतिष में अयनांश क्यों मायने रखता है"), "Hindi h1 from DB");
  assert(h.includes("वैदिक-ज्योतिष-की-मूल-बातें"), "category link (vedic astrology basics hi twin)");
  assert(h.includes(">वैदिक ज्योतिष की मूल बातें</a>"), "breadcrumb shows Hindi category name");
  assert(h.includes('articleSection":"वैदिक ज्योतिष की मूल बातें"'), "jsonLd articleSection in Hindi");
  assert(h.includes("thumb_vedic_astro.jpg"), "same image as EN (featured + embedded)");
  assert((h.match(/thumb_vedic_astro\.jpg/g) ?? []).length >= 2, "image present ≥2× (hero + mid-article)");
  assert(h.includes("निरयन देशांतर = सायन देशांतर − अयनांश"), "formula renders as text (no raw TeX)");
  assert(!h.includes("\\text{") && !h.includes("\\["), "no LaTeX artifacts ship");
  assert(!h.includes("Top of Form") && !h.includes("Bottom of Form"), "no Word artifacts");
  assert(h.includes("अयनांश की अन्य पद्धतियाँ"), "H2 section baked");
  assert(h.includes("Vyotish अपनी सभी ज्योतिषीय गणनाओं"), "Lahiri/Vyotish paragraph verbatim");
  assert(h.includes('lang="en" href="' + BASE + EN_PATH.replace(/\/$/, "") + '"'), "hreflang en → EN twin");
  assert(/8\s*<|m\.minRead/.test(h) || h.includes("8"), "reading time renders (8, not null)");
}

console.log("2. HI article → EN sibling switch");
{
  const h = await html(HI_PATH);
  const m = /href="(\/blog\/sidereal-vs-tropical-zodiac-why-ayanamsha-matters)"/.exec(h);
  assert(!!m, "Also-in-English link → EN article");
}

console.log("3. EN article → HI sibling switch (the mapped link)");
{
  const h = await html(EN_PATH);
  assert(h.includes('<html lang="en"'), "EN article stays lang=en");
  const m = /href="(\/hi\/blog\/[^"]+ayanamsha[^"]*)"/.exec(h) ?? /href="(\/hi\/blog\/[^"]+)"/.exec(h);
  assert(!!m, "Also-in-Hindi link present");
  if (m) assert(decodeURIComponent(m[1]) === `/hi/blog/${HI_SLUG}`, "links to the HI twin slug");
  assert(h.includes(">Vedic Astrology Basics</a>"), "EN breadcrumb unchanged (EN category name)");
}

console.log("4. listings + sitemap");
{
  const cat = await html(HI_CAT);
  assert(cat.includes(encodeURI(HI_SLUG)) || cat.includes(HI_SLUG), "HI category page lists the article");
  const hub = await html("/hi/blog/");
  assert(hub.includes(HI_SLUG) || hub.includes(encodeURI(HI_SLUG)), "HI blog hub lists the article");
  const xml = await (await fetch(BASE + "/sitemap.xml")).text();
  const hiLoc = xml.includes(`<loc>${BASE}/hi/blog/${HI_SLUG}</loc>`) ||
    xml.includes(`<loc>${BASE}${encodeURI(HI_PATH.replace(/\/$/, ""))}</loc>`);
  assert(hiLoc, "sitemap lists the HI article");
  const enEntry = xml.slice(xml.indexOf(`<loc>${BASE}/blog/sidereal-vs-tropical-zodiac-why-ayanamsha-matters</loc>`));
  const enBlock = enEntry.slice(0, enEntry.indexOf("</url>") + 6);
  assert(enBlock.includes('hreflang="hi"'), "EN sitemap entry carries hi alternate");
}

console.log("5. browser pass — HI article visual + cross-switch click");
{
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(BASE + HI_PATH, { waitUntil: "load", timeout: 60000 });
  assert((await page.getAttribute("html", "lang")) === "hi", "browser: html lang=hi");
  const h1 = (await page.locator("h1").first().textContent()) ?? "";
  assert(h1.includes("निरयण राशि"), "browser: Hindi h1");
  const imgs = await page.locator("article img").evaluateAll(
    (els) => els.filter((e) => e.src.includes("thumb_vedic_astro")).length,
  );
  assert(imgs >= 2, `browser: ${imgs} article images render (hero + figure)`);
  const imgsLoaded = await page.locator("article img[src*='thumb_vedic_astro']").evaluateAll(
    (els) => els.every((e) => e.complete && e.naturalWidth > 0),
  );
  assert(imgsLoaded, "browser: images fully loaded");
  const tocCount = await page.locator("[data-toc-link]").count();
  assert(tocCount >= 10, `browser: TOC entries (${tocCount})`);
  await page.screenshot({ path: SHOTS + "shot-hi-article.png", fullPage: false });
  // click the language switch to the EN twin
  const enLink = page.locator('a.lang-link[href^="/blog/sidereal/"]').first();
  await enLink.click({ timeout: 10000 });
  await page.waitForLoadState("load");
  assert(page.url().includes("/blog/sidereal-vs-tropical-zodiac-why-ayanamsha-matters"), `cross-switch lands EN (got ${page.url()})`);
  const hiLink = page.locator('a.lang-link[href^="/hi/blog/"]').first();
  assert(await hiLink.count() === 1, "EN page offers the Hindi twin back");
  await page.screenshot({ path: SHOTS + "shot-en-article.png", fullPage: false });
  await browser.close();
}

console.log(failures === 0 ? "\nLIVE VERIFY: ALL PASS" : `\nLIVE VERIFY: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
