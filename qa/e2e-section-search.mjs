import { chromium } from "playwright-core";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const BASE = (process.env.QA_BASE ?? "http://127.0.0.1:4321").replace(/\/+$/, "");
const OUT = new URL("../_bmad-output/home-nav/qa-section-search/", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, "");
mkdirSync(OUT, { recursive: true });
const axeSrc = readFileSync(resolve("qa/node_modules/axe-core/axe.min.js"), "utf8");

for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(BASE + "/")).ok) break;
  } catch {}
  await Bun.sleep(1000);
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
let fails = 0;
const results = [];
const check = (ok, label, detail = "") => {
  results.push({ ok: !!ok, label, detail });
  if (!ok) fails++;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${detail ? ` — ${detail}` : ""}`);
};

const ready = (page) =>
  page.waitForFunction(
    () =>
      [...document.querySelectorAll("[data-section-search]")].every(
        (root) => root.dataset.sectionSearchReady === "true",
      ),
    null,
    { timeout: 15000 },
  );

const items = (page, id) => page.locator(`[data-section-search="${id}"] [data-section-item]`);
const shownItems = (page, id) => page.locator(`[data-section-search="${id}"] [data-section-item]:not([hidden])`);
const input = (page, id) => page.locator(`#section-search-${id}`);
const chip = (page, id, value) =>
  page.locator(`[data-section-search="${id}"] [data-section-chip][data-filter-value="${value}"]`);
const emptyBox = (page, id) => page.locator(`[data-section-search="${id}"] [data-section-empty]`);
const status = (page, id) => page.locator(`[data-section-search="${id}"] [data-section-status]`);

async function runAxe(page) {
  await page.evaluate(axeSrc);
  return page.evaluate(async () => {
    // @ts-expect-error injected by axe source
    const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] });
    return r.violations.map((v) => `${v.id}(${v.nodes.length})`);
  });
}

