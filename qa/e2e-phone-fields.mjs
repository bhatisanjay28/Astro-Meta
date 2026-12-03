// Run against a local frontend: bun qa/e2e-phone-fields.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.env.BOOKING_PREVIEW_URL ?? "http://127.0.0.1:4321";
const browser = await chromium.launch({ channel: "chrome" });

try {
  for (const path of ["/", "/consultations/", "/poojan/"]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    // Booking POSTs are mocked, so keep the test independent of the live captcha.
    await page.route("**/turnstile.js", (route) => route.fulfill({
      contentType: "application/javascript",
      body: "window.VyotishTurnstile = { ensure() {}, async getToken() { return ''; } };",
    }));
    const posts = [];
    await page.route("**/api/v1/requests/*", async (route) => {
      posts.push(route.request().postDataJSON());
      await route.fulfill({
        status: 201,
        headers: { "access-control-allow-origin": "*" },
        json: { data: { status: "received" } },
      });
    });
    await page.goto(base + path);
    const consent = page.getByRole("button", { name: /Got it|Reject/i }).first();
    if (await consent.isVisible()) await consent.click();
    if (path === "/") {
      await page.locator("[data-open-booking]").first().click();
      await page.locator("#consent-check").check();
    }
    const form = page.locator(path === "/" ? "[data-booking-form]" : "#book");
    await form.locator('[data-form-errors]').waitFor({ state: "attached" });
    const name = form.locator("#bk-name");
    const phone = form.locator("#bk-phone");
    const email = form.locator("#bk-email");
    const phoneError = form.locator("#bk-phone-err");
    const submit = form.locator('button[type="submit"]');
    const summary = form.locator("[data-form-errors]");
    const country = form.locator("[data-phone-trigger]");
    assert.equal(await phone.getAttribute("type"), "tel");
    assert.equal(await phone.getAttribute("inputmode"), "numeric");
    assert.equal(await phone.getAttribute("autocomplete"), "tel-national");
    assert.match(await country.textContent(), /India\s*\+91/);
    assert.equal(await country.locator("img").evaluate(async (flag) => {
      await flag.decode();
      return flag.naturalWidth > 0;
    }), true);
    assert.match(await form.locator("[data-phone-hint]").textContent(), /10 digits/);

    await name.fill("Test User");
    await phone.fill("12345");
    await email.fill("not-an-email");
    await submit.click();
    await summary.waitFor();
    assert.match(await summary.textContent(), /Please fix 2 fields/);
    assert.equal(await summary.getAttribute("role"), "alert");
    assert.equal(await phone.getAttribute("aria-invalid"), "true");
    assert.equal(await email.getAttribute("aria-invalid"), "true");
    assert.match(await phone.getAttribute("aria-describedby"), /\bbk-phone-err\b/);
    assert.match(await email.getAttribute("aria-describedby"), /\bbk-email-err\b/);
    assert.match(await phoneError.textContent(), /Phone number must be 10 digits for India/);
    assert.match(await form.locator("#bk-email-err").textContent(), /valid email/);
    assert.equal(await page.evaluate(() => document.activeElement.id), "bk-phone");
    assert.equal(await form.locator("[data-phone-control].vy-invalid").count(), 1);
    assert.equal(posts.length, 0);

    await email.fill("");
    for (const [digits, message] of [
      ["9876543210", ""],
      ["5876543210", "Enter a valid phone number for India"],
      ["98765432", "Phone number must be 10 digits for India"],
      ["98765432101", "Phone number must be 10 digits for India"],
    ]) {
      await phone.fill(digits);
      await phone.blur();
      assert.equal(await phoneError.textContent(), message);
    }
    await phone.fill("");
    await submit.click();
    assert.equal(await phoneError.textContent(), "Enter your phone number");
    assert.equal(posts.length, 0);

    const paste = (text) => phone.evaluate((el, value) => {
      const data = new DataTransfer();
      data.setData("text/plain", value);
      el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    }, text);
    await phone.pressSequentially("98x76");
    assert.equal(await phone.inputValue(), "9876");
    await phone.fill("");
    await paste("(98765) 432-10");
    assert.equal(await phone.inputValue(), "9876543210");
    await paste("+91 98765-43210");
    assert.equal(await phone.inputValue(), "9876543210");
    assert.match(await country.textContent(), /India\s*\+91/);
    assert.equal(await phoneError.textContent(), "");

    await country.press("Enter");
    const search = form.getByRole("combobox", { name: "Search country or dial code" });
    await search.fill("+1");
    await form.getByRole("option", { name: "United States +1", exact: true }).waitFor();
    await search.fill("United States");
    await search.press("ArrowDown");
    await search.press("Enter");
    assert.match(await country.textContent(), /United States\s*\+1/);
    assert.equal(await phoneError.textContent(), "Enter a valid phone number for United States");
    await country.click();
    await search.press("Escape");
    assert.equal(await country.getAttribute("aria-expanded"), "false");
    assert.equal(await country.evaluate((el) => el === document.activeElement), true);
    assert.equal(await phone.isVisible(), true);
    await country.click();
    await search.fill("India");
    await search.press("ArrowDown");
    await search.press("Enter");
    assert.equal(await phoneError.textContent(), "");

    await paste("+1 415 555 2671");
    assert.equal(await phone.inputValue(), "4155552671");
    assert.match(await country.textContent(), /United States\s*\+1/);
    assert.equal(await phoneError.textContent(), "");
    const response = page.waitForResponse((res) => res.url().includes("/api/v1/requests/"));
    await submit.click();
    assert.equal((await response).status(), 201);
    assert.equal(posts.length, 1);
    assert.equal(posts[0].phone, "+14155552671");
    assert.equal(posts[0].name, "Test User");
    await form.locator('[data-phone-field][data-country="IN"]').waitFor();
    assert.equal(await phone.inputValue(), "");
    console.log(`Passed booking phone flow on ${path}`);
    await page.close();
  }

  for (const path of ["/calculators/mobile-numerology/", "/hi/calculators/mobile-numerology/"]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const posts = [];
    await page.route("**/api/v1/calculators/mobile-numerology", async (route) => {
      posts.push(route.request().postDataJSON());
      await route.fulfill({ json: { data: { raw: "+14155552671", digits_clean: "4155552671", sum: 41, root: 5 } } });
    });
    await page.goto(base + path);
    const consent = page.getByRole("button", { name: /Got it|Reject|समझ|अस्वीकार/i }).first();
    if (await consent.isVisible()) await consent.click();
    const form = page.locator("form[data-calc-endpoint]");
    await form.locator("[data-form-errors]").waitFor({ state: "attached" });
    const phone = form.locator("#bf-digits");
    await phone.fill("12345");
    await form.locator('button[type="submit"]').click();
    assert.equal(await phone.getAttribute("aria-invalid"), "true");
    assert.equal(posts.length, 0);
    await phone.fill("+1 415 555 2671");
    const response = page.waitForResponse("**/api/v1/calculators/mobile-numerology");
    await form.locator('button[type="submit"]').click();
    assert.equal((await response).status(), 200);
    assert.equal(posts.length, 1);
    assert.equal(posts[0].digits, "+14155552671");
    console.log(`Passed calculator phone flow on ${path}`);
    await page.close();
  }
} finally {
  await browser.close();
}
