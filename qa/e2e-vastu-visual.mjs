/** Visual report smoke test against the local build or production. */
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const root = process.env.VASTU_TEST_URL ?? "https://vyotish.com";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const [prefix, width] of [["", 1440], ["/hi", 360]]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    // The built local preview calls the production API, which limits cross-origin requests.
    if (root.includes("127.0.0.1")) {
      await page.route("**/api/v1/vastu/evaluate", async (route) => {
        const request = route.request();
        if (request.method() === "OPTIONS") {
          await route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type" } });
          return;
        }
        const response = await route.fetch({ headers: { ...request.headers(), origin: "https://vyotish.com" } });
        await route.fulfill({ response, headers: { ...response.headers(), "access-control-allow-origin": "*" } });
      });
    }
    const response = await page.goto(`${root}${prefix}/vastu/tools/checklist/`);
    assert.equal(response.status(), 200);
    const consent = page.locator("[data-consent-ok]");
    if (await consent.isVisible()) await consent.click();
    assert.equal(await page.locator('[name=room_type] option').count(), 21);
    const entries = [["kitchen", "135"], ["bedroom", "0"], ["bedroom", "225"], ["toilet", ""]];
    for (const [index, [room, sector]] of entries.entries()) {
      if (index) await page.locator("[data-add-room]").click();
      await page.locator('[name=room_type]').nth(index).selectOption(room);
      if (sector) await page.locator('[name=room_sector]').nth(index).selectOption(sector);
    }
    await page.locator("[data-vastu-tool] button[type=submit]").click();
    await page.locator(".vastu-report").waitFor();
    assert.equal(await page.locator(".vastu-report-card").count(), 4);
    assert.equal(await page.locator(".vastu-comparison-table tbody tr").count(), 4);
    assert.equal(await page.locator(".vastu-zone").count(), 9);
    assert.equal(await page.locator(".zone-se .vastu-zone-marker.aligns").count(), 1);
    assert.equal(await page.locator(".zone-n .vastu-zone-marker.different").count(), 1);
    assert.equal(await page.locator(".zone-sw .vastu-zone-marker.aligns").count(), 1);
    assert.equal(await page.locator(".vastu-zone-unknown").count(), 1);
    assert.deepEqual(await page.locator(".vastu-chart-item strong").allTextContents(), ["2 / 4", "1 / 4", "1 / 4", "0 / 4"]);
    assert.equal(await page.locator(".vastu-report-card h5").filter({ hasText: /Practical remedy|व्यावहारिक उपाय/ }).count(), 2);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.ok(await page.locator(".vastu-zone-panel").evaluate((panel) => panel.getBoundingClientRect().width >= panel.parentElement.getBoundingClientRect().width - 2));
    assert.equal(await page.locator(".vastu-report a[href^='https://']").count(), 0);
    if (process.env.VASTU_SCREENSHOT_DIR) {
      await page.locator(".vastu-report").screenshot({ path: `${process.env.VASTU_SCREENSHOT_DIR}/visual-report-${prefix ? "hi" : "en"}.png` });
    }
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator("[data-vastu-tool]").isVisible(), false);
    assert.equal(await page.locator(".vastu-report button").isVisible(), false);
    assert.equal(await page.locator(".vastu-zone-grid").isVisible(), true);
    await page.emulateMedia({ media: "screen" });
    await page.goto(`${root}${prefix}/vastu/room-guide/`);
    assert.equal(await page.locator(".vastu-page .sections article").count(), 21);
    assert.equal(await page.locator(".vastu-page article h3").count(), 21);
    console.log(`${prefix || "English"}: all room, chart, schematic, remedy, print and guide checks passed`);
    await page.close();
  }
} finally {
  await browser.close();
}
