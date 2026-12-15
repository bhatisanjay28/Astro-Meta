// Epic ZC regression — Zodiac Sign Compatibility hub + pair pages.
// Covers: axe (strict, no exclusions) in BOTH themes, picker canonicalisation,
// full result render (score/band/6 cards/tips/disclaimer), swap button,
// and honest-state handling.
// Run: bun qa/e2e-zc-compatibility.mjs   (preview server on :4321 required;
// backend API base baked into the build must be reachable)
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = process.env.ZC_PREVIEW_URL ?? "http://127.0.0.1:4321";
const axeSrc = readFileSync(resolve(__dirname, "node_modules/axe-core/axe.min.js"), "utf8");

let failures = 0;
const ok = (label) => console.log("  ok:", label);
const fail = (label) => { failures++; console.log("  FAIL:", label); };
const assert = (cond, label) => (cond ? ok(label) : fail(label));

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

// --- 1. axe strict scan, both themes, hub + one Excellent + one Challenging pair
const AXE_PAGES = ["/compatibility/", "/compatibility/aries/leo/", "/compatibility/aries/cancer/"];
for (const colorScheme of ["light", "dark"]) {
  await page.emulateMedia({ colorScheme });
  for (const path of AXE_PAGES) {
    await page.goto(BASE + path, { waitUntil: "load" });
    if (path !== "/compatibility/") {
      await page.waitForSelector(".zc-tips", { timeout: 8000 });
    }
    await page.evaluate(axeSrc);
    const violations = await page.evaluate(() =>
      window.axe.run(document, { resultTypes: ["violations"] }),
    );
    const bad = violations.violations ?? [];
    assert(bad.length === 0, `axe ${colorScheme} ${path} — ${bad.length} violation(s)`);
    for (const v of bad) {
      console.log(`    [${v.id}] ${v.impact} ${v.nodes.length} node(s): ${v.nodes[0]?.target?.join(" ")}`);
    }
  }
}

// --- 2. picker canonicalisation: Leo (own) + Aries (partner) → /compatibility/aries/leo/
await page.emulateMedia({ colorScheme: "light" });
await page.goto(BASE + "/compatibility/", { waitUntil: "load" });
await page.selectOption('select[name="sign1"]', "leo");
await page.selectOption('select[name="sign2"]', "aries");
await Promise.all([
  page.waitForURL("**/compatibility/aries/leo/**", { timeout: 8000 }),
  page.click('button:has-text("Check Compatibility")'),
]);
assert(page.url().endsWith("/compatibility/aries/leo/"), "picker canonicalises leo+aries → aries/leo");

// --- 3. full result render on the pair page
await page.waitForSelector(".zc-tips li", { timeout: 8000 });
const score = await page.textContent(".zc-score-value");
const band = (await page.textContent(".zc-band-chip"))?.trim();
const cards = await page.locator(".zc-cat").count();
const tips = await page.locator(".zc-tips li").count();
const labels = await page.locator(".zc-cat-head h3").allTextContents();
const disclaimer = await page.textContent(".zc-disclaimer");
assert(score === "91", `overall score renders 91 (got ${score})`);
assert(band === "Excellent", `band chip Excellent (got ${band})`);
assert(cards === 6, `6 category cards (got ${cards})`);
assert(tips >= 4 && tips <= 6, `tips 4–6 (got ${tips})`);
assert(labels.length === 6 && labels.every((l) => l && !l.toLowerCase().endsWith("compatibility compatibility")), `labels clean (${labels.join(", ")})`);
assert(disclaimer.includes("reflection and entertainment"), "editorial disclaimer strip renders");
assert(await page.locator(".zc-score-block").count() === 1, "one overall score is displayed");
assert(await page.locator(".zc-eyebrow").textContent() === "Vyotish’s editorial score", "the overall number is labeled as Vyotish’s editorial score");
assert(await page.locator(".zc-cat-score, .zc-bar").count() === 0, "category cards contain readings without scores");
assert(await page.getByRole("heading", { name: "Why this score" }).count() === 1, "score explanation appears");
const factors = await page.locator(".zc-score-factors li").allTextContents();
assert(factors.length === 3 && factors[0].includes("88") && factors[2].includes("+3"), "Aries–Leo score explains its trine base and ruler adjustment");
assert(await page.locator(".zc-matching-link").getAttribute("href") === "/matching/", "reading links to English Kundli Matching");

// --- 4. facts chips + swap on the pair page
const chips = await page.locator(".zc-chip").allTextContents();
assert(chips.some((c) => c.includes("trine")), `aspect chip renders (${chips.length} chips)`);
await page.selectOption('select[name="sign2"]', "cancer");
await page.click("[data-zc-swap]");
const s1 = await page.inputValue('select[name="sign1"]');
const s2 = await page.inputValue('select[name="sign2"]');
assert(s1 === "cancer" && s2 === "aries", `swap exchanges values (got ${s1}/${s2})`);

// --- 5. same-sign page renders (nuanced 80, conjunction)
await page.goto(BASE + "/compatibility/leo/leo/", { waitUntil: "load" });
await page.waitForSelector(".zc-tips li", { timeout: 8000 });
const sameScore = await page.textContent(".zc-score-value");
const sameBand = (await page.textContent(".zc-band-chip"))?.trim();
assert(sameScore === "80", `same-sign leo/leo scores 80 (got ${sameScore})`);
assert(sameBand === "Strong", `same-sign band Strong (got ${sameBand})`);

