// AUD-037 — NewsletterForm double-submit guard (route-mocked; no live
// API/Turnstile traffic). Pins against the home FAQ-block form:
//  1. while the POST is in flight the submit button is disabled + aria-busy
//     and a second submit event fires NO second POST;
//  2. after completion the guard releases (enabled, aria-busy gone, ok shown);
//  3. a rejected Turnstile getToken() releases the guard and shows the
//     failure line instead of leaving the form stuck.
// Turnstile is stubbed via addInitScript (init scripts bypass CSP).
// Run: NF_BASE=http://127.0.0.1:4321 bun e2e-newsletter-guard.mjs

import { chromium } from "playwright-core";

const BASE = process.env.NF_BASE ?? "http://127.0.0.1:4321";
const FORM = '[data-newsletter-form][data-source="weekly_panchang"]';
let failures = 0;
const ok = (m) => console.log("  ok:", m);
const fail = (m) => {
  failures++;
  console.log("  FAIL:", m);
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();

await page.addInitScript(() => {
  window.VyotishTurnstile = {
    ensure() {},
    getToken() {
      return window.__tsReject
        ? Promise.reject(new Error("turnstile-unavailable"))
        : Promise.resolve("test-token");
    },
  };
});

let posts = 0;
let releasePost = () => {};
const gate = new Promise((r) => {
  releasePost = r;
});
await page.route("**/api/v1/newsletter", async (route) => {
  posts++;
  await gate; // hold the POST in flight until the double-submit is attempted
  await route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ ok: true }),
  });
});

await page.goto(BASE + "/", { waitUntil: "load" });
await page.waitForTimeout(300);
const gotit = page.getByRole("button", { name: /Got it/i });
if (await gotit.isVisible().catch(() => false)) await gotit.click();

console.log("1. guard holds while POST in flight");
{
  await page.fill(`${FORM} input[type=email]`, "guard-check@example.com");
  await page.click(`${FORM} button[type=submit]`);
  await page.waitForTimeout(300); // POST is in flight and gated

  const disabled = await page.getAttribute(`${FORM} button[type=submit]`, "disabled");
  const busy = await page.getAttribute(`${FORM} button[type=submit]`, "aria-busy");
  if (disabled !== null && busy === "true") ok("in flight: submit disabled + aria-busy");
  else fail(`in flight: disabled=${disabled} aria-busy=${busy}`);

  // A second submit (Enter/implicit submit path — a real second click is
  // impossible on a disabled button) must not fire another POST.
  await page.locator(FORM).evaluate((f) => f.dispatchEvent(new Event("submit", { cancelable: true })));
  await page.waitForTimeout(300);
  if (posts === 1) ok("second submit while in flight fired NO second POST");
  else fail(`expected 1 POST, saw ${posts}`);

  releasePost();
  await page.waitForTimeout(400);
  const reEnabled = await page.getAttribute(`${FORM} button[type=submit]`, "disabled");
  const busyGone = await page.getAttribute(`${FORM} button[type=submit]`, "aria-busy");
  const okShown = await page.locator(`${FORM} + [data-newsletter-ok]`).isVisible();
  if (reEnabled === null && busyGone === null) ok("completion releases the guard (enabled, aria-busy gone)");
  else fail(`completion: disabled=${reEnabled} aria-busy=${busyGone}`);
  if (okShown) ok("success line shown");
  else fail("success line not shown after 200");
}

console.log("2. rejected getToken releases the guard");
{
  // Install the rejecting stub at test time: the site's real Turnstile module
  // loads after the init script and overwrites window.VyotishTurnstile, so
  // the init-time stub is not in control by the time this test runs.
  await page.evaluate(() => {
    window.VyotishTurnstile = {
      ensure() {},
      getToken() {
        return Promise.reject(new Error("turnstile-unavailable"));
      },
    };
  });
  await page.fill(`${FORM} input[type=email]`, "guard-check-2@example.com");
  await page.click(`${FORM} button[type=submit]`);
  await page.waitForTimeout(400);
  const postsAfter = posts; // no new fetch may have fired (still 1)
  const reEnabled = await page.getAttribute(`${FORM} button[type=submit]`, "disabled");
  const failShown = await page.locator(`${FORM} + * + [data-newsletter-fail]`).isVisible();
  if (postsAfter === 1) ok("token rejection fires no POST");
  else fail(`token rejection fired ${postsAfter - 1} extra POST(s)`);
  if (reEnabled === null) ok("token rejection releases the guard");
  else fail("button still disabled after token rejection");
  if (failShown) ok("failure line shown on token rejection");
  else fail("failure line not shown on token rejection");
}

await browser.close();
console.log(failures ? `\n${failures} FAILURE(S)` : "\nALL PASS");
process.exit(failures ? 1 : 0);
