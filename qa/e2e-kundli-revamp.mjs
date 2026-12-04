// Run against local frontend (:4328) and backend (:3318).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";

const base = process.env.KUNDLI_FRONTEND ?? "http://127.0.0.1:4328";
const api = process.env.KUNDLI_API ?? "http://127.0.0.1:3318";
const axe = readFileSync(new URL("node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const places = {
  delhi: { label: "New Delhi, India", lat: 28.6139, lng: 77.209, tz: "Asia/Kolkata" },
  nyc: { label: "New York, United States", lat: 40.7128, lng: -74.006, tz: "America/New_York" },
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
await context.route(`${api}/api/v1/places/**`, async (route) => {
  const url = new URL(route.request().url());
  const key = url.pathname.endsWith("resolve")
    ? url.searchParams.get("place_id").split(":")[1]
    : url.searchParams.get("q").includes("York") ? "nyc" : "delhi";
  const place = places[key];
  const placeId = `city:${key}`;
  const body = url.pathname.endsWith("resolve")
    ? { data: { ...place, place_id: placeId } }
    : { data: { suggestions: [{ place_id: placeId, main: place.label, label: place.label }] } };
  await route.fulfill({
    headers: { "Access-Control-Allow-Origin": "*" },
    json: body,
  });
});
await context.route(`${base}/__axe-kundli.js`, (route) =>
  route.fulfill({ body: axe, contentType: "application/javascript" }));

async function open(path) {
  await page.goto(base + path);
  await page.waitForFunction(() => window.vyDateTime && window.vyPlacePicker);
  const consent = page.getByRole("button", { name: /Got it|समझ गया/ });
  if (await consent.isVisible()) await consent.click();
}

async function birth(dateId, timeId, placeId, date, time, location) {
  await page.evaluate(({ dateId, timeId, date, time }) => {
    window.vyDateTime.set(document.getElementById(dateId), date);
    window.vyDateTime.set(document.getElementById(timeId), time);
  }, { dateId, timeId, date, time });
  const place = page.locator(`#${placeId}`);
  await place.fill(location);
  const field = place.locator("xpath=ancestor::*[@data-place-field]");
  await field.getByRole("option").first().click();
  await field.and(page.locator('[data-place-selected="true"]')).waitFor();
}

async function submit(selector) {
  await page.locator(`${selector} button[type="submit"]`).click();
}

try {
  await open("/kundli/");
  assert.equal(await page.locator("#k-time").inputValue(), "");
  await birth("k-date", "k-time", "k-place", "2000-01-01", "10:00", "New Delhi");
  await submit("[data-k-form]");
  await page.locator("[data-k-out]").waitFor({ state: "visible" });
  assert.equal(await page.locator("[data-chart-wrap=D1] svg [data-sign]").count(), 12);
  assert.equal(await page.locator("[data-chart-wrap=D9] svg [data-sign]").count(), 12);
  assert.match(await page.locator("[data-chart-wrap=D9] figcaption").innerText(), /Navamsha[\s\S]+Lagna/);
  assert.equal(await page.locator("[data-planets] tbody tr").count(), 9);
  assert.match(await page.locator("[data-planets] tbody").innerText(), /Not applicable/);
  assert.match(await page.locator("[data-planets] tbody").innerText(), /Combust/);
  assert.equal(await page.locator("[data-k-panchang] dd").count(), 5);
  const north = await page.locator("[data-chart-wrap=D9] path").getAttribute("d");
  await page.locator("#k-style").selectOption("south");
  const south = await page.locator("[data-chart-wrap=D9] path").getAttribute("d");
  await page.locator("#k-style").selectOption("east");
  const east = await page.locator("[data-chart-wrap=D9] path").getAttribute("d");
  assert.equal(new Set([north, south, east]).size, 3);
  await page.locator(".kl-more summary").click();
  assert.equal(await page.locator("[data-k-out] svg:visible").count(), 6);
  await page.locator(".kl-more summary").click();
  const maha = page.locator("[data-dasha] > details").first();
  await maha.locator(":scope > summary").focus();
  await page.keyboard.press("Enter");
  const antar = maha.locator("details").first();
  await antar.locator("summary").focus();
  await page.keyboard.press("Space");
  assert.match(await antar.locator("li").first().innerText(), /Pratyantardasha/);
  assert.ok(await antar.locator("time").first().getAttribute("datetime"));
  assert.match(await page.locator(".kl-matching a").getAttribute("href"), /matching/);
  console.log("PASS English full report, chart styles and keyboard Dasha disclosure");

  for (const width of [360, 768, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    const scrollWidth = await page.locator(".kundli-page").evaluate((el) => el.scrollWidth);
    assert.ok(scrollWidth <= width + 1, `report overflow at ${width}: ${scrollWidth}`);
  }
  await page.setViewportSize({ width: 360, height: 820 });
  await page.addScriptTag({ url: `${base}/__axe-kundli.js` });
  for (const theme of ["light", "dark"]) {
    const result = await page.evaluate(async (theme) => {
      document.documentElement.classList.toggle("dark", theme === "dark");
      document.documentElement.dataset.theme = theme;
      return window.axe.run(".kundli-page", { runOnly: ["wcag2a", "wcag2aa", "wcag21aa"] });
    }, theme);
    assert.deepEqual(result.violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)]), []);
  }
  if (process.env.KUNDLI_SCREENSHOT_DIR) {
    await page.locator("[data-chart-wrap=D9]").scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(process.env.KUNDLI_SCREENSHOT_DIR, "kundli-mobile.png") });
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.evaluate(() => {
      document.documentElement.classList.remove("dark");
      document.documentElement.dataset.theme = "light";
    });
    await page.locator("[data-chart-wrap=D1]").scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(process.env.KUNDLI_SCREENSHOT_DIR, "kundli-desktop.png") });
    await page.setViewportSize({ width: 360, height: 820 });
  }
  console.log("PASS 360/768/1366px reflow and light/dark axe checks");

  await open("/hi/kundli/");
  await birth("k-date", "k-time", "k-place", "1990-05-15", "10:00", "New Delhi");
  await submit("[data-k-form]");
  await page.locator("[data-k-out]").waitFor({ state: "visible" });
  assert.match(await page.locator("[data-chart-wrap=D9] svg").getAttribute("aria-label"), /नवमांश.+चंद्र/);
  assert.match(await page.locator("[data-planets] tbody").innerText(), /अस्त/);
  assert.match(await page.locator("[data-dasha]").innerText(), /महादशा/);
  assert.equal(await page.locator("[data-dasha] > details").count(), 9);
  console.log("PASS Hindi report and localized chart/period data");

  await open("/kundli/");
  await birth("k-date", "k-time", "k-place", "2024-03-10", "02:30", "New York");
  await submit("[data-k-form]");
  await page.locator("[data-k-error]").filter({ hasText: "did not occur" }).waitFor();
  await page.evaluate(() => {
    window.vyDateTime.set(document.getElementById("k-date"), "2024-11-03");
    window.vyDateTime.set(document.getElementById("k-time"), "01:30");
  });
  await submit("[data-k-form]");
  await page.locator("#k-occurrence").waitFor({ state: "visible" });
  await page.locator("#k-occurrence").selectOption("later");
  await submit("[data-k-form]");
  await page.locator("[data-k-out]").waitFor({ state: "visible" });
  assert.equal(await page.locator("[data-dasha] > details").first().locator("time").first().getAttribute("datetime"), "2024-11-03T06:30:00.000Z");
  console.log("PASS DST gap and explicit later occurrence");

  await open("/");
  await birth("hk-dob", "hk-tob", "hk-place", "1990-05-15", "10:00", "New Delhi");
  await page.locator("[data-chart-style]").selectOption("east");
  await submit("[data-kundli-form]");
  await page.locator("[data-kundli-result]").waitFor({ state: "visible" });
  assert.equal(await page.locator("[data-chart-box] svg path").getAttribute("d"), east);
  assert.match(await page.locator("[data-moon]").innerText(), /[A-Z]/);
  assert.match(await page.locator('#kundli-section a[href*="matching"]').getAttribute("href"), /matching/);
  assert.match(await page.locator("#hk-dob").inputValue(), /1990-05-15/);
  // An edit that has not been submitted belongs to the next chart, not this preview.
  await page.evaluate(() => window.vyDateTime.set(document.getElementById("hk-dob"), "1991-05-15"));
  const fullResponse = page.waitForResponse((res) => res.url().includes("/api/v1/kundli?") && new URL(res.url()).searchParams.get("report") === "full");
  await page.locator("[data-kundli-full-report]").click();
  assert.equal((await fullResponse).request().postDataJSON().date, "1990-05-15");
  await page.locator("[data-k-out]").waitFor({ state: "visible" });
  const url = new URL(page.url());
  assert.match(url.pathname, /^\/kundli\/?$/);
  assert.equal(url.search + url.hash, "");
  assert.equal(await page.locator("#k-date").inputValue(), "1990-05-15");
  assert.equal(await page.locator("#k-place").inputValue(), places.delhi.label);
  assert.equal(await page.locator("#k-style").inputValue(), "east");
  assert.equal(await page.locator("[data-chart-wrap=D9] svg path").getAttribute("d"), east);
  assert.equal(await page.evaluate(() => sessionStorage.getItem("vyotish.kundli.handoff")), null);
  await page.reload();
  await page.waitForFunction(() => window.vyDateTime && window.vyPlacePicker);
  assert.equal(await page.locator("[data-k-out]").isVisible(), false);
  console.log("PASS English homepage opens the same complete chart and consumes the one-time handoff");

  await open("/hi/");
  await birth("hk-dob", "hk-tob", "hk-place", "2024-11-03", "01:30", "New York");
  await submit("[data-kundli-form]");
  const homeOccurrence = page.locator("[data-hk-occurrence] select");
  await homeOccurrence.waitFor({ state: "visible" });
  await homeOccurrence.selectOption("later");
  await page.locator("[data-chart-style]").selectOption("south");
  await submit("[data-kundli-form]");
  await page.locator("[data-kundli-result]").waitFor({ state: "visible" });
  await page.locator("[data-kundli-full-report]").focus();
  await page.keyboard.press("Enter");
  await page.locator("[data-k-out]").waitFor({ state: "visible" });
  assert.match(new URL(page.url()).pathname, /^\/hi\/kundli\/?$/);
  assert.equal(await page.locator("#k-occurrence").inputValue(), "later");
  assert.equal(await page.locator("#k-style").inputValue(), "south");
  assert.equal(await page.locator("[data-dasha] > details").first().locator("time").first().getAttribute("datetime"), "2024-11-03T06:30:00.000Z");
  console.log("PASS Hindi homepage preserves the selected occurrence of a repeated birth time");

  await open("/matching/");
  await birth("boy-date", "boy-time", "boy-place", "1990-05-15", "10:00", "New Delhi");
  await birth("girl-date", "girl-time", "girl-place", "1991-07-10", "14:30", "New York");
  await submit("#match-form");
  await page.locator("#match-result .verdict").waitFor();
  assert.match(await page.locator("#match-result .verdict").innerText(), /Ashtakoota score.+36/);
  assert.equal(await page.locator("#match-result tbody tr").count(), 8);
  assert.equal(await page.locator("#match-result th[scope=col]").count(), 5);
  assert.equal(await page.locator("#match-result .dosha-status").count(), 3);
  assert.match(await page.locator("#match-result").innerText(), /qualified astrologer/);

  await page.setViewportSize({ width: 360, height: 780 });
  await open("/hi/matching/");
  await birth("boy-date", "boy-time", "boy-place", "2000-01-01", "11:30", "New Delhi");
  await birth("girl-date", "girl-time", "girl-place", "2000-01-01", "17:30", "New Delhi");
  await submit("#match-form");
  await page.locator("#match-result .verdict").waitFor();
  const hindiMatch = page.locator("#match-result");
  assert.match(await hindiMatch.innerText(), /अष्टकूट अंक/);
  assert.match(await hindiMatch.innerText(), /भकूट/);
  assert.match(await hindiMatch.innerText(), /दोष का परिहार लागू है/);
  assert.match(await hindiMatch.innerText(), /योग्य ज्योतिषी/);
  assert.doesNotMatch(await hindiMatch.innerText(), /Moon sign|Manglik placement|cancelled/);
  await page.addScriptTag({ url: `${base}/__axe-kundli.js` });
  const matchingA11y = await page.evaluate(() =>
    window.axe.run("#match-result", { runOnly: ["wcag2a", "wcag2aa", "wcag21aa"] }),
  );
  assert.deepEqual(matchingA11y.violations.map(({ id }) => id), []);
  const scroller = hindiMatch.getByRole("region");
  await scroller.focus();
  assert.equal(await scroller.evaluate((el) => el.matches(":focus") && el.scrollWidth > el.clientWidth), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  await page.setViewportSize({ width: 1366, height: 900 });

  assert.deepEqual(errors, []);
  console.log("PASS English and Hindi matching, mobile table accessibility, and no browser exceptions");

  await open("/hi/calculators/lagna/");
  await birth("bf-date", "bf-time", "bf-place", "1990-05-15", "10:00", "New Delhi");
  const response = page.waitForResponse((res) => res.url().includes("/api/v1/calculators/lagna") && res.request().method() === "POST");
  await submit("[data-calc-endpoint]");
  const calculation = await response;
  assert.equal(new URL(calculation.url()).search, "");
  assert.equal(calculation.request().postDataJSON().date, "1990-05-15");
  assert.equal(calculation.request().postDataJSON().lang, "hi");
  assert.equal(calculation.status(), 200);
  assert.equal(calculation.headers()["cache-control"], "no-store");
  await page.locator("[data-calc-result]").filter({ hasText: /कर्क|सिंह|कन्या|धनु|मकर|कुंभ|कुम्भ|मीन|मेष|वृषभ|मिथुन|तुला|वृश्चिक/ }).waitFor();
  console.log("PASS calculator sends Hindi birth inputs only in an uncached POST body");
} finally {
  await browser.close();
}