// Mobile Hindi result includes localized controls and complete Hindi editorial content.
await page.setViewportSize({ width: 360, height: 800 });
await page.goto(BASE + "/hi/compatibility/aries/leo/", { waitUntil: "load" });
await page.waitForSelector(".zc-tips li", { timeout: 8000 });
assert(await page.getByRole("heading", { name: "यह स्कोर क्यों?" }).count() === 1, "Hindi score explanation is localized");
assert(await page.locator(".zc-eyebrow").textContent() === "Vyotish का संपादकीय स्कोर", "the Hindi score has a localized editorial label");
assert(await page.getByRole("heading", { name: "विश्वास", exact: true }).count() === 1, "Hindi category labels are localized");
assert(await page.locator(".zc-verdict").getAttribute("lang") === "hi", "Hindi edition has an explicit language");
assert(/मेष|सिंह/.test(await page.locator(".zc-verdict").textContent()), "Hindi verdict includes the signs");
assert(await page.locator('.zc-cat-text[lang="hi"]').count() === 6, "all six readings use Hindi");
assert(await page.locator('.zc-tips[lang="hi"] li').count() === tips, "Hindi preserves the tips count");
assert(await page.locator('.zc-band-note[lang="hi"], .zc-ruler-note[lang="hi"]').count() === 2, "band and ruler notes use Hindi");
assert(await page.locator(".zc-score-value").textContent() === score, "the Hindi score agrees with English");
assert(await page.locator(".zc-matching-link").getAttribute("href") === "/hi/matching/", "reading links to Hindi Kundli Matching");
assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Hindi result fits a 360px viewport");
const method = page.locator(".zc-method summary");
await method.focus();
await page.keyboard.press("Enter");
assert(await page.locator(".zc-method").evaluate((details) => details.open), "keyboard opens technical score details");
assert(await page.getByLabel("आपकी सूर्य राशि", { exact: true }).count() === 1, "Sun-sign picker has a visible accessible name");
await page.evaluate(axeSrc);
const mobileAxe = await page.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }));
assert(mobileAxe.violations.length === 0, "Hindi mobile result has no axe violations");

// AUD-004 — the pair reading is prerendered into the served HTML: the raw
// markup already carries the full result (no-JS proof) and the page marks
// itself SSR'd, so the client never refetches the API on load.
const raw = await page.request.get(BASE + "/hi/compatibility/aries/leo/");
const rawHtml = await raw.text();
assert(rawHtml.includes('data-zc-ssr="1"'), "pair page HTML is prerendered (data-zc-ssr)");
assert(rawHtml.includes("zc-score-value") && rawHtml.includes("zc-tips"), "raw HTML carries score + tips without JS");
assert(rawHtml.includes('aria-busy="false"'), "prerendered result is not marked busy");
let pairFetches = 0;
const countPairFetch = (req) => {
  if (req.url().includes("/api/v1/compatibility/signs/pair")) pairFetches++;
};
page.on("request", countPairFetch);
await page.goto(BASE + "/hi/compatibility/aries/leo/", { waitUntil: "load" });
await page.waitForTimeout(1500);
page.off("request", countPairFetch);
assert(pairFetches === 0, "SSR'd page issues no client pair fetch");
assert(await page.locator(".zc-verdict").getAttribute("lang") === "hi", "SSR result keeps the explicit language attribute");
await page.setViewportSize({ width: 1440, height: 900 });

// --- 6. hub 12-sign grid links to same-sign canonical pages
await page.goto(BASE + "/compatibility/", { waitUntil: "load" });
const gridLinks = await page.locator(".zc-sign-card").count();
const hrefs = await page.locator(".zc-sign-card").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
assert(gridLinks === 12, `12 sign cards (got ${gridLinks})`);
assert(hrefs.every((h) => /^\/compatibility\/[a-z]+\/\1\/$/.test(h) || h.match(/^\/compatibility\/([a-z]+)\/\1\/$/)), "grid links are same-sign canonical");
assert(await page.getByRole("link", { name: "Find your Sun sign" }).getAttribute("href") === "/calculators/sun-sign/", "hub links to the existing Sun Sign calculator");

// --- 7. astrology hub card + sitemap carry the new URLs
await page.goto(BASE + "/astrology/", { waitUntil: "load" });
const zcCard = await page.locator('a[href="/compatibility/"]').count();
// Header megamenu (Astrology panel) + mobile drawer also link /compatibility —
// the assertion's intent is that the hub card is present, not that it is the
// only link on the page.
assert(zcCard >= 1, "astrology hub has the Zodiac Compatibility card");
const res = await page.request.get(BASE + "/sitemap.xml");
const xml = await res.text();
// S24: pair URLs are twinned (EN + HI locs), each loc carrying 3 xhtml
// alternates — count per-language <loc> entries instead of raw matches.
const pairEn = (xml.match(/<loc>https:\/\/vyotish\.com\/compatibility\/[a-z]+\/[a-z]+\/?<\/loc>/g) ?? []).length;
const pairHi = (xml.match(/<loc>https:\/\/vyotish\.com\/hi\/compatibility\/[a-z]+\/[a-z]+\/?<\/loc>/g) ?? []).length;
assert(/<loc>https:\/\/vyotish\.com\/compatibility\/?<\/loc>/.test(xml), "sitemap has hub URL");
assert(pairEn === 78 && pairHi === 78, `sitemap has 78 EN + 78 HI pair URLs (got ${pairEn}/${pairHi})`);

await browser.close();
console.log(failures === 0 ? "\nALL ZC E2E CHECKS PASS" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
