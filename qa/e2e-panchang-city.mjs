// Run against a frontend served by the matching Panchang API and festival catalog.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.env.PANCHANG_PREVIEW_URL ?? "http://127.0.0.1:4321";
const browser = await chromium.launch({ channel: "chrome" });

try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    timezoneId: "America/Chicago",
  });
  for (const [city, date] of [
    ["new-delhi", "2026-10-29"],
    ["mumbai", "2026-10-29"],
    ["new-york", "2026-10-28"],
    ["london", "2026-10-29"],
  ]) {
    // canonical slashed URL (S33) — the dev server does not redirect bare paths
    const response = await page.goto(`${base}/panchang/${city}/?date=${date}`, {
      waitUntil: "domcontentloaded",
    });
    assert.equal(response.status(), 200, city);
    const festivals = page.locator("[data-pd-festivals]");
    const karwa = festivals.locator(".fest").filter({ hasText: "Karwa Chauth" });
    await karwa.first().waitFor();
    assert.equal(await karwa.count(), 1);
    assert.equal(await festivals.getByRole("link").count(), 0);
    assert.doesNotMatch(await festivals.innerText(), /Published coverage|Published India calendar|Calculated for this city|Rashtriya Panchang/);
    await page.locator("[data-pd-grid] .value").first().waitFor();
    assert.doesNotMatch(await page.getByRole("heading", { name: /Festivals & vrats/ }).textContent(), /table/i);
    if (city === "new-york") {
      await page.goto(`${base}/panchang/${city}?date=2026-10-29`, { waitUntil: "domcontentloaded" });
      const indiaKarwa = page.locator("[data-pd-festivals] .fest").filter({ hasText: "Karwa Chauth" });
      await indiaKarwa.getByText(/Karaka Chaturthi/).waitFor();
    }
    console.log(city, date, "festival and Panchang rendered");
  }

  await page.goto(`${base}/hi/panchang/new-delhi?date=2026-10-29`, { waitUntil: "domcontentloaded" });
  await page.locator("[data-pd-festivals] .fn").filter({ hasText: /करवा चौथ/ }).first().waitFor();
  await page.goto(`${base}/panchang/new-delhi?date=2027-12-09`, { waitUntil: "domcontentloaded" });
  const outsideEdition = page.locator("[data-pd-festivals]");
  await outsideEdition.getByText("Smarta Ekadashi", { exact: false }).waitFor();
  assert.equal(await outsideEdition.getByRole("link").count(), 0);
  for (const [path, month] of [["/panchang/new-delhi", "Margashirsha"], ["/hi/panchang/new-delhi", "मार्गशीर्ष"]]) {
    await page.goto(`${base}${path}?date=2026-12-01`, { waitUntil: "domcontentloaded" });
    await page.locator("[data-pd-grid]").getByText(month, { exact: true }).first().waitFor();
    await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 2500))]));
    for (const width of [320, 390, 640, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.locator(".pd-grid .cell").evaluateAll((cards) =>
        cards.filter((card) => card.scrollWidth > card.clientWidth).map((card) => card.textContent),
      );
      assert.deepEqual(overflow, [], `${path} at ${width}px`);
    }
    console.log(path, "month and other cards fit at six widths");
  }

  for (const [lang, name, slug, timezone] of [
    ["en", "Kanniyakumari", "kanniyakumari", "Asia/Kolkata"],
    ["hi", "Stockholm", "stockholm", "Europe/Stockholm"],
  ]) {
    const prefix = lang === "hi" ? "/hi" : "";
    await page.goto(`${base}${prefix}/panchang/?date=2026-10-29`);
    const input = page.locator("#pl-place");
    await input.fill(name);
    await page.getByRole("option", { name: new RegExp(name) }).first().waitFor();
    const opened = page.waitForURL(`**${prefix}/panchang/place/**`);
    await input.press("ArrowDown");
    await input.press("Enter");
    await opened;
    const resultPage = await page.request.get(page.url());
    assert.equal(resultPage.status(), 200);
    assert.equal(resultPage.headers()["x-robots-tag"], "noindex");
    assert.equal(new URL(page.url()).searchParams.get("place_id"), `city:${slug}`);
    await page.getByRole("heading", { level: 1, name: new RegExp(name) }).waitFor();
    assert.equal(await page.locator(".pd").getAttribute("data-city-tz"), timezone);
    await page.locator("[data-pd-grid] .value").first().waitFor();
    await page.locator("[data-pd-festivals] .fest").first().waitFor();
    await page.locator("[data-pd-monthly]").click();
    assert.equal(new URL(page.url()).searchParams.get("month"), "2026-10");
    const cell = page.locator('[data-cal-day="2026-10-01"] .t');
    await cell.waitFor();
    assert.notEqual(await cell.textContent(), "—");
    await page.setViewportSize({ width: 320, height: 900 });
    assert.equal(await page.locator(".cal-grid").evaluate((el) => el.scrollWidth <= el.clientWidth), true);
    await page.reload();
    await cell.waitFor();
    await page.locator("[data-pd-monthly]").click();
    await page.locator("[data-pd-grid] .value").first().waitFor();
    console.log(name, timezone, "search, day view, month view and reload passed");
  }

  const missing = await page.goto(`${base}/panchang/place/?place_id=city%3Aunknown-regression-place`);
  assert.equal(missing.status(), 404);
  await page.getByText("This place could not be found.", { exact: false }).waitFor();
  await page.locator("#pl-place").waitFor();
  const missingHi = await page.goto(`${base}/hi/panchang/place/?place_id=city%3Aunknown-regression-place`);
  assert.equal(missingHi.status(), 404);
  assert.equal(missingHi.headers()["x-robots-tag"], "noindex");
  await page.locator("#pl-place").waitFor();

  await page.goto(`${base}/panchang/place/?place_id=city%3Atromso&date=2026-12-21`);
  await page.getByText("A sunrise-to-sunrise Panchang is unavailable", { exact: false }).waitFor();
  await page.getByText("City-local vrat calculations are unavailable", { exact: false }).waitFor();
  assert.equal(await page.locator("[data-pd-grid] .value").count(), 0);

  let releaseOldSuggestions;
  const oldSuggestions = new Promise((resolve) => { releaseOldSuggestions = resolve; });
  let startedOldSuggestions;
  const slowRequestStarted = new Promise((resolve) => { startedOldSuggestions = resolve; });
  await page.route("**/api/v1/places/autocomplete?*", async (route) => {
    const query = new URL(route.request().url()).searchParams.get("q");
    if (query !== "Stock") return route.continue();
    startedOldSuggestions();
    await oldSuggestions;
    await route.fulfill({
      json: { data: { suggestions: [{ place_id: "city:stockholm", main: "Stockholm", label: "Stockholm" }] } },
      headers: { "access-control-allow-origin": "*" },
    }).catch(() => {});
  });
  await page.goto(`${base}/panchang/`);
  const search = page.locator("#pl-place");
  await search.fill("Stock");
  await slowRequestStarted;
  await search.fill("Kanniyakumari");
  await page.getByRole("option", { name: /Kanniyakumari/ }).waitFor();
  releaseOldSuggestions();
  await search.press("ArrowDown");
  await search.press("Enter");
  await page.waitForURL("**/panchang/place/**");
  assert.equal(new URL(page.url()).searchParams.get("place_id"), "city:kanniyakumari");
} finally {
  await browser.close();
}
