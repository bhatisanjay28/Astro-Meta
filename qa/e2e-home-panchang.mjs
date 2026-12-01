// Run against the local frontend preview: bun qa/e2e-home-panchang.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.env.PANCHANG_PREVIEW_URL ?? "http://127.0.0.1:4321";
const api = "**/api/v1/panchang?*";
const cors = { "access-control-allow-origin": "*" };
const browser = await chromium.launch({ channel: "chrome" });
const widget = (page) => page.locator("#panchang");
const fields = (page) => widget(page).locator("[data-field=name], [data-times]");
const status = (page) => widget(page).locator("[data-panchang-status][role=status]");

async function expectValues(page) {
  await widget(page).locator("[data-panchang-results]").waitFor();
  const values = await fields(page).allTextContents();
  assert.equal(values.length, 9);
  assert.ok(values.every((value) => value.trim() && value.trim() !== "—"), values.join(" / "));
}

function nextResponse(page, date) {
  return page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/api/v1/panchang" && url.searchParams.get("date") === date;
  });
}

async function verifyResponse(page, response, timezone, latitude) {
  assert.ok(response.ok(), `Panchang API: ${response.status()}`);
  const url = new URL(response.url());
  assert.equal(url.searchParams.get("tz"), timezone);
  assert.ok(Math.abs(Number(url.searchParams.get("lat")) - latitude) < 0.1);
  const { data } = await response.json();
  const clock = new Intl.DateTimeFormat("en-IN", {
    timeZone: timezone, hour: "2-digit", minute: "2-digit", hour12: true,
  });
  const expected = [data.vedic_day.sunrise, data.vedic_day.sunset]
    .map((time) => clock.format(new Date(time))).join(" • ");
  await expectValues(page);
  assert.equal(await widget(page).locator("[data-times=sun]").textContent(), expected);
}

try {
  const noJs = await browser.newPage({ javaScriptEnabled: false });
  for (const [path, city] of [["/", "New Delhi"], ["/hi/", "नई दिल्ली"]]) {
    const response = await noJs.goto(base + path, { waitUntil: "domcontentloaded" });
    assert.ok(response.ok());
    assert.match(response.headers()["cache-control"], /no-store/);
    await expectValues(noJs);
    assert.ok((await status(noJs).textContent()).includes(city));
    assert.equal(await widget(noJs).locator("[data-day=today]").isVisible(), false);
  }
  await noJs.close();

  const page = await browser.newPage({
    timezoneId: "America/Chicago",
    viewport: { width: 390, height: 844 },
  });
  await page.clock.setFixedTime(new Date("2026-12-31T19:30:00Z"));
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await expectValues(page);
  const consent = page.getByRole("button", { name: /Got it|Reject/i }).first();
  if (await consent.isVisible()) await consent.click();
  const today = widget(page).getByRole("button", { name: "Today", exact: true });
  const tomorrow = widget(page).getByRole("button", { name: "Tomorrow", exact: true });

  const [delhiTomorrow] = await Promise.all([nextResponse(page, "2027-01-02"), tomorrow.click()]);
  await verifyResponse(page, delhiTomorrow, "Asia/Kolkata", 28.61);
  assert.equal(await tomorrow.getAttribute("aria-pressed"), "true");

  const city = widget(page).locator("#hp-place");
  await city.fill("Mumbai");
  await widget(page).getByRole("option", { name: /Mumbai/ }).first().waitFor();
  const mumbaiTomorrow = nextResponse(page, "2027-01-02");
  await city.press("ArrowDown");
  await city.press("Enter");
  await verifyResponse(page, await mumbaiTomorrow, "Asia/Kolkata", 19.08);
  assert.match(await status(page).textContent(), /Mumbai/);

  let releaseFailure;
  const holdFailure = new Promise((resolve) => { releaseFailure = resolve; });
  await page.route(api, async (route) => {
    await holdFailure;
    await route.fulfill({ status: 503, headers: cors, json: { error: "unavailable" } });
  }, { times: 1 });
  await today.click();
  assert.match(await status(page).textContent(), /Loading Panchang/);
  assert.equal(await widget(page).locator("[data-panchang-results]").isVisible(), false);
  releaseFailure();
  await status(page).filter({ hasText: /temporarily unavailable/ }).waitFor();
  assert.equal(await widget(page).getByRole("link", { name: /View Complete/ }).isVisible(), true);

  await page.route(api, (route) => route.fulfill({ headers: cors, json: { data: {} } }), { times: 1 });
  await Promise.all([nextResponse(page, "2027-01-01"), today.click()]);
  await status(page).filter({ hasText: /temporarily unavailable/ }).waitFor();

  let releaseStall;
  const stall = new Promise((resolve) => { releaseStall = resolve; });
  await page.route(api, async (route) => {
    await stall;
    await route.abort().catch(() => {});
  }, { times: 1 });
  await today.click();
  await status(page).filter({ hasText: /temporarily unavailable/ }).waitFor({ timeout: 8000 });
  releaseStall();

  const [retry] = await Promise.all([nextResponse(page, "2027-01-01"), today.click()]);
  await verifyResponse(page, retry, "Asia/Kolkata", 19.08);
  assert.match(await status(page).textContent(), /Mumbai/);
  assert.equal(await today.getAttribute("aria-pressed"), "true");

  let releaseOld;
  const holdOld = new Promise((resolve) => { releaseOld = resolve; });
  let oldStarted;
  const oldRequest = new Promise((resolve) => { oldStarted = resolve; });
  await page.route(api, async (route) => {
    oldStarted();
    await holdOld;
    await route.fulfill({ status: 503 }).catch(() => {});
  }, { times: 1 });
  await tomorrow.click();
  await oldRequest;
  const latest = nextResponse(page, "2027-01-01");
  await today.click();
  await verifyResponse(page, await latest, "Asia/Kolkata", 19.08);
  releaseOld();
  await expectValues(page);
  assert.match(await status(page).textContent(), /Mumbai/);

  await city.fill("London");
  const london = widget(page).getByRole("option", { name: /London.*United Kingdom/ }).first();
  await london.waitFor();
  const londonToday = nextResponse(page, "2026-12-31");
  await london.click();
  await verifyResponse(page, await londonToday, "Europe/London", 51.51);
  assert.match(await status(page).textContent(), /London/);
  assert.ok(await widget(page).evaluate((element) => element.scrollWidth === element.clientWidth));
  console.log("Homepage Panchang passed in Chrome.");
} finally {
  await browser.close();
}
