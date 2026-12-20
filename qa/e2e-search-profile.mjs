import { chromium } from "playwright-core";
import { readFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const BASE = process.env.QA_BASE ?? "http://127.0.0.1:4321";
const OUT = new URL("../_bmad-output/home-nav/qa/", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, "");
mkdirSync(OUT, { recursive: true });
const axeSrc = readFileSync(resolve("qa/node_modules/axe-core/axe.min.js"), "utf8");

for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(BASE + "/")).ok) break;
  } catch {}
  await Bun.sleep(1000);
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
let fails = 0;
const results = [];
const check = (ok, label, detail = "") => {
  results.push({ ok: !!ok, label, detail });
  if (!ok) fails++;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${detail ? ` — ${detail}` : ""}`);
};

async function openSearch(page) {
  await page.locator("#site-search-input").click();
  await page.locator("[data-search-popover]").waitFor({ state: "visible" });
  await page.waitForSelector(".site-search-row, [data-search-message]:not([hidden])", { timeout: 10000 });
}

async function topHref(page, query) {
  await page.locator("#site-search-input").fill(query);
  await page.waitForTimeout(150);
  const row = page.locator(".site-search-row").first();
  if ((await row.count()) === 0) return null;
  return await row.getAttribute("href");
}

async function waitIndex(page) {
  await page.waitForFunction(() => {
    const el = document.querySelector("[data-search-tabs]");
    return !!el && el.querySelectorAll(".site-search-tab").length > 0;
  });
}

// ---------------- EN desktop search ----------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  await openSearch(page);
  await waitIndex(page);
  const info = await page.evaluate(() => {
    const aside = document.querySelector("aside").getBoundingClientRect();
    const inner = document.querySelector("aside > div").getBoundingClientRect();
    const search = document.querySelector("[data-site-search]").getBoundingClientRect();
    const brand = document.querySelector("aside a").getBoundingClientRect();
    const actions = document.querySelector("aside > div > div:last-child").getBoundingClientRect();
    const input = document.querySelector("#site-search-input");
    return {
      searchW: search.width,
      searchCx: search.left + search.width / 2,
      innerCx: inner.left + inner.width / 2,
      brandR: brand.right,
      actionsL: actions.left,
      searchL: search.left,
      searchR: search.right,
      scrollW: document.documentElement.scrollWidth,
      innerW: innerWidth,
      role: input.getAttribute("role"),
      controls: input.getAttribute("aria-controls"),
      expanded: input.getAttribute("aria-expanded"),
      tabs: [...document.querySelectorAll(".site-search-tab")].map((b) => b.textContent.trim()),
      quick: [...document.querySelectorAll(".site-search-row")].map((a) => a.getAttribute("href")),
      popover: (() => {
        const p = document.querySelector("[data-search-popover]").getBoundingClientRect();
        return { x: p.x, y: p.y, w: p.width, h: p.height };
      })(),
    };
  });
  check(Math.abs(info.searchCx - info.innerCx) < 4, "search bar centered on desktop", `${info.searchCx}/${info.innerCx}`);
  check(info.searchL >= info.brandR - 1 && info.searchR <= info.actionsL + 1, "search sits between brand and actions without overlap", `${info.brandR} < ${info.searchL}..${info.searchR} < ${info.actionsL}`);
  check(info.scrollW <= info.innerW + 1, "desktop home no horizontal overflow", `${info.scrollW}/${info.innerW}`);
  check(info.role === "combobox" && info.controls === "site-search-listbox" && info.expanded === "true", "combobox ARIA wiring");
  check(info.tabs.length >= 7 && info.tabs[0] === "All", "category tabs rendered", info.tabs.join(" | "));
  check(info.quick.length === 4 && info.quick[0] === "/kundli/", "quick jump rows rendered", info.quick.join(", "));
  check(info.popover.x >= 0 && info.popover.x + info.popover.w <= 1440, "popover fits viewport", JSON.stringify(info.popover));
  await page.screenshot({ path: `${OUT}/search-open-empty-1440.png` });

  const queries = [
    ["kundli", "/kundli/"],
    ["matching", "/matching/"],
    ["panchang", "/panchang/"],
    ["horoscope", "/horoscope/"],
    ["muhurat", "/muhurat/"],
    ["Janam Kundli", "/kundli/"],
    ["Today's Panchang", "/panchang/"],
    ["36 Guna Milan", "/matching/"],
    ["Shani Sade Sati", "/calculators/sade-sati/"],
    ["Abhijit Muhurat", "/muhurat/"],
    ["Mangal Dosha", "/calculators/mangal-dosha/"],
    ["Vidyadhar", "/consultations/vidyadhar-shastri/"],
    ["Navagraha Shanti Pooja", "/poojan/navagraha-shanti/"],
    ["Aries", "/horoscope/aries/daily/"],
    ["New Delhi", "/panchang/new-delhi/"],
    ["Choghadiya", null],
    ["Vastu direction", "/vastu/tools/direction/"],
    ["Privacy Policy", "/privacy/"],
  ];
  for (const [q, expected] of queries) {
    const got = await topHref(page, q);
    if (expected) check(got === expected, `EN search "${q}" → ${expected}`, got ?? "no result");
    else check(!!got, `EN search "${q}" returns a result`, got ?? "none");
  }

  // Category filter
  await page.locator(".site-search-tab", { hasText: "Free Calculators" }).click();
  await page.waitForTimeout(150);
  await page.locator("#site-search-input").fill("kundli");
  await page.waitForTimeout(150);
  const cats = await page.evaluate(() => ({
    scope: document.querySelector("[data-search-scope-label]").textContent.trim(),
    rows: [...document.querySelectorAll(".site-search-row")].map((r) => ({ href: r.getAttribute("href"), badge: r.querySelector(".site-search-row-badge")?.textContent })),
  }));
  check(cats.scope === "Tools" && cats.rows.length > 0 && cats.rows.every((r) => r.badge === "Free"), "category filter narrows results", JSON.stringify(cats).slice(0, 220));
  await page.locator(".site-search-tab", { hasText: "All" }).click();

  // Keyboard + navigation + Escape/Clear
  await page.locator("#site-search-input").fill("Sade Sati");
  await page.waitForTimeout(150);
  const firstBefore = await page.locator(".site-search-row").first().getAttribute("href");
  await page.locator("#site-search-input").press("ArrowDown");
  const activeDesc = await page.locator("#site-search-input").getAttribute("aria-activedescendant");
  await page.screenshot({ path: `${OUT}/search-open-query-1440.png` });
  check(activeDesc?.startsWith("site-search-opt-") === true && firstBefore === "/calculators/sade-sati/", "arrow navigation selects active result", activeDesc ?? "none");
  await page.locator("#site-search-input").press("Escape");
  check(await page.locator("[data-search-popover]").isHidden(), "Escape closes search popover");
  await openSearch(page);
  await page.locator("#site-search-input").fill("Sade Sati");
  await page.waitForTimeout(150);
  await page.locator("#site-search-input").press("Enter");
  await page.waitForURL("**/calculators/sade-sati/", { timeout: 8000 });
  check(new URL(page.url()).pathname === "/calculators/sade-sati/", "Enter navigates to exact endpoint", page.url());

  // click result navigation
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await openSearch(page);
  await waitIndex(page);
  await page.locator("#site-search-input").fill("Vidyadhar");
  await page.waitForTimeout(150);
  await page.locator(".site-search-row").first().click();
  await page.waitForURL("**/consultations/vidyadhar-shastri/", { timeout: 8000 });
  check(new URL(page.url()).pathname === "/consultations/vidyadhar-shastri/", "click result navigates to astrologer profile", page.url());

  // clear button + outside click
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await openSearch(page);
  await waitIndex(page);
  await page.locator("#site-search-input").fill("kundli");
  await page.waitForTimeout(100);
  check(await page.locator("[data-search-clear]").isVisible(), "clear button appears with query");
  await page.locator("[data-search-clear]").click();
  check((await page.locator("#site-search-input").inputValue()) === "", "clear button empties input");
  await page.mouse.click(700, 600);
  await page.waitForTimeout(150);
  check(await page.locator("[data-search-popover]").isHidden(), "click outside closes search popover");

  // axe with popover open
  await openSearch(page);
  await waitIndex(page);
  await page.locator("#site-search-input").fill("kundli");
  await page.waitForTimeout(150);
  await page.evaluate(axeSrc);
  const violations = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] });
    return r.violations.map((v) => `${v.id}(${v.nodes.length})`);
  });
  check(violations.length === 0, "axe WCAG A/AA clean with search open (EN light)", violations.join(", "));
  await ctx.close();
}

// ---------------- Hindi desktop search ----------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/hi/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  await openSearch(page);
  await waitIndex(page);
  const placeholder = await page.locator("#site-search-input").getAttribute("placeholder");
  check(placeholder.includes("कुंडली"), "HI search placeholder localized", placeholder ?? "");
  const queries = [
    ["कुंडली", "/hi/kundli/"],
    ["राशिफल", "/hi/horoscope/"],
    ["पंचांग", "/hi/panchang/"],
    ["जन्म कुंडली", "/hi/kundli/"],
    ["आज का पंचांग", "/hi/panchang/"],
    ["36 गुण मिलान", "/hi/matching/"],
    ["शनि साढ़े साती", "/hi/calculators/sade-sati/"],
    ["अभिजीत मुहूर्त", "/hi/muhurat/"],
    ["मंगल दोष", "/hi/calculators/mangal-dosha/"],
    ["नवग्रह शांति", "/hi/poojan/navagraha-shanti/"],
    ["मेष", "/hi/horoscope/aries/daily/"],
    ["नई दिल्ली", "/hi/panchang/new-delhi/"],
  ];
  for (const [q, expected] of queries) {
    const got = await topHref(page, q);
    check(got === expected, `HI search "${q}" → ${expected}`, got ?? "no result");
  }
  // Hindi matras stay in one highlight token (no consonant-fragment marks).
  await page.locator("#site-search-input").fill("कुंडली");
  await page.waitForTimeout(150);
  const hiMarks = await page.evaluate(() =>
    [...document.querySelectorAll(".site-search-row:first-child .site-search-mark")].map((m) => m.textContent),
  );
  check(hiMarks.length > 0 && hiMarks.every((m) => m.length >= 3), "HI highlight keeps full matra words", JSON.stringify(hiMarks));
  const hiCount = await page.locator(".site-search-row-title").first().innerText();
  check(hiCount.includes("कुंडली"), "HI short query returns a Kundli result", hiCount);
  await page.screenshot({ path: `${OUT}/search-open-hi-1440.png` });
  await page.locator("#site-search-input").fill("कुंडली");
  await page.waitForTimeout(150);
  await page.locator("#site-search-input").press("Enter");
  await page.waitForURL("**/hi/kundli/", { timeout: 8000 });
  check(new URL(page.url()).pathname === "/hi/kundli/", "HI Enter navigates to localized endpoint", page.url());
  await ctx.close();
}

// ---------------- Responsive header + search ----------------
for (const [width, height] of [
  [360, 840],
  [480, 900],
  [640, 900],
  [768, 1024],
  [1024, 800],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
]) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 768, isMobile: width < 768 });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(350);
  const dims = await page.evaluate(() => {
    const search = document.querySelector("[data-site-search]").getBoundingClientRect();
    const brand = document.querySelector("aside a").getBoundingClientRect();
    const actions = document.querySelector("aside > div > div:last-child").getBoundingClientRect();
    return {
      scrollW: document.documentElement.scrollWidth,
      innerW: innerWidth,
      search: { l: search.left, r: search.right, w: search.width, t: search.top, b: search.bottom },
      brand: { l: brand.left, r: brand.right, t: brand.top, b: brand.bottom },
      actions: { l: actions.left, r: actions.right, t: actions.top, b: actions.bottom },
    };
  });
  check(dims.scrollW <= dims.innerW + 1, `${width} home no horizontal overflow`, `${dims.scrollW}/${dims.innerW}`);
  check(
    dims.search.l >= -1 && dims.search.r <= width + 1 && dims.search.w > 200,
    `${width} search bar fits viewport`,
    JSON.stringify(dims.search),
  );
  const overlapsBrand = !(dims.search.b <= dims.brand.t + 1 || dims.search.t >= dims.brand.b - 1 || dims.search.r <= dims.brand.l || dims.search.l >= dims.brand.r);
  const overlapsActions = !(dims.search.b <= dims.actions.t + 1 || dims.search.t >= dims.actions.b - 1 || dims.search.r <= dims.actions.l || dims.search.l >= dims.actions.r);
  check(!overlapsBrand && !overlapsActions, `${width} search does not overlap brand/actions`, JSON.stringify({ search: dims.search, brand: dims.brand, actions: dims.actions }));
  if (width === 360) {
    await openSearch(page);
    await waitIndex(page);
    const pop = await page.evaluate(() => {
      const r = document.querySelector("[data-search-popover]").getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height, sw: document.documentElement.scrollWidth };
    });
    check(pop.x >= -1 && pop.x + pop.w <= width + 1 && pop.sw <= width + 1, "360 search popover fits viewport", JSON.stringify(pop));
    await page.screenshot({ path: `${OUT}/search-open-360.png` });
  }
  if (width === 1440 || width === 1280) await page.screenshot({ path: `${OUT}/header-${width}.png` });
  await ctx.close();
}

// ---------------- Profile (EN + HI) ----------------
for (const [path, lang] of [
  ["/consultations/vidyadhar-shastri/", "en"],
  ["/hi/consultations/vidyadhar-shastri/", "hi"],
]) {
  for (const [width, height] of [
    [1440, 1000],
    [1280, 900],
    [768, 1024],
    [360, 840],
  ]) {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 768, isMobile: width < 768 });
    const page = await ctx.newPage();
    const res = await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    const info = await page.evaluate(() => {
      const h1 = document.querySelector("h1");
      const slots = [...document.querySelectorAll(".pref-slot")];
      const text = document.body.innerText;
      return {
        status: document.querySelector("main section") ? true : false,
        scrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
        h1: h1?.textContent?.trim(),
        slots: slots.map((b) => ({ v: b.getAttribute("data-pref-time"), p: b.getAttribute("aria-pressed") })),
        primaryHref: document.querySelector('aside a[href="#book"]')?.getAttribute("href"),
        allHref: [...document.querySelectorAll("aside a")].find((a) => a.getAttribute("href")?.endsWith("/consultations/"))?.getAttribute("href"),
        prepare: [...document.querySelectorAll("main a")].map((a) => a.getAttribute("href")).filter((h) => h && (h.endsWith("/kundli/") || h.endsWith("/matching/"))),
        hasForm: !!document.querySelector("form[data-booking-endpoint]"),
        formEndpoint: document.querySelector("form[data-booking-endpoint]")?.getAttribute("data-booking-endpoint"),
        bookIds: document.querySelectorAll("#book").length,
        bodyHasHi: /[\u0900-\u097F]/.test(text),
        hasMethod: text.includes("Lahiri Ayanamsha") || text.includes("लहरी अयनांश"),
      };
    });
    check(res?.status() === 200, `${lang} profile ${width} loads 200`, String(res?.status()));
    check(info.scrollW <= info.innerW + 1, `${lang} profile ${width} no horizontal overflow`, `${info.scrollW}/${info.innerW}`);
    check(info.h1?.includes("Vidyadhar Shastri"), `${lang} profile ${width} h1`, info.h1 ?? "");
    check(info.slots.length === 3 && info.slots.every((s) => s.p === "false"), `${lang} profile ${width} 3 pref-time controls`, JSON.stringify(info.slots));
    check(info.primaryHref === "#book" && info.hasForm && info.formEndpoint === "/api/v1/requests/consultation", `${lang} profile ${width} booking CTA + form`, `${info.primaryHref} / ${info.formEndpoint}`);
    check(info.bookIds === 1, `${lang} profile ${width} exactly one #book target`, String(info.bookIds));
    check(info.allHref === (lang === "hi" ? "/hi/consultations/" : "/consultations/"), `${lang} profile ${width} all astrologers link`, info.allHref ?? "");
    check(info.prepare.includes(lang === "hi" ? "/hi/kundli/" : "/kundli/") && info.prepare.includes(lang === "hi" ? "/hi/matching/" : "/matching/"), `${lang} profile ${width} prepare links`, info.prepare.join(","));
    check(info.hasMethod, `${lang} profile ${width} method attribute present`);
    if (width === 1440 || width === 360) {
      await page.screenshot({ path: `${OUT}/profile-${lang}-${width}.png`, fullPage: width === 1440 });
    }
    if (width === 1440) {
      // pref-time fills real booking form time field; clicking again toggles off
      await page.locator(".pref-slot").nth(1).click();
      const synced = await page.evaluate(() => ({
        value: document.querySelector("#bk-time")?.value,
        pressed: [...document.querySelectorAll(".pref-slot")].map((b) => b.getAttribute("aria-pressed")),
        icon: document.querySelectorAll(".pref-slot .pref-slot-icon")[1]?.textContent,
      }));
      check(synced.value?.startsWith(lang === "hi" ? "दोपहर" : "Afternoon") && synced.pressed.join(",") === "false,true,false" && synced.icon === "check_circle", `${lang} preferred-time fills booking form`, JSON.stringify(synced));
      await page.locator(".pref-slot").nth(1).click();
      const toggledOff = await page.evaluate(() => ({
        value: document.querySelector("#bk-time")?.value,
        pressed: [...document.querySelectorAll(".pref-slot")].map((b) => b.getAttribute("aria-pressed")),
      }));
      check(toggledOff.value === "" && toggledOff.pressed.join(",") === "false,false,false", `${lang} active preferred-time toggles off`, JSON.stringify(toggledOff));
      // Manual input sync + form reset sync
      await page.locator("#bk-time").fill(await page.locator(".pref-slot").nth(2).getAttribute("data-pref-time"));
      const manualSynced = await page.evaluate(() => [...document.querySelectorAll(".pref-slot")].map((b) => b.getAttribute("aria-pressed")).join(","));
      check(manualSynced === "false,false,true", `${lang} typed preferred time syncs slot state`, manualSynced);
      await page.evaluate(() => document.querySelector("form[data-booking-endpoint]").reset());
      await page.waitForTimeout(80);
      const resetSynced = await page.evaluate(() => ({
        value: document.querySelector("#bk-time")?.value,
        pressed: [...document.querySelectorAll(".pref-slot")].map((b) => b.getAttribute("aria-pressed")).join(","),
      }));
      check(resetSynced.value === "" && resetSynced.pressed === "false,false,false", `${lang} form reset clears slot state`, JSON.stringify(resetSynced));
      // Ctrl/Cmd+K must not hijack editable fields
      await page.locator("#bk-name").focus();
      await page.keyboard.press("Control+K");
      const shortcutInField = await page.evaluate(() => ({
        active: document.activeElement?.id,
        popoverHidden: document.querySelector("[data-search-popover]")?.hasAttribute("hidden"),
      }));
      check(shortcutInField.active === "bk-name" && shortcutInField.popoverHidden === true, `${lang} Ctrl+K ignored inside form fields`, JSON.stringify(shortcutInField));
      // axe light
      await page.evaluate(axeSrc);
      const v = await page.evaluate(async () => {
        const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] });
        return r.violations.map((x) => `${x.id}(${x.nodes.length})`);
      });
      check(v.length === 0, `${lang} profile axe WCAG A/AA clean (light)`, v.join(", "));
      // dark theme + axe + screenshot
      await page.locator("[data-theme-toggle]").click();
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${OUT}/profile-${lang}-1440-dark.png`, fullPage: true });
      await page.evaluate(axeSrc);
      const vd = await page.evaluate(async () => {
        const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] });
        return r.violations.map((x) => `${x.id}(${x.nodes.length})`);
      });
      check(vd.length === 0, `${lang} profile axe WCAG A/AA clean (dark)`, vd.join(", "));
    }
    await ctx.close();
  }
}

await browser.close();
console.log(`\n${results.length - fails}/${results.length} passed`);
if (fails) process.exitCode = 1;
