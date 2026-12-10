// Run against the local frontend with bun qa/e2e-puja-picker.mjs.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const base = process.env.BOOKING_PREVIEW_URL ?? "http://127.0.0.1:4321";
const axeUrl = new URL("/qa-axe.js", base).href;
const browser = await chromium.launch({ channel: "chrome" });

try {
  for (const prefix of ["", "/hi"]) {
    const mobile = prefix === "/hi";
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      isMobile: mobile,
      hasTouch: mobile,
      colorScheme: mobile ? "dark" : "light",
    });
    const posts = [];
    await page.route(axeUrl, (route) =>
      route.fulfill({
        path: require.resolve("axe-core/axe.min.js"),
        contentType: "application/javascript",
      }),
    );
    await page.route("**/turnstile.js", (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body: "window.VyotishTurnstile = { ensure() {}, async getToken() { return ''; } };",
      }),
    );
    await page.route("**/api/v1/requests/puja", async (route) => {
      posts.push(route.request().postDataJSON());
      await route.fulfill({
        status: 201,
        headers: { "access-control-allow-origin": "*" },
        json: { data: { note: "Received" } },
      });
    });

    const hub = `${base}${prefix}/poojan/`;
    await page.goto(hub);
    const consent = page.getByRole("button", { name: /Got it|Reject|समझ|अस्वीकार/i }).first();
    if (await consent.isVisible()) await consent.click();
    const cards = page.locator(".poo article.card");
    const catalogue = await cards.locator(".name").allTextContents();
    assert.ok(catalogue.length >= 2, "Test needs at least two public pujas");
    const detailsLink = cards.first().locator("a.profile");
    const form = page.locator("#book");
    const puja = form.locator("input").and(
      form.getByRole("combobox", { name: mobile ? "पूजा" : "Puja", exact: true }),
    );
    const list = form.getByRole("listbox", { name: mobile ? "पूजा" : "Puja", exact: true });
    const options = list.getByRole("option");
    const nativeSelect = form.locator("select[name=puja_slug]");
    const submit = form.locator('button[type="submit"]');
    const open = () => mobile ? puja.tap() : puja.click();

    async function submitAndCheck(expectedSlug, resetName) {
      await form.locator("#bk-name").fill("Test User");
      await form.locator("#bk-phone").fill("9876543210");
      const response = page.waitForResponse("**/api/v1/requests/puja");
      await submit.click();
      assert.equal((await response).status(), 201);
      await page.locator("[data-booking-result] .text-success").waitFor();
      assert.equal(posts.at(-1).puja_slug, expectedSlug);
      assert.equal(await puja.inputValue(), resetName);
    }

    await puja.waitFor();
    assert.equal(await puja.inputValue(), "");
    await open();
    assert.deepEqual(await options.allTextContents(), catalogue);
    await page.addScriptTag({ url: axeUrl });
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run("[data-puja-field]");
      return result.violations.map(({ id }) => id);
    });
    assert.deepEqual(violations, []);

    await puja.fill("unmatchable-xyz");
    assert.equal(await options.count(), 0);
    assert.ok(await form.locator("[data-puja-status]").textContent());
    await puja.press("Tab");
    assert.equal(await puja.getAttribute("aria-invalid"), "true");
    await form.locator("#bk-name").fill("Test User");
    await form.locator("#bk-phone").fill("9876543210");
    await submit.click();
    await form.locator("[data-form-errors]").waitFor();
    assert.equal(posts.length, 0);

    const target = catalogue.at(-1);
    const targetSlug = await nativeSelect.locator("option").last().getAttribute("value");
    await puja.fill(target.toUpperCase());
    assert.ok(await options.count() < catalogue.length);
    const match = list.getByRole("option", { name: target, exact: true });
    if (mobile) await match.tap();
    else {
      await puja.press("ArrowDown");
      assert.equal(await puja.getAttribute("aria-activedescendant"), await match.getAttribute("id"));
      await puja.press("Enter");
    }
    assert.equal(await puja.getAttribute("aria-expanded"), "false");
    assert.equal(await puja.getAttribute("aria-invalid"), null);
    await submitAndCheck(targetSlug, "");

    await detailsLink.click();
    await puja.waitFor();
    const defaultName = catalogue[0];
    const defaultSlug = await nativeSelect.inputValue();
    assert.equal(await puja.inputValue(), defaultName);
    assert.notEqual(defaultSlug, targetSlug);
    await submitAndCheck(defaultSlug, defaultName);
    await open();
    assert.deepEqual(await options.allTextContents(), catalogue);
    await puja.fill("unmatchable-xyz");
    await puja.press("Escape");
    assert.equal(await puja.inputValue(), defaultName);
    await open();
    if (mobile) await options.last().tap();
    else await options.last().click();
    assert.equal(await puja.inputValue(), target);
    await submitAndCheck(targetSlug, defaultName);

    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(page.url());
    const fallbackSelect = fallback.getByRole("combobox", { name: mobile ? "पूजा" : "Puja", exact: true });
    assert.equal(await fallbackSelect.inputValue(), defaultSlug);
    await fallbackSelect.selectOption(targetSlug);
    assert.equal(await fallbackSelect.inputValue(), targetSlug);
    await fallback.close();
    await page.close();
    console.log(`Passed hub and detail booking in ${mobile ? "Hindi on mobile" : "English on desktop"}`);
  }
} finally {
  await browser.close();
}