// ---------------------------------------------------------------------------
// 1. EN home: search in all three sections, action links, profile cards, modal
// ---------------------------------------------------------------------------
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await ready(page);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  const home = await page.evaluate(() => ({
    panels: [...document.querySelectorAll("[data-section-search]")].map((r) => r.getAttribute("data-section-search")),
    liveChat: document.body.innerText.includes("Live chat and audio calling are coming soon"),
    selectsInConsultations: document.querySelectorAll("#consultations select").length,
    calcInputLabel: document.querySelector('label[for="section-search-home-calculators"]')?.textContent?.trim(),
    calcInputPlaceholder: document.querySelector("#section-search-home-calculators")?.getAttribute("placeholder"),
    calcFormLabel: document.querySelector('[data-section-search="home-calculators"] form[role="search"]')?.getAttribute("aria-label"),
    poojaHeadingHref: document.querySelector("#poojan h2 a")?.getAttribute("href"),
    poojaHeadingText: document.querySelector("#poojan h2 a")?.textContent?.trim(),
    poojaHeadingCursor: document.querySelector("#poojan h2 a") ? getComputedStyle(document.querySelector("#poojan h2 a")).cursor : null,
    calcLink: [...document.querySelectorAll("#calculators a")].find((a) => a.textContent.includes("All calculators"))?.getAttribute("href"),
    astroLink: [...document.querySelectorAll("#consultations a")].find((a) => a.textContent.includes("View all astrologers"))?.getAttribute("href"),
    poojanLink: [...document.querySelectorAll("#poojan a")].find((a) => a.getAttribute("href")?.endsWith("/poojan/"))?.getAttribute("href"),
    profileLinks: [...document.querySelectorAll("#consultations .section-search-card-link")].map((a) => a.getAttribute("href")),
    bookingButtons: document.querySelectorAll("#consultations [data-open-booking]").length,
    poojaDetailLinks: [...document.querySelectorAll("#poojan .section-search-card-link")].map((a) => a.getAttribute("href")),
    poojaBookButtons: document.querySelectorAll("#poojan [data-open-booking]").length,
  }));
  check(home.panels.length === 3 && home.panels.includes("home-calculators") && home.panels.includes("home-consultations") && home.panels.includes("home-poojan"), "home has three section search panels", home.panels.join(", "));
  check(home.calcInputLabel === "Search featured calculators", "home calculator search is labelled as featured", home.calcInputLabel ?? "");
  check(home.calcInputPlaceholder?.startsWith("Search featured calculators"), "home calculator placeholder stays accurate", home.calcInputPlaceholder ?? "");
  check(home.calcFormLabel === "Search calculators", "home calculator search landmark is named", home.calcFormLabel ?? "");
  check(
    home.poojaHeadingHref === "/poojan/" &&
      home.poojaHeadingText === "Sacred Vedic Pooja Catalogue" &&
      home.poojaHeadingCursor === "pointer",
    "home pooja catalogue heading links to /poojan/",
    `${home.poojaHeadingHref} | ${home.poojaHeadingText} | ${home.poojaHeadingCursor}`,
  );
  await page.locator("#poojan h2 a").hover();
  const poojaHover = await page.evaluate(() => {
    const a = document.querySelector("#poojan h2 a");
    const cs = a ? getComputedStyle(a) : null;
    return { decoration: cs?.textDecorationLine, color: cs?.color };
  });
  check(
    poojaHover.decoration?.includes("underline") === true,
    "home pooja catalogue heading shows hover state",
    JSON.stringify(poojaHover),
  );
  check(!home.liveChat, "home no longer says live chat/audio calling are coming soon");
  check(home.selectsInConsultations === 0, "home consultations specialization dropdown removed", String(home.selectsInConsultations));
  check(home.calcLink === "/calculators/", "home calculators All calculators link", home.calcLink ?? "");
  check(home.astroLink === "/consultations/", "home consultations View all astrologers link", home.astroLink ?? "");
  check(home.poojanLink === "/poojan/", "home poojan catalogue link preserved", home.poojanLink ?? "");
  check(home.profileLinks.length === 3 && home.profileLinks.every((h) => h?.startsWith("/consultations/")), "home astrologer cards expose profile links", home.profileLinks.join(", "));
  check(home.bookingButtons === 3, "home astrologer Request Consultation buttons preserved", String(home.bookingButtons));
  check(
    home.poojaDetailLinks.length === 3 &&
      home.poojaDetailLinks.every((h) => h?.startsWith("/poojan/") && h !== "/poojan/"),
    "home pooja cards expose pooja detail links",
    home.poojaDetailLinks.join(", "),
  );
  check(home.poojaBookButtons === 3, "home pooja Book Pooja buttons preserved", String(home.poojaBookButtons));
  await page.locator("#poojan .section-search-card-link").first().hover();
  const poojaCardHover = await page.evaluate(() => {
    const a = document.querySelector("#poojan .section-search-card-link");
    const card = a?.closest("[data-section-item]");
    const cs = a ? getComputedStyle(a) : null;
    return {
      decoration: cs?.textDecorationLine,
      color: cs?.color,
      cardCursor: card ? getComputedStyle(card).cursor : null,
    };
  });
  check(
    poojaCardHover.decoration?.includes("underline") === true,
    "home pooja card title shows hover state",
    JSON.stringify(poojaCardHover),
  );

  // Calculators section search
  check((await items(page, "home-calculators").count()) === 8, "home calculators has 8 featured cards");
  await input(page, "home-calculators").fill("sade sati");
  await page.waitForTimeout(80);
  check((await shownItems(page, "home-calculators").count()) === 1, "home calculators search filters to Shani Sade Sati", String(await shownItems(page, "home-calculators").count()));
  check((await shownItems(page, "home-calculators").first().innerText()).includes("Shani Sade Sati"), "home calculators search result is Shani Sade Sati");
  check((await status(page, "home-calculators").innerText()).includes("1 of 8"), "home calculators status updates", await status(page, "home-calculators").innerText());
  await page.locator('[data-section-search="home-calculators"] [data-section-clear]').click();
  check((await shownItems(page, "home-calculators").count()) === 8 && (await input(page, "home-calculators").inputValue()) === "", "home calculators clear restores all cards");
  await chip(page, "home-calculators", "numerology").click();
  check((await shownItems(page, "home-calculators").count()) === 1 && (await shownItems(page, "home-calculators").first().innerText()).includes("Vedic Numerology"), "home calculators numerology chip filters");
  check((await chip(page, "home-calculators", "numerology").getAttribute("aria-pressed")) === "true", "home calculators chip aria-pressed updates");
  await chip(page, "home-calculators", "all").click();
  await input(page, "home-calculators").fill("zzzz-no-result");
  await page.waitForTimeout(80);
  check(await emptyBox(page, "home-calculators").isVisible(), "home calculators empty state appears");
  await page.locator('[data-section-search="home-calculators"] [data-section-reset]').click();
  check((await shownItems(page, "home-calculators").count()) === 8 && (await input(page, "home-calculators").inputValue()) === "" && (await emptyBox(page, "home-calculators").isHidden()), "home calculators reset restores search and filters");

  // Consultations section search
  await input(page, "home-consultations").fill("Vastu");
  await page.waitForTimeout(80);
  check((await shownItems(page, "home-consultations").count()) === 1 && (await shownItems(page, "home-consultations").first().innerText()).includes("Rakesh Mishra"), "home consultations search filters Vastu");
  await page.locator('[data-section-search="home-consultations"] [data-section-clear]').click();
  await chip(page, "home-consultations", "marriage").click();
  check((await shownItems(page, "home-consultations").count()) === 1 && (await shownItems(page, "home-consultations").first().innerText()).includes("Ananya Dave"), "home consultations marriage chip filters");
  await chip(page, "home-consultations", "available").click();
  check((await shownItems(page, "home-consultations").count()) === 2, "home consultations available chip shows two", String(await shownItems(page, "home-consultations").count()));
  await input(page, "home-consultations").fill("nobody-matches");
  await page.waitForTimeout(80);
  check(await emptyBox(page, "home-consultations").isVisible(), "home consultations empty state appears");
  await page.locator('[data-section-search="home-consultations"] [data-section-reset]').click();
  check((await shownItems(page, "home-consultations").count()) === 3 && (await chip(page, "home-consultations", "all").getAttribute("aria-pressed")) === "true", "home consultations reset restores all");

  // Poojan section search
  await input(page, "home-poojan").fill("Rudrabhishek");
  await page.waitForTimeout(80);
  check((await shownItems(page, "home-poojan").count()) === 1 && (await shownItems(page, "home-poojan").first().innerText()).includes("Maha Rudrabhishek Pooja"), "home poojan search filters Rudrabhishek");
  await page.locator('[data-section-search="home-poojan"] [data-section-clear]').click();
  await chip(page, "home-poojan", "online").click();
  check((await shownItems(page, "home-poojan").count()) === 1 && (await shownItems(page, "home-poojan").first().innerText()).includes("Navagraha Shanti Pooja"), "home poojan online chip filters");
  await input(page, "home-poojan").fill("no-puja-here");
  await page.waitForTimeout(80);
  check(await emptyBox(page, "home-poojan").isVisible(), "home poojan empty state appears");
  await page.locator('[data-section-search="home-poojan"] [data-section-reset]').click();
  check((await shownItems(page, "home-poojan").count()) === 3, "home poojan reset restores all");

  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${OUT}/home-1440.png` });

  // Card click opens profile; Request Consultation still opens the modal.
  const heading = page.locator("#consultations [data-section-item]").first().locator("h3");
  await heading.scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  const headingBox = await heading.boundingBox();
  if (headingBox) {
    await page.mouse.click(headingBox.x + headingBox.width / 2, headingBox.y + headingBox.height / 2);
  }
  await page.waitForURL("**/consultations/vidyadhar-shastri/", { timeout: 10000 });
  check(new URL(page.url()).pathname === "/consultations/vidyadhar-shastri/", "home astrologer card click opens profile", page.url());
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await ready(page);
  await page.locator("#consultations [data-open-booking]").first().click();
  const modalOpen = await page.locator("#booking-modal[open]").count();
  check(modalOpen === 1, "home Request Consultation opens booking modal");
  await page.keyboard.press("Escape");

  // Pooja card click opens its detail page; Book Pooja still opens the modal.
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await ready(page);
  const poojaCard = page.locator("#poojan [data-section-item]").first();
  const poojaHref = await poojaCard.locator(".section-search-card-link").getAttribute("href");
  await poojaCard.scrollIntoViewIfNeeded();
  await page.waitForTimeout(120);
  const poojaHit = await poojaCard.evaluate((card) => {
    const p = card.querySelector("p");
    const r = p.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { tag: el?.tagName, href: el?.closest("a")?.getAttribute("href") ?? null, cursor: el ? getComputedStyle(el).cursor : null };
  });
  check(
    poojaHit.tag === "A" && poojaHit.href === poojaHref && poojaHit.cursor === "pointer",
    "home whole pooja card is hoverable and points at its detail page",
    JSON.stringify(poojaHit),
  );
  const poojaDesc = poojaCard.locator("p").first();
  const poojaBox = await poojaDesc.boundingBox();
  if (poojaBox) {
    await page.mouse.click(poojaBox.x + poojaBox.width / 2, poojaBox.y + poojaBox.height / 2);
  }
  await page.waitForURL(`**${poojaHref}`, { timeout: 10000 });
  check(new URL(page.url()).pathname === poojaHref, "home pooja card click opens pooja detail", page.url());
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await ready(page);
  await page.locator("#poojan [data-open-booking]").first().click();
  const poojaModalOpen = await page.locator("#booking-modal[open]").count();
  check(poojaModalOpen === 1, "home Book Pooja opens booking modal");
  await page.keyboard.press("Escape");

  // Sticky brand appears after scroll and returns to home top (same page with hash).
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForFunction(() => document.querySelector("[data-header-brand]")?.hasAttribute("hidden"));
  check(await page.locator("[data-header-brand]").isHidden(), "compact header brand hidden at top");
  await page.evaluate(() => window.scrollTo(0, 1500));
  await page.waitForFunction(() => document.querySelector("[data-header-brand]")?.hasAttribute("hidden") === false);
  check(await page.locator("[data-header-brand]").isVisible(), "compact header brand appears after scroll");
  await page.locator("[data-header-brand]").click();
  await page.waitForFunction(() => window.scrollY < 5, null, { timeout: 5000 });
  check(new URL(page.url()).pathname === "/" && new URL(page.url()).hash === "", "home brand click lands at top without hash", page.url());

  await page.goto(BASE + "/#poojan", { waitUntil: "domcontentloaded" });
  await ready(page);
  await page.waitForTimeout(400);
  await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
  await page.waitForFunction(() => document.querySelector("[data-header-brand]")?.hasAttribute("hidden") === false);
  await page.locator("[data-header-brand]").click();
  await page.waitForFunction(() => window.scrollY < 5, null, { timeout: 5000 });
  check(new URL(page.url()).pathname === "/" && new URL(page.url()).hash === "", "home brand clears section hash and returns to top", page.url());

  // Axe on home light (includes new search panels).
  const homeAxe = await runAxe(page);
  check(homeAxe.length === 0, "home axe WCAG A/AA clean (light)", homeAxe.join(", "));
  check(errors.length === 0, "home has no page errors", errors.join(" | "));
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 2. Sticky brand from another page + brand position at breakpoints
// ---------------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/consultations/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForFunction(() => document.querySelector("[data-header-brand]")?.hasAttribute("hidden") === false);
  const overlap = await page.evaluate(() => {
    const brand = document.querySelector("[data-header-brand]")?.getBoundingClientRect();
    const nav = document.querySelector(".nav-mega")?.getBoundingClientRect();
    return { brandRight: brand?.right, navLeft: nav?.left };
  });
  check(overlap.brandRight <= overlap.navLeft - 4, "compact brand does not overlap mega nav at 1280", JSON.stringify(overlap));
  await page.locator("[data-header-brand]").click();
  await page.waitForURL(BASE + "/", { timeout: 10000 });
  check(new URL(page.url()).pathname === "/" && (await page.evaluate(() => window.scrollY)) < 5, "brand from directory navigates home top");
  await ctx.close();
}

// Brand position must clear the 10-tab nav on wide desktop too.
for (const width of [1440, 1920]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await ready(page);
  await page.evaluate(() => window.scrollTo(0, 1500));
  await page.waitForFunction(() => document.querySelector("[data-header-brand]")?.hasAttribute("hidden") === false);
  const gap = await page.evaluate(() => {
    const brand = document.querySelector("[data-header-brand]")?.getBoundingClientRect();
    const nav = document.querySelector(".nav-mega")?.getBoundingClientRect();
    return { brandRight: brand?.right, navLeft: nav?.left };
  });
  check(gap.brandRight <= gap.navLeft - 4, `compact brand clears mega nav at ${width}`, JSON.stringify(gap));
  await ctx.close();
}

// Mobile brand appears after scroll.
{
  const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await ready(page);
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForFunction(() => document.querySelector("[data-header-brand]")?.hasAttribute("hidden") === false);
  const mobile = await page.evaluate(() => {
    const brand = document.querySelector("[data-header-brand]")?.getBoundingClientRect();
    const menu = document.querySelector("[data-drawer-toggle]")?.getBoundingClientRect();
    return { visible: !!brand && brand.width > 0, brandRight: brand?.right, menuLeft: menu?.left };
  });
  check(mobile.visible && mobile.brandRight <= mobile.menuLeft - 4, "mobile sticky brand visible and clear of menu", JSON.stringify(mobile));
  await ctx.close();
}

// Hindi brand link stays on the Hindi home route.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/hi/consultations/", { waitUntil: "domcontentloaded" });
  await ready(page);
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForFunction(() => document.querySelector("[data-header-brand]")?.hasAttribute("hidden") === false);
  await page.locator("[data-header-brand]").click();
  await page.waitForURL(BASE + "/hi/", { timeout: 10000 });
  check(new URL(page.url()).pathname === "/hi/" && (await page.evaluate(() => window.scrollY)) < 5, "HI brand from directory navigates Hindi home top", page.url());
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 3. Standalone EN pages
// ---------------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  const page = await ctx.newPage();

  // Consultations
  await page.goto(BASE + "/consultations/", { waitUntil: "domcontentloaded" });
  await ready(page);
  check((await items(page, "consultations").count()) === 3, "consultations directory has 3 cards");
  const cons = await page.evaluate(() => ({
    body: document.body.innerText,
    count: document.querySelector('[data-section-count="consultations"]')?.textContent?.trim(),
    form: document.querySelector('form#book[data-booking-endpoint="/api/v1/requests/consultation"]') !== null,
    cardHref: document.querySelector('[data-section-search="consultations"] .section-search-card-link')?.getAttribute("href"),
  }));
  check(!cons.body.includes("Launch preview") && !cons.body.includes("illustrative while the directory"), "consultations launch preview note removed");
  check(cons.count === "Showing 3 of 3 scholars", "consultations initial count", cons.count ?? "");
  check(cons.form, "consultations booking form preserved");
  check(cons.cardHref === "/consultations/vidyadhar-shastri/", "consultations profile CTA link", cons.cardHref ?? "");
  await input(page, "consultations").fill("Prashna");
  await page.waitForTimeout(80);
  check((await shownItems(page, "consultations").count()) === 1 && (await shownItems(page, "consultations").first().innerText()).includes("Ananya Dave"), "consultations search filters Prashna");
  check((await page.locator('[data-section-count="consultations"]').innerText()) === "Showing 1 of 3 scholars", "consultations visible count updates");
  await page.locator('[data-section-search="consultations"] [data-section-clear]').click();
  await chip(page, "consultations", "marriage").click();
  check((await shownItems(page, "consultations").count()) === 1, "consultations marriage chip filters");
  await chip(page, "consultations", "vedic-kundli").click();
  const kundliNames = await shownItems(page, "consultations").allInnerTexts();
  check(
    kundliNames.length === 2 && kundliNames.every((t) => !t.includes("Rakesh Mishra")),
    "consultations Vedic Kundli chip excludes non-Kundli Vastu specialist",
    kundliNames.map((t) => t.split("\n")[0]).join(" | "),
  );
  await input(page, "consultations").fill("no-scholar");
  await page.waitForTimeout(80);
  check(await emptyBox(page, "consultations").isVisible(), "consultations empty state visible");
  await page.locator('[data-section-search="consultations"] [data-section-reset]').click();
  check((await shownItems(page, "consultations").count()) === 3 && (await input(page, "consultations").inputValue()) === "", "consultations reset restores all");
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${OUT}/consultations-1440.png` });
  const consAxe = await runAxe(page);
  check(consAxe.length === 0, "consultations axe WCAG A/AA clean (light)", consAxe.join(", "));

  // Poojan
  await page.goto(BASE + "/poojan/", { waitUntil: "domcontentloaded" });
  await ready(page);
  check((await items(page, "poojan").count()) === 3, "poojan catalogue has 3 cards");
  const poo = await page.evaluate(() => ({
    count: document.querySelector('[data-section-count="poojan"]')?.textContent?.trim(),
    form: document.querySelector('form#book[data-booking-endpoint="/api/v1/requests/puja"]') !== null,
    detail: document.querySelector('[data-section-search="poojan"] .section-search-card-link')?.getAttribute("href"),
    legacyCards: document.querySelectorAll(".poo article.card .name").length,
    legacyProfile: document.querySelector(".poo article.card a.profile") !== null,
  }));
  check(poo.count === "Showing 3 of 3 pujas", "poojan initial count", poo.count ?? "");
  check(poo.form, "poojan booking form preserved");
  check(poo.detail === "/poojan/navagraha-shanti/", "poojan details CTA link", poo.detail ?? "");
  check(poo.legacyCards === 3 && poo.legacyProfile, "poojan legacy card/profile hooks preserved", `${poo.legacyCards}/${poo.legacyProfile}`);
  for (const [value, expected, label] of [
    ["graha-shanti", "Navagraha Shanti Pooja", "Graha Shanti"],
    ["shiva", "Maha Rudrabhishek Pooja", "Shiva Aradhana"],
    ["vastu-home", "Griha Pravesh & Vastu Shanti", "Vastu & Home"],
    ["online", "Navagraha Shanti Pooja", "Online Sankalp"],
  ]) {
    await chip(page, "poojan", value).click();
    const visible = await shownItems(page, "poojan").count();
    const first = visible ? await shownItems(page, "poojan").first().innerText() : "";
    check(visible === 1 && first.includes(expected), `poojan ${label} chip filters`, `${visible}:${first.slice(0, 40)}`);
  }
  await chip(page, "poojan", "all").click();
  await input(page, "poojan").fill("Rudrabhishek");
  await page.waitForTimeout(80);
  check((await shownItems(page, "poojan").count()) === 1, "poojan search filters Rudrabhishek");
  await input(page, "poojan").fill("no-pooja");
  await page.waitForTimeout(80);
  check(await emptyBox(page, "poojan").isVisible(), "poojan empty state visible");
  await page.locator('[data-section-search="poojan"] [data-section-reset]').click();
  check((await shownItems(page, "poojan").count()) === 3 && (await input(page, "poojan").inputValue()) === "", "poojan reset restores all");
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${OUT}/poojan-1440.png` });
  const pooAxe = await runAxe(page);
  check(pooAxe.length === 0, "poojan axe WCAG A/AA clean (light)", pooAxe.join(", "));

  // Calculators
  await page.goto(BASE + "/calculators/", { waitUntil: "domcontentloaded" });
  await ready(page);
  const calc = await page.evaluate(() => {
    const roots = document.querySelector('[data-section-search="calculators"]');
    const cards = [...(roots?.querySelectorAll("[data-section-item]") ?? [])];
    return {
      countLabel: document.querySelector('[data-section-count="calculators"]')?.textContent?.trim(),
      cards: cards.length,
      uniqueHrefs: new Set(cards.map((a) => a.getAttribute("href"))).size,
      chips: [...(roots?.querySelectorAll("[data-section-chip]") ?? [])].map((c) => ({ value: c.dataset.filterValue, label: c.textContent.trim() })),
    };
  });
  check(calc.countLabel === "Showing 23 of 23 calculators", "calculators initial count", calc.countLabel ?? "");
  check(calc.cards === 23 && calc.uniqueHrefs === 23, "calculators shows 23 unique cards", `${calc.cards}/${calc.uniqueHrefs}`);
  const calcLede = await page.locator("h1 + p").innerText();
  check(
    calcLede.includes("Every tool is computed by the Vyotish backend engine") && !calcLede.includes("(/api/v1)"),
    "calculators lede omits (/api/v1)",
    calcLede.slice(0, 120),
  );
  check(
    JSON.stringify(calc.chips.map((c) => c.label)) ===
      JSON.stringify(["All (23)", "Birth Charts (6)", "Doshas & Transits (4)", "Numerology (6)", "Sun, Moon & Fun (7)"]),
    "calculators chips and counts match design",
    calc.chips.map((c) => c.label).join(" | "),
  );
  for (const [value, expected] of [
    ["birth-charts", 6],
    ["doshas-transits", 4],
    ["numerology", 6],
    ["sun-moon-fun", 7],
    ["all", 23],
  ]) {
    await chip(page, "calculators", value).click();
    const visible = await shownItems(page, "calculators").count();
    check(visible === expected, `calculators ${value} chip shows ${expected}`, String(visible));
  }
  await input(page, "calculators").fill("FLAMES");
  await page.waitForTimeout(80);
  check((await shownItems(page, "calculators").count()) === 1 && (await shownItems(page, "calculators").first().innerText()).includes("FLAMES"), "calculators search FLAMES");
  const groupsFlames = await page.evaluate(() =>
    [...document.querySelectorAll('[data-section-search="calculators"] [data-section-group]')].map((g) => ({
      hidden: g.hidden,
      text: g.querySelector("h2")?.textContent?.trim(),
      visible: g.querySelectorAll("[data-section-item]:not([hidden])").length,
    })),
  );
  check(groupsFlames.length === 2 && groupsFlames[0].hidden && groupsFlames[1].visible === 1, "calculators hides empty Featured group", JSON.stringify(groupsFlames));
  check((await status(page, "calculators").innerText()).includes("1 of 23"), "calculators status updates");
  await page.locator('[data-section-search="calculators"] [data-section-clear]').click();
  await input(page, "calculators").fill("साढ़े साती");
  await page.waitForTimeout(80);
  check((await shownItems(page, "calculators").count()) === 1 && (await shownItems(page, "calculators").first().innerText()).includes("Shani Sade Sati"), "calculators Hindi search filters Sade Sati");
  await input(page, "calculators").fill("Rashi");
  await page.waitForTimeout(80);
  check((await shownItems(page, "calculators").count()) === 2, "calculators search Rashi includes Surya Rashi", String(await shownItems(page, "calculators").count()));
  await page.locator('[data-section-search="calculators"] [data-section-clear]').click();
  await input(page, "calculators").fill("no-calculator-here");
  await page.waitForTimeout(80);
  check(await emptyBox(page, "calculators").isVisible(), "calculators empty state visible");
  await page.locator('[data-section-search="calculators"] [data-section-reset]').click();
  check((await shownItems(page, "calculators").count()) === 23 && (await input(page, "calculators").inputValue()) === "", "calculators reset restores all 23");
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${OUT}/calculators-1440.png` });
  const calcAxe = await runAxe(page);
  check(calcAxe.length === 0, "calculators axe WCAG A/AA clean (light)", calcAxe.join(", "));

  // Gemstones should follow the normal light default; the live-store CTA style
  // must also stay legible in day theme (H1 regression guard).
  await page.goto(BASE + "/gemstones/", { waitUntil: "domcontentloaded" });
  const gem = await page.evaluate(() => {
    const parse = (value) => value.match(/\d+(?:\.\d+)?/g).slice(0, 3).map(Number);
    const lum = ([r, g, b]) => {
      const channel = (v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    const tokenColor = (name) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${name})`;
      document.body.append(probe);
      const value = getComputedStyle(probe).color;
      probe.remove();
      return value;
    };
    // The live-store .cta uses these two theme-aware tokens (also guarded in
    // scripts/section-search.test.ts).
    const fgValue = tokenColor("--color-on-primary");
    const bgValue = tokenColor("--color-primary");
    const fg = parse(fgValue);
    const bg = parse(bgValue);
    const ratio = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
    return {
      fg: fgValue,
      bg: bgValue,
      ratio: Number(ratio.toFixed(2)),
      darkClass: document.documentElement.classList.contains("dark"),
      theme: document.documentElement.getAttribute("data-theme"),
      pageBg: getComputedStyle(document.body).backgroundColor,
      h1: document.querySelector("h1")?.textContent?.trim(),
    };
  });
  check(!gem.darkClass && !gem.theme && gem.pageBg !== "rgb(20, 19, 18)", "gemstones defaults to day mode", JSON.stringify(gem));
  check(gem.ratio >= 4.5, "gemstones live CTA tokens contrast >= 4.5 in day theme", `${gem.ratio}: ${gem.fg} on ${gem.bg}`);
  await page.screenshot({ path: `${OUT}/gemstones-light-1440.png` });

  await ctx.close();
}

// ---------------------------------------------------------------------------
// 4. Hindi twins
// ---------------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/hi/", { waitUntil: "domcontentloaded" });
  await ready(page);
  const hiHome = await page.evaluate(() => ({
    calcLink: [...document.querySelectorAll("#calculators a")].find((a) => a.textContent.includes("सभी कैलकुलेटर"))?.getAttribute("href"),
    poojaHeadingHref: document.querySelector("#poojan h2 a")?.getAttribute("href"),
    astroLink: [...document.querySelectorAll("#consultations a")].find((a) => a.textContent.includes("सभी ज्योतिषी देखें"))?.getAttribute("href"),
    profile: document.querySelector("#consultations .section-search-card-link")?.getAttribute("href"),
    poojaDetail: document.querySelector("#poojan .section-search-card-link")?.getAttribute("href"),
    liveChat: document.body.innerText.includes("लाइव चैट"),
    placeholder: document.querySelector("#section-search-home-calculators")?.getAttribute("placeholder"),
  }));
  check(hiHome.calcLink === "/hi/calculators/", "HI home All calculators link localized", hiHome.calcLink ?? "");
  check(hiHome.poojaHeadingHref === "/hi/poojan/", "HI home pooja catalogue heading link localized", hiHome.poojaHeadingHref ?? "");
  check(hiHome.astroLink === "/hi/consultations/", "HI home View all astrologers link localized", hiHome.astroLink ?? "");
  check(hiHome.profile?.startsWith("/hi/consultations/"), "HI home astrologer card link localized", hiHome.profile ?? "");
  check(hiHome.poojaDetail?.startsWith("/hi/poojan/"), "HI home pooja card detail link localized", hiHome.poojaDetail ?? "");
  check(!hiHome.liveChat, "HI home live chat sentence removed");
  check(hiHome.placeholder?.includes("कैलकुलेटर"), "HI home search placeholder translated", hiHome.placeholder ?? "");

  await input(page, "home-calculators").fill("साढ़े साती");
  await page.waitForTimeout(80);
  check((await shownItems(page, "home-calculators").count()) === 1 && (await shownItems(page, "home-calculators").first().innerText()).includes("Shani Sade Sati"), "HI home calculators Hindi search works");
  await page.locator('[data-section-search="home-calculators"] [data-section-clear]').click();
  await input(page, "home-consultations").fill("वास्तु");
  await page.waitForTimeout(80);
  check((await shownItems(page, "home-consultations").count()) === 1 && (await shownItems(page, "home-consultations").first().innerText()).includes("Rakesh Mishra"), "HI home consultations Hindi search works");
  await page.locator('[data-section-search="home-consultations"] [data-section-clear]').click();
  await input(page, "home-poojan").fill("रुद्राभिषेक");
  await page.waitForTimeout(80);
  check((await shownItems(page, "home-poojan").count()) === 1 && (await shownItems(page, "home-poojan").first().innerText()).includes("Maha Rudrabhishek Pooja"), "HI home poojan Hindi search works");
  check((await status(page, "home-poojan").innerText()).includes("कुल 3 पूजाओं"), "HI home status localized", await status(page, "home-poojan").innerText());
  const hiHomeAxe = await runAxe(page);
  check(hiHomeAxe.length === 0, "HI home axe WCAG A/AA clean", hiHomeAxe.join(", "));
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${OUT}/home-hi-1440.png` });

  await page.goto(BASE + "/hi/consultations/", { waitUntil: "domcontentloaded" });
  await ready(page);
  const hiCons = await page.evaluate(() => ({
    count: document.querySelector('[data-section-count="consultations"]')?.textContent?.trim(),
    placeholder: document.querySelector("#section-search-consultations")?.getAttribute("placeholder"),
    preview: document.body.innerText.includes("लॉन्च प्रीव्यू"),
    link: document.querySelector('[data-section-search="consultations"] .section-search-card-link')?.getAttribute("href"),
  }));
  check(hiCons.count === "कुल 3 ज्योतिषियों में से 3 दिखाए जा रहे हैं", "HI consultations initial count", hiCons.count ?? "");
  check(hiCons.placeholder?.includes("ज्योतिषी खोजें"), "HI consultations search placeholder", hiCons.placeholder ?? "");
  check(!hiCons.preview, "HI consultations preview note removed");
  check(hiCons.link?.startsWith("/hi/consultations/"), "HI consultations profile link localized", hiCons.link ?? "");
  await input(page, "consultations").fill("विवाह");
  await page.waitForTimeout(80);
  check((await shownItems(page, "consultations").count()) === 1 && (await shownItems(page, "consultations").first().innerText()).includes("Ananya Dave"), "HI consultations Hindi search works");
  const hiConsAxe = await runAxe(page);
  check(hiConsAxe.length === 0, "HI consultations axe WCAG A/AA clean", hiConsAxe.join(", "));
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${OUT}/consultations-hi-1440.png` });

  await page.goto(BASE + "/hi/poojan/", { waitUntil: "domcontentloaded" });
  await ready(page);
  const hiPoo = await page.evaluate(() => ({
    count: document.querySelector('[data-section-count="poojan"]')?.textContent?.trim(),
    detail: document.querySelector('[data-section-search="poojan"] .section-search-card-link')?.getAttribute("href"),
    chip: document.querySelector('[data-section-search="poojan"] [data-filter-value="online"]')?.textContent?.trim(),
  }));
  check(hiPoo.count === "कुल 3 पूजाओं में से 3 दिखाई जा रही हैं", "HI poojan initial count", hiPoo.count ?? "");
  check(hiPoo.detail?.startsWith("/hi/poojan/"), "HI poojan detail link localized", hiPoo.detail ?? "");
  check(hiPoo.chip?.includes("ऑनलाइन संकल्प"), "HI poojan chips localized", hiPoo.chip ?? "");
  await input(page, "poojan").fill("रुद्राभिषेक");
  await page.waitForTimeout(80);
  check((await shownItems(page, "poojan").count()) === 1, "HI poojan Hindi search works");
  const hiPooAxe = await runAxe(page);
  check(hiPooAxe.length === 0, "HI poojan axe WCAG A/AA clean", hiPooAxe.join(", "));
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${OUT}/poojan-hi-1440.png` });

  await page.goto(BASE + "/hi/calculators/", { waitUntil: "domcontentloaded" });
  await ready(page);
  const hiCalc = await page.evaluate(() => ({
    count: document.querySelector('[data-section-count="calculators"]')?.textContent?.trim(),
    card: document.querySelector('[data-section-search="calculators"] [data-section-item]')?.getAttribute("href"),
    chip: document.querySelector('[data-section-search="calculators"] [data-filter-value="sun-moon-fun"]')?.textContent?.trim(),
  }));
  check(hiCalc.count === "कुल 23 कैलकुलेटर में से 23 दिखाए जा रहे हैं", "HI calculators initial count", hiCalc.count ?? "");
  const hiCalcLede = await page.locator("h1 + p").innerText();
  check(!hiCalcLede.includes("(/api/v1)") && hiCalcLede.includes("बैकएंड इंजन"), "HI calculators lede omits (/api/v1)", hiCalcLede.slice(0, 100));
  check(hiCalc.card?.startsWith("/hi/calculators/"), "HI calculators card link localized", hiCalc.card ?? "");
  check(hiCalc.chip?.includes("सूर्य, चंद्र और मनोरंजन (7)"), "HI calculators chips localized", hiCalc.chip ?? "");
  await input(page, "calculators").fill("साढ़े साती");
  await page.waitForTimeout(80);
  check((await shownItems(page, "calculators").count()) === 1, "HI calculators Hindi search works");
  const hiCalcAxe = await runAxe(page);
  check(hiCalcAxe.length === 0, "HI calculators axe WCAG A/AA clean", hiCalcAxe.join(", "));
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${OUT}/calculators-hi-1440.png` });

  await page.goto(BASE + "/hi/gemstones/", { waitUntil: "domcontentloaded" });
  const gemHi = await page.evaluate(() => ({
    dark: document.documentElement.classList.contains("dark"),
    theme: document.documentElement.getAttribute("data-theme"),
  }));
  check(!gemHi.dark && !gemHi.theme, "HI gemstones defaults to day mode", JSON.stringify(gemHi));
  await ctx.close();
}

// ---------------------------------------------------------------------------
// 5. Responsive layout + screenshots + dark mode
// ---------------------------------------------------------------------------
{
  for (const width of [360, 768, 1280, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: "light" });
    const page = await ctx.newPage();
    for (const path of ["/", "/consultations/", "/poojan/", "/calculators/"]) {
      await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
      await ready(page);
      const layout = await page.evaluate(() => {
        const inner = window.innerWidth;
        const rects = [...document.querySelectorAll("[data-section-search]")].map((root) => {
          const r = root.getBoundingClientRect();
          return { l: r.left, r: r.right, w: r.width };
        });
        return {
          scrollW: document.documentElement.scrollWidth,
          inner,
          rects,
        };
      });
      check(layout.scrollW <= layout.inner + 1, `${width}px ${path} no horizontal overflow`, `${layout.scrollW}/${layout.inner}`);
      check(
        layout.rects.length > 0 && layout.rects.every((r) => r.l >= -1 && r.r <= layout.inner + 1),
        `${width}px ${path} search panels fit viewport`,
        JSON.stringify(layout.rects),
      );
    }
    if (width === 360) {
      const page2 = await ctx.newPage();
      await page2.goto(BASE + "/calculators/", { waitUntil: "domcontentloaded" });
      await ready(page2);
      await page2.screenshot({ path: `${OUT}/calculators-360.png` });
      await page2.goto(BASE + "/", { waitUntil: "domcontentloaded" });
      await ready(page2);
      await page2.screenshot({ path: `${OUT}/home-360.png` });
      await page2.close();
    }
    await ctx.close();
  }

  // Coarse-pointer chips are at least 44px tall.
  {
    const ctx = await browser.newContext({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await ctx.newPage();
    await page.goto(BASE + "/calculators/", { waitUntil: "domcontentloaded" });
    await ready(page);
    const chipHeights = await page.evaluate(() =>
      [...document.querySelectorAll('[data-section-search="calculators"] [data-section-chip]')].map(
        (chip) => chip.getBoundingClientRect().height,
      ),
    );
    check(
      chipHeights.length >= 5 && chipHeights.every((height) => height >= 44),
      "coarse-pointer filter chips are >= 44px targets",
      chipHeights.map((h) => h.toFixed(1)).join(", "),
    );
    await ctx.close();
  }

  // Dark mode smoke + axe on all four pages.
  {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      colorScheme: "dark",
    });
    const page = await ctx.newPage();
    for (const path of ["/consultations/", "/poojan/", "/calculators/"]) {
      await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
      await ready(page);
      const dark = await page.evaluate(() => ({
        dark: document.documentElement.classList.contains("dark"),
        searchBg: getComputedStyle(document.querySelector("[data-section-search] > div")).backgroundColor,
      }));
      check(dark.dark, `dark color scheme applies to ${path}`, JSON.stringify(dark));
      const darkAxe = await runAxe(page);
      check(darkAxe.length === 0, `${path} axe WCAG A/AA clean (dark)`, darkAxe.join(", "));
      if (path === "/calculators/") {
        await page.screenshot({ path: `${OUT}/calculators-dark-1440.png` });
      }
    }
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
    await ready(page);
    await page.evaluate(axeSrc);
    const homeDark = await page.evaluate(async () => {
      // @ts-expect-error injected by axe source
      const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] });
      return r.violations.map((v) => `${v.id}(${v.nodes.length})`);
    });
    check(homeDark.length === 0, "home axe WCAG A/AA clean (dark)", homeDark.join(", "));
    await page.screenshot({ path: `${OUT}/home-dark-1440.png` });
    await ctx.close();
  }
}

await browser.close();
console.log(`\n${results.length - fails}/${results.length} checks passed`);
if (fails > 0) {
  console.log(`FAILURES (${fails}):`);
  for (const r of results.filter((x) => !x.ok)) console.log(` - ${r.label}${r.detail ? ` — ${r.detail}` : ""}`);
  process.exit(1);
}
