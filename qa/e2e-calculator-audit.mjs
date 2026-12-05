// Run with the Astro frontend on :4321. Calculator POSTs are fulfilled by
// the local Hono app with synthetic data. No production calculation is sent.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import app from "../backend/src/app";

const base = process.env.CALCULATOR_SITE ?? "http://127.0.0.1:4321";
const internalCopy = /\bP11\b|research\s*§|अनुसंधान\s*§|Jyotishi review|ज्योतिषी की समीक्षा|ज्योतिषी-समीक्षित|widely published variants|प्रकाशित प्रचलित रूपों/i;
const birth = [
  "rashi", "nakshatra", "lagna", "vimshottari-dasha", "sade-sati",
  "mangal-dosha", "kaal-sarp", "karakas", "ishta-devata",
];
const names = ["name-compatibility", "love", "friendship", "flames"];
const fields = {
  ...Object.fromEntries(birth.map((slug) => [slug, ["bf-date-dd", "bf-time-hh", "bf-place"]])),
  ...Object.fromEntries(names.map((slug) => [slug, ["bf-name", "bf-b"]])),
  transits: ["bf-place"],
  "moon-phase": ["bf-date-dd"],
  "sun-sign": ["bf-date-dd"],
  numerology: ["bf-date-dd"],
  "destiny-number": ["bf-date-dd"],
  "lo-shu": ["bf-date-dd"],
  "vehicle-number": ["bf-date-dd", "bf-plate"],
  "name-numerology": ["bf-name"],
  "mobile-numerology": ["bf-digits"],
  age: ["bf-date-dd"],
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
const newYork = {
  place_id: "fixture:new-york", label: "New York, United States", main: "New York",
  secondary: "United States", lat: 40.7128, lng: -74.006, tz: "America/New_York",
};
try {
  let checks = 0;
  for (const [width, lang] of [[1280, "en"], [375, "hi"]]) {
    const ctx = await browser.newContext({
      viewport: { width, height: 850 },
      timezoneId: "Pacific/Honolulu",
    });
    let requests = 0;
    let lastFields;
    await ctx.route("**/*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname.startsWith("/api/v1/places/")) {
        return route.fulfill({
          json: { data: url.pathname.endsWith("/resolve") ? newYork : { suggestions: [newYork] } },
          headers: { "access-control-allow-origin": new URL(base).origin },
        });
      }
      if (url.pathname === "/api/v1/panchang") {
        url.searchParams.delete("city");
        url.searchParams.set("lat", "28.62137");
        url.searchParams.set("lng", "77.21480");
        url.searchParams.set("tz", "Asia/Kolkata");
        const response = await app.request(url.pathname + url.search);
        return route.fulfill({
          status: response.status, contentType: "application/json", body: await response.text(),
          headers: { "access-control-allow-origin": new URL(base).origin },
        });
      }
      if (url.pathname.startsWith("/api/v1/calculators/") || url.pathname === "/api/v1/kundli/match") {
        const cors = {
          "access-control-allow-origin": new URL(base).origin,
          "access-control-allow-methods": "POST, OPTIONS",
          "access-control-allow-headers": "content-type",
        };
        if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
        requests++;
        lastFields = request.postDataJSON();
        const response = await app.request(url.pathname + url.search, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: request.postData(),
        });
        return route.fulfill({
          status: response.status, contentType: "application/json", body: await response.text(), headers: cors,
        });
      }
      return url.origin === new URL(base).origin ? route.continue() : route.abort();
    });
    const page = await ctx.newPage();
    page.on("pageerror", (error) => console.error(page.url(), error.message));
    try {
      for (const [slug, required] of Object.entries(fields)) {
        const url = `${base}${lang === "hi" ? "/hi" : ""}/calculators/${slug}/`;
        assert.equal((await page.goto(url, { waitUntil: "domcontentloaded" })).status(), 200, url);
        const form = page.locator("form[data-calc-endpoint][data-vy-fv]");
        await form.waitFor({ timeout: 10_000 }).catch((error) => {
          throw new Error(`Validation did not initialise at ${url}`, { cause: error });
        });
        const consent = page.getByRole("button", { name: /Got it|समझ/i });
        if (await consent.isVisible()) await consent.click();
        for (const id of required) {
          assert.match(await form.locator(`label[for="${id}"]`).innerText(), /\*/, `${slug} ${id} asterisk`);
        }
        const before = requests;
        await form.locator('button[type="submit"]').focus();
        await page.keyboard.press("Enter");
        const summary = form.locator("[data-form-errors]");
        await summary.waitFor({ state: "visible" });
        assert.match(await summary.innerText(), new RegExp(`\\b${required.length}\\b`), slug);
        assert.equal(await page.evaluate(() => document.activeElement.id), required[0], slug);
        assert.equal(requests, before, slug);
        for (const id of required) {
          const linked = await form.locator(`#${id}`).evaluate((el) =>
            (el.getAttribute("aria-describedby") ?? "").split(/\s+/)
              .some((key) => document.getElementById(key)?.textContent.trim()),
          );
          assert.ok(linked, `${slug} ${id} inline error linkage`);
        }
        assert.ok(await page.locator(".calc-method p").textContent(), `${slug} method copy`);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${slug} viewport`);
        checks++;
      }
      const form = page.locator("form[data-calc-endpoint][data-vy-fv]");
      const submit = async () => {
        await form.locator('button[type="submit"]').focus();
        await page.keyboard.press("Enter");
      };
      const enterDate = async (date, field = "date") => {
        const [year, month, day] = date.split("-");
        for (const [segment, value] of [["dd", day], ["mm", month], ["yy", year]]) {
          await form.locator(`#bf-${field}-${segment}`).fill(value);
        }
      };
      const verdict = page.locator(".verdict-main");
      const prefix = lang === "hi" ? "/hi" : "";
      for (const [slug, enMethod, hiMethod] of [
        ["sade-sati", /Saturn’s sidereal transit/, /शनि का निरयन गोचर/],
        ["nakshatra", /Moon’s Lahiri sidereal longitude/, /चंद्रमा का लाहिड़ी निरयन देशांतर/],
        ["mangal-dosha", /Whole-sign Mars placements|Mars sign exceptions/, /पूर्ण-राशि भावों|मंगल के लिए अपवाद/],
      ]) {
        await page.goto(`${base}${prefix}/calculators/${slug}/`, { waitUntil: "domcontentloaded" });
        await enterDate("2000-01-16");
        if (slug === "sade-sati") await enterDate("2026-12-05", "as_of");
        await form.locator("#bf-time-hh").fill("07");
        await form.locator("#bf-time-mi").fill("00");
        await form.locator("[data-dt-pm]").click();
        const place = form.locator("#bf-place");
        await place.fill("New York");
        await page.getByRole("option", { name: /New York/ }).waitFor();
        await place.press("ArrowDown");
        await place.press("Enter");
        await form.locator('[data-place-selected="true"]').waitFor();
        await submit();
        await verdict.waitFor();
        const copy = await page.locator("[data-calc-result]").innerText();
        assert.match(copy, lang === "hi" ? hiMethod : enMethod, slug);
        assert.doesNotMatch(copy, internalCopy, slug);
        checks++;
      }
      await page.goto(`${base}${prefix}/panchang/new-delhi/`, { waitUntil: "domcontentloaded" });
      const segments = page.locator("[data-pd-segments] .seg");
      await segments.first().waitFor();
      assert.equal(await segments.count(), 5);
      assert.doesNotMatch(await page.locator("[data-pd-segments]").innerText(), internalCopy);
      assert.equal(await page.locator("[data-pd-segments] .unverified").count(), 0);
      checks++;

      await page.goto(`${base}${prefix}/matching/`, { waitUntil: "domcontentloaded" });
      const match = page.locator("#match-form");
      for (const person of ["boy", "girl"]) {
        for (const [field, value] of [["date-dd", "16"], ["date-mm", "01"], ["date-yy", "2000"], ["time-hh", "07"], ["time-mi", "00"]]) {
          await match.locator(`#${person}-${field}`).fill(value);
        }
        await match.locator(`#${person}-time`).locator("..").locator("[data-dt-pm]").click();
        const place = match.locator(`#${person}-place`);
        await place.fill("New York");
        await page.getByRole("option", { name: /New York/ }).waitFor();
        await place.press("ArrowDown");
        await place.press("Enter");
        await match.locator('[data-place-selected="true"]')
          .filter({ has: page.locator(`#${person}-place`) }).waitFor();
      }
      await match.locator('button[type="submit"]').click();
      await page.locator("#match-score").waitFor({ timeout: 8_000 }).catch(async (error) => {
        throw new Error(await page.locator("#match-result").innerText() + " " +
          (await match.locator("[data-form-errors]").allTextContents()).join(" "), { cause: error });
      });
      const matchCopy = await page.locator("#match-result").innerText();
      assert.match(matchCopy, lang === "hi" ? /परंपराओं में गुण मिलान/ : /rules vary across traditions/);
      assert.doesNotMatch(matchCopy, internalCopy);
      checks++;

      if (lang === "en") {

        await page.goto(`${base}/calculators/age/`, { waitUntil: "domcontentloaded" });
        await enterDate("1990-01-31");
        await enterDate("1989-01-01", "now");
        await submit();
        assert.match(await form.locator("#bf-now-range-error").innerText(), /on or after/);
        await enterDate("2025-03-01", "now");
        await submit();
        await verdict.waitFor();
        assert.equal(await verdict.innerText(), "35y 1m 1d");

        await page.goto(`${base}/calculators/vehicle-number/`, { waitUntil: "domcontentloaded" });
        await enterDate("1990-01-31");
        await form.locator("#bf-plate").fill("DL@1234");
        await submit();
        assert.match(await form.locator("#bf-plate-err").innerText(), /4–12/);
        await form.locator("#bf-plate").fill("DL 8C AF 1234");
        await submit();
        await verdict.waitFor();
        assert.equal(lastFields.plate, "DL 8C AF 1234");
        await form.locator("#bf-plate").fill("24 BH 0045 A");
        await submit();
        await verdict.waitFor();
        const plateResult = page.locator("[data-calc-result]");
        assert.match(await plateResult.innerText(), /Bharat series/);
        assert.match(await plateResult.innerText(), /digits of 0045 → 9 → 9/);
        assert.match(await plateResult.innerText(), /Chaldean letters \+ digits → 23 → 5/);

        await page.goto(`${base}/calculators/name-numerology/`, { waitUntil: "domcontentloaded" });
        await form.locator("#bf-name").fill("Robert");
        await form.locator("#bf-system").selectOption("pythagorean");
        await submit();
        await verdict.waitFor();
        assert.equal(await verdict.innerText(), "33");

        await page.goto(`${base}/calculators/sun-sign/`, { waitUntil: "domcontentloaded" });
        await form.locator("#bf-time-hh").fill("10");
        await form.locator("#bf-time-mi").fill("30");
        await form.locator("[data-dt-amp]").click();
        await submit();
        assert.match(await form.locator("[data-form-errors]").innerText(), /fix 2 fields/);
        assert.match(await form.locator("#bf-place-status").innerText(), /Add your place/);
        assert.equal(await page.evaluate(() => document.activeElement.id), "bf-date-dd");

        await page.goto(`${base}/calculators/moon-phase/`, { waitUntil: "domcontentloaded" });
        await enterDate("2025-01-13");
        await submit();
        await verdict.waitFor();
        assert.equal(lastFields.time, undefined);
        assert.match(await page.locator("[data-calc-result]").innerText(), /Calculated at 12:00 UTC/);

        await page.goto(`${base}/calculators/rashi/`, { waitUntil: "domcontentloaded" });
        await page.clock.setFixedTime(new Date("2024-11-03T06:30:00Z"));
        await enterDate("2024-11-03");
        await form.locator("#bf-time-hh").fill("01");
        await form.locator("#bf-time-mi").fill("30");
        await form.locator("[data-dt-amp]").click();
        assert.equal(await form.locator("#bf-date").inputValue(), "");
        const place = form.locator("#bf-place");
        await place.fill("New York");
        await page.getByRole("option", { name: /New York/ }).waitFor();
        await place.press("ArrowDown");
        await place.press("Enter");
        await form.locator('[data-place-selected="true"]').waitFor();
        assert.equal(await form.locator("#bf-date").inputValue(), "2024-11-03");
        await submit();
        const occurrence = form.locator("#bf-occurrence");
        await occurrence.waitFor();
        assert.equal(await page.evaluate(() => document.activeElement.id), "bf-occurrence");
        assert.equal(lastFields.tz, "America/New_York");
        assert.equal(lastFields.lat, "40.7128");
        assert.equal(lastFields.lng, "-74.006");
        assert.equal(lastFields.time, "01:30");
        await occurrence.selectOption("later");
        await submit();
        await verdict.waitFor();
        assert.equal(lastFields.time_disambiguation, "later");
        await enterDate("2024-03-10");
        await form.locator("#bf-time-hh").fill("02");
        await submit();
        const timeError = form.locator('[data-dt="time"] [data-dt-error]');
        await timeError.waitFor({ state: "visible" });
        assert.match(await timeError.innerText(), /local time did not occur/);
        assert.equal(await page.evaluate(() => document.activeElement.id), "bf-time-hh");
        assert.equal(await form.locator("#bf-time-hh").getAttribute("aria-invalid"), "true");

        await page.goto(`${base}/calculators/sade-sati/`, { waitUntil: "domcontentloaded" });
        await enterDate("2000-01-16");
        await enterDate("2027-12-04", "as_of");
        await form.locator("#bf-time-hh").fill("07");
        await form.locator("#bf-time-mi").fill("00");
        await form.locator("[data-dt-pm]").click();
        const sadePlace = form.locator("#bf-place");
        await sadePlace.fill("New York");
        await page.getByRole("option", { name: /New York/ }).waitFor();
        await sadePlace.press("ArrowDown");
        await sadePlace.press("Enter");
        await form.locator('[data-place-selected="true"]').waitFor();
        await submit();
        await verdict.waitFor();
        assert.equal(await verdict.innerText(), "Sade Sati pause");
        assert.match(await page.locator("[data-calc-result]").innerText(), /11th from your Moon/);
        checks += 9;
      }
    } finally {
      await ctx.close();
    }
  }
  console.log(`${checks} calculator form and result checks passed (English desktop and Hindi mobile).`);
} finally {
  await browser.close();
}
