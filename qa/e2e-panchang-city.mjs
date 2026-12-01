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
    const response = await page.goto(`${base}/panchang/${city}?date=${date}`, { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), 200, city);
    await page.locator("[data-pd-festivals] .fest")
      .filter({ hasText: "Karwa Chauth" }).getByText(/Calculated for this city/).waitFor();
    await page.locator("[data-pd-grid] .value").first().waitFor();
    assert.doesNotMatch(await page.getByRole("heading", { name: /Festivals & vrats/ }).textContent(), /table/i);
    if (city === "new-york") {
      await page.goto(`${base}/panchang/${city}?date=2026-10-29`, { waitUntil: "domcontentloaded" });
      const indiaKarwa = page.locator("[data-pd-festivals] .fest").filter({ hasText: "Karwa Chauth" });
      await indiaKarwa.getByText(/Published India calendar/).waitFor();
      assert.equal(await indiaKarwa.getByText(/Calculated for this city/).count(), 0);
    }
    console.log(city, date, "festival and Panchang rendered");
  }

  await page.goto(`${base}/hi/panchang/new-delhi?date=2026-10-29`, { waitUntil: "domcontentloaded" });
  await page.locator("[data-pd-festivals] .fn").filter({ hasText: /करवा चौथ/ }).first().waitFor();
  await page.goto(`${base}/panchang/new-delhi?date=2027-12-09`, { waitUntil: "domcontentloaded" });
  const outsideEdition = page.locator("[data-pd-festivals]");
  await outsideEdition.getByText(/outside the published calendar coverage/).waitFor();
  await outsideEdition.getByText("Smarta Ekadashi", { exact: false }).waitFor();
  const source = outsideEdition.getByRole("link", { name: /IMD Rashtriya Panchang/ });
  assert.match(await source.getAttribute("href"), /^https:\/\/packolkata\.imd\.gov\.in/);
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
} finally {
  await browser.close();
}
