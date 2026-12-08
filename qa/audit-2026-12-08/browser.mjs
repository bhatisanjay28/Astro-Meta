// Read-only browser pass: console errors, failed requests, API calls, stuck
// loaders, x-overflow, language-switch targets. NO form submissions to prod.
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";

const BASE = "https://vyotish.com";
const pages = [
  "/", "/hi/", "/about/", "/hi/about/", "/contact/", "/kundli/", "/hi/kundli/",
  "/matching/", "/muhurat/", "/horoscope/", "/horoscope/aries/daily/",
  "/hi/horoscope/aries/daily/", "/horoscope/aries/monthly/", "/horoscope/leo/yearly/",
  "/panchang/", "/panchang/new-delhi/", "/hi/panchang/new-delhi/",
  "/calculators/", "/calculators/moon-phase/", "/calculators/sade-sati/",
  "/calculators/numerology/", "/calculators/vimshottari-dasha/",
  "/compatibility/", "/compatibility/leo/leo/", "/astrology/", "/astrology/learn/",
  "/astrology/learn/the-27-nakshatras/", "/consultations/", "/hi/consultations/",
  "/consultations/ananya-dave/", "/hi/consultations/ananya-dave/",
  "/poojan/", "/poojan/navagraha-shanti/", "/gemstones/", "/blog/",
  "/blog/kharmas-meaning-significance-dates-dos-donots/",
  "/blog/category/vedic-astrology-basics/",
  "/hi/blog/%E0%A4%B6%E0%A4%BE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A5%80%E0%A4%AF-%E0%A4%B5%E0%A4%BE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%81%E0%A4%B6%E0%A4%BE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%8D%E0%A4%B0-%E0%A4%AE%E0%A5%87%E0%A4%82-%E0%A4%AC%E0%A5%8D%E0%A4%B0%E0%A4%B9%E0%A5%8D%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A5%E0%A4%BE%E0%A4%A8-%E0%A4%94%E0%A4%B0-%E0%A4%A6%E0%A4%BF%E0%A4%B6%E0%A4%BE%E0%A4%A4%E0%A5%8D%E0%A4%AE%E0%A4%95-%E0%A4%B8%E0%A4%82%E0%A4%B0%E0%A5%87%E0%A4%96%E0%A4%A3/",
  "/terms/", "/privacy/", "/refund/", "/disclaimer/", "/coming-soon/",
  "/no-such-page-404-probe/", "/admin/login",
];
const mobilePages = ["/", "/hi/", "/kundli/", "/horoscope/aries/daily/", "/calculators/", "/matching/"];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
let page = await ctx.newPage();
const results = [];

for (const p of pages) {
  const rec = { path: p, consoleErrors: [], pageErrors: [], failed: [], apis: [], stuckLoader: null, overflowX: null, langSwitch: null, notes: [] };
  const onConsole = (m) => { if (m.type() === "error") rec.consoleErrors.push(m.text().slice(0, 220)); };
  const onPgErr = (e) => rec.pageErrors.push(String(e).slice(0, 220));
  const onResp = (r) => {
    const u = r.url();
    if (u.includes("/api/")) rec.apis.push({ s: r.status(), u: u.replace(BASE, "").slice(0, 140) });
    if (r.status() >= 400) rec.failed.push({ s: r.status(), u: u.slice(0, 140) });
  };
  page.on("console", onConsole); page.on("pageerror", onPgErr); page.on("response", onResp);
  try {
    await page.goto(BASE + p, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(1200);
    const loaderVisible = await page.evaluate(() => {
      const els = [...document.querySelectorAll("[data-loading],[aria-busy='true'],.loading,.skeleton")];
      return els.filter(e => getComputedStyle(e).display !== "none" && (e.textContent || "").trim().length > 0).map(e => (e.textContent || "").trim().slice(0, 60));
    });
    if (loaderVisible.length) rec.stuckLoader = loaderVisible;
    const bodyText = await page.evaluate(() => document.body.innerText);
    if (/^(loading|please wait)[\s.]*$/im.test(bodyText)) rec.notes.push("bare 'Loading' text visible");
    rec.overflowX = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    // language switch target(s)
    rec.langSwitch = await page.evaluate(() => [...document.querySelectorAll("a[rel='alternate'],a[data-lang-switch],a[hreflang],.lang-switch a,a[aria-label*='language' i],a[title*='language' i]")]

      .map(a => ({ href: a.getAttribute("href"), lang: a.getAttribute("hreflang") || a.getAttribute("lang") || a.getAttribute("aria-label") })).slice(0, 6));
  } catch (e) { rec.notes.push("NAV-ERROR " + String(e).slice(0, 120)); }
  page.off("console", onConsole); page.off("pageerror", onPgErr); page.off("response", onResp);
  results.push(rec);
}

// mobile overflow pass
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
const mp = await mctx.newPage();
const mobileResults = [];
for (const p of mobilePages) {
  let overflow = null; const errs = [];
  mp.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
  try {
    await mp.goto(BASE + p, { waitUntil: "networkidle", timeout: 30000 });
    await mp.waitForTimeout(800);
    overflow = await mp.evaluate(() => ({ x: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  } catch (e) { errs.push("NAV-ERROR " + String(e).slice(0, 100)); }
  mobileResults.push({ path: p, overflow, consoleErrors: errs });
}
await browser.close();
writeFileSync(import.meta.dir + "/evidence/browser-results.json", JSON.stringify({ desktop: results, mobile: mobileResults }, null, 1));
// summary
for (const r of results) {
  const issues = [r.consoleErrors.length ? `consoleErrs:${r.consoleErrors.length}` : null, r.pageErrors.length ? `pageErrs:${r.pageErrors.length}` : null, r.failed.length ? `failed4xx5xx:${JSON.stringify(r.failed)}` : null, r.stuckLoader ? `stuckLoader:${JSON.stringify(r.stuckLoader)}` : null, r.overflowX ? "overflowX-desktop" : null, r.notes.join(";")].filter(Boolean);
  if (issues.length) console.log(r.path, "->", issues.join(" | "));
}
console.log("--- apis seen (unique):");
const apis = new Set();
for (const r of results) for (const a of r.apis) apis.add(`${a.s} ${a.u}`);
console.log([...apis].slice(0, 40).join("\n"));
console.log("--- mobile overflow:", JSON.stringify(mobileResults.filter(m => m.overflow?.x)));
