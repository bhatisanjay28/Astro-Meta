import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.env.MUHURAT_PREVIEW_URL ?? "http://127.0.0.1:4341";
const browser = await chromium.launch({ channel: "chrome" });

try {
  const page = await browser.newPage({
    timezoneId: "America/Los_Angeles",
    viewport: { width: 390, height: 844 },
  });
  const error = page.locator("[data-mf-error]");
  const status = page.locator("[data-mf-status]");
  const output = page.locator("[data-mf-out]");
  const submit = () => page.locator("[data-mf-form] button[type=submit]").click();
  const days = (from, to = from) => page.evaluate(([first, last]) => {
    window.vyDateTime.set(document.querySelector('[name="from"]'), first);
    window.vyDateTime.set(document.querySelector('[name="to"]'), last);
  }, [from, to]);
  const pick = async (id, name) => {
    const input = page.locator(id);
    await input.fill(name);
    await page.getByRole("option", { name: new RegExp(name, "i") }).first().waitFor();
    await input.press("ArrowDown");
    await input.press("Enter");
    await input.locator("xpath=ancestor::*[@data-place-selected='true']").waitFor();
  };
  const checkVisible = async (locator, pattern) => page.waitForFunction(
    ({ selector, pattern, flags }) => new RegExp(pattern, flags).test(document.querySelector(selector)?.textContent ?? ""),
    { selector: locator, pattern: pattern.source, flags: pattern.flags },
  );

  const initial = await page.request.get(`${base}/muhurat/`);
  const html = await initial.text();
  assert.doesNotMatch(html, /data-mf-error[^>]*>[^<]*finder|data-mt-status[^>]*>[^<]*Loading/);
  await page.goto(`${base}/muhurat/`);
  await page.locator("[data-mt-out] .cell.good").first().waitFor();
  assert.equal(await error.textContent(), "");

  for (const [city, timezone] of [
    ["Kanniyakumari", "Asia/Kolkata"],
    ["Stockholm", "Europe/Stockholm"],
  ]) {
    const result = page.waitForResponse((r) => r.url().includes("/muhurat/today?") &&
      new URL(r.url()).searchParams.get("tz") === timezone);
    await pick("#mt-place", city);
    const response = await result;
    assert.equal(response.status(), 200);
    assert.equal((await response.json()).data.timezone, timezone);
    await page.locator("[data-mt-out] .cell.good").first().waitFor();
  }

  await pick("#mf-place", "New York");
  await days("2026-11-21");
  await submit();
  await output.getByText(/Sat,? 21 Nov/).waitFor();
  assert.doesNotMatch(await output.innerText(), /Fri,? 20 Nov|P11|sample rule set/);
  const consult = output.getByRole("link", { name: "Consult", exact: true });
  assert.equal(await consult.getAttribute("href"), "/consultations/");
  const invitation = await consult.locator("xpath=..").evaluate((p) => ({
    text: p.textContent,
    previous: p.previousElementSibling?.textContent,
  }));
  assert.equal(invitation.previous, "These windows use calendar-based criteria. A personalised muhurat also depends on birth charts and the ceremony.");
  assert.match(invitation.text, /Our expert astrologers can help you choose a personalised muhurat/);
  assert.equal(await error.textContent(), "");

  let releaseRequest;
  const waiting = new Promise((resolve) => { releaseRequest = resolve; });
  await page.route("**/api/v1/muhurat/find", async (route) => {
    await waiting;
    await route.fulfill({
      status: 503,
      json: { error: { code: "muhurat_rules_unavailable" } },
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await submit();
  assert.equal(await status.textContent(), "Loading…");
  assert.equal(await error.textContent(), "");
  releaseRequest();
  await checkVisible("[data-mf-error]", /temporarily unavailable/);
  assert.equal(await status.textContent(), "");
  await page.unroute("**/api/v1/muhurat/find");

  await days("2026-12-13", "2026-12-12");
  await submit();
  await checkVisible("[data-mf-error]", /1 to 62 days/);
  assert.equal(await output.isVisible(), false);

  await pick("#mf-place", "Tromso");
  await days("2026-12-21");
  await submit();
  await output.getByText(/Sunrise or sunset is unavailable/).waitFor();
  assert.equal(await error.textContent(), "");
  assert.equal(await output.locator(".win").count(), 0);

  await page.goto(`${base}/hi/muhurat/`);
  await page.locator("[data-mt-out] .cell.good").first().waitFor();
  await pick("#mf-place", "New Delhi");
  await days("2026-12-12");
  await submit();
  await output.getByText(/उपयुक्त अवधि/).first().waitFor();
  assert.match(await output.innerText(), /उत्तराषाढ़ा|उत्तर आषाढ़ा|उत्तराषाढा/);
  assert.doesNotMatch(await output.innerText(), /P11|sample rule set/);
  assert.equal(await page.locator(".finder").evaluate((el) => el.scrollWidth <= el.clientWidth), true);
  const consultHi = output.getByRole("link", { name: "परामर्श लें", exact: true });
  assert.equal(await consultHi.getAttribute("href"), "/hi/consultations/");
  await Promise.all([page.waitForURL(/\/hi\/consultations\/?$/), consultHi.press("Enter")]);
  console.log("Muhurat Chrome checks passed in English and Hindi.");
} finally {
  await browser.close();
}
