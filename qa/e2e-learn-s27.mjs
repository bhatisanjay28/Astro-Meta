// Story S27 — Learn CMS + EN↔HI bilingual linking E2E verification.
// Part A: Public EN/HI Learn hubs, all 7 article pairs, switcher, mega-menu, SEO/noindex, sitemap.xml.
// Part B: Admin Dashboard card + Learn list + Learn editor (network-mocked admin API, no creds needed).
//
// Run: CHROME_PATH="..." QA_BASE=http://127.0.0.1:4321 bun qa/e2e-learn-s27.mjs
import { chromium } from "playwright-core";

const BASE = (process.env.QA_BASE ?? "http://127.0.0.1:4321").replace(/\/$/, "");
const SLUGS = [
  "the-12-rashis",
  "navagraha-nine-grahas",
  "the-27-nakshatras",
  "the-12-houses",
  "panchang-limbs-and-yogas",
  "doshas-in-the-chart",
  "vimshottari-dasha",
];

let pass = 0;
let fail = 0;
const failures = [];
function check(name, ok, detail = "") {
  if (ok) {
    pass++;
  } else {
    fail++;
    const msg = `${name}${detail ? ` — ${detail}` : ""}`;
    failures.push(msg);
    console.log(`  FAIL ${msg}`);
  }
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  headless: true,
});

const consoleErrors = [];
const pageErrors = [];

// =========================================================================
// PART A: Public Learn EN ↔ HI routes, switcher, mega-menu, SEO, sitemap
// =========================================================================
console.log("=== PART A: Public Learn EN ↔ HI ===");
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(`public: ${m.text()}`);
  });
  page.on("pageerror", (e) => pageErrors.push(`public: ${e.message}`));

  // A1: EN hub -> 7 cards -> switch to HI hub -> 7 HI cards with /hi/astrology/learn/<slug>/
  await page.goto(`${BASE}/astrology/learn/`, { waitUntil: "load" });
  const enHubLinks = await page.locator("a.card").evaluateAll((els) =>
    els.map((el) => el.getAttribute("href")),
  );
  check(
    "EN hub lists all 7 slugs in order",
    JSON.stringify(enHubLinks) === JSON.stringify(SLUGS.map((s) => `/astrology/learn/${s}/`)),
    JSON.stringify(enHubLinks),
  );

  await page.locator('a[href="/hi/astrology/learn/"]').first().click();
  await page.waitForURL("**/hi/astrology/learn/");
  const hiHubLinks = await page.locator("a.card").evaluateAll((els) =>
    els.map((el) => el.getAttribute("href")),
  );
  check(
    "HI hub lists all 7 /hi/astrology/learn/<slug>/ links",
    JSON.stringify(hiHubLinks) === JSON.stringify(SLUGS.map((s) => `/hi/astrology/learn/${s}/`)),
    JSON.stringify(hiHubLinks),
  );
  const hiSoonBadges = await page.locator("main .badge-soon").count();
  check("HI hub shows highlight-only badge on 7 placeholders", hiSoonBadges === 7, `count=${hiSoonBadges}`);

  // A2: Bug fix — /astrology/learn/the-12-rashis/ -> click हिन्दी -> /hi/astrology/learn/the-12-rashis/ -> click English -> back
  await page.goto(`${BASE}/astrology/learn/the-12-rashis/`, { waitUntil: "load" });
  check("EN article has full prose", (await page.locator("article .prose p").count()) >= 3);
  check("EN article has NO noindex", (await page.locator('meta[name="robots"][content*="noindex"]').count()) === 0);
  check(
    "EN article omits hreflang while HI twin is highlight-only",
    (await page.locator('link[rel="alternate"][hreflang]').count()) === 0,
  );
  const jsonLdTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((els) =>
    els.flatMap((el) => {
      try {
        const parsed = JSON.parse(el.textContent || "null");
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        return arr.map((x) => x?.["@type"]).filter(Boolean);
      } catch {
        return [];
      }
    }),
  );
  check(
    "EN article emits Article + BreadcrumbList JSON-LD",
    jsonLdTypes.includes("Article") && jsonLdTypes.includes("BreadcrumbList"),
    JSON.stringify(jsonLdTypes),
  );

  // Click Hindi switcher in top bar
  const hiSwitch = page.locator('a[lang="hi"][href="/hi/astrology/learn/the-12-rashis/"]').first();
  check("Hindi switcher points directly to /hi/astrology/learn/the-12-rashis/", (await hiSwitch.count()) === 1);
  await hiSwitch.click();
  await page.waitForURL("**/hi/astrology/learn/the-12-rashis/");
  check(
    "Switcher navigated to /hi/astrology/learn/the-12-rashis/ (not hub)",
    new URL(page.url()).pathname === "/hi/astrology/learn/the-12-rashis/",
    page.url(),
  );

  // Verify HI highlight-only page content & SEO
  check("HI page html[lang=hi]", (await page.locator("html").getAttribute("lang")) === "hi");
  const hiH1 = (await page.locator("h1").first().textContent())?.trim() ?? "";
  check("HI page renders Hindi h1", hiH1.includes("12 राशियाँ"), hiH1);
  const hiLede = (await page.locator(".lede").first().textContent())?.trim() ?? "";
  check("HI page renders Hindi topic highlight", hiLede.length > 20, hiLede);
  check("HI highlight page renders coming-soon notice", (await page.locator(".coming-soon").count()) === 1);
  check(
    "HI coming-soon notice links to EN edition",
    (await page.locator('.coming-soon a[href="/astrology/learn/the-12-rashis/"]').count()) === 1,
  );
  check(
    "HI highlight page has noindex meta",
    (await page.locator('meta[name="robots"][content*="noindex"]').count()) === 1,
  );
  check(
    "HI highlight page has NO hreflang alternates",
    (await page.locator('link[rel="alternate"][hreflang]').count()) === 0,
  );
  check(
    "HI highlight page omits JSON-LD",
    (await page.locator('script[type="application/ld+json"]').count()) === 0,
  );
  check(
    "HI page related articles link to /hi/astrology/learn/<slug>/",
    (await page.locator('aside.more a[href^="/hi/astrology/learn/"]').count()) === 3,
  );

  // Header mega-menu Learn links on HI page should point to /hi/astrology/learn/...
  const megaLearnHrefs = await page
    .locator('header a[href*="/astrology/learn/the-12-rashis"], nav a[href*="/astrology/learn/the-12-rashis"]')
    .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  check(
    "Header/nav Learn links on HI page use /hi/ prefix",
    megaLearnHrefs.length > 0 && megaLearnHrefs.every((h) => h?.startsWith("/hi/astrology/learn/")),
    JSON.stringify(megaLearnHrefs),
  );

  // Switch back to English
  await page.locator('a[href="/astrology/learn/the-12-rashis/"]:has-text("English")').first().click();
  await page.waitForURL("**/astrology/learn/the-12-rashis/");
  check(
    "English switcher returns to /astrology/learn/the-12-rashis/",
    new URL(page.url()).pathname === "/astrology/learn/the-12-rashis/",
    page.url(),
  );

  // A3: Verify all 7 EN <-> HI pairs return 200 and pair reciprocally
  for (const slug of SLUGS) {
    const enRes = await page.goto(`${BASE}/astrology/learn/${slug}/`, { waitUntil: "domcontentloaded" });
    check(`EN 200 ${slug}`, enRes?.status() === 200, `status=${enRes?.status()}`);
    check(
      `EN switcher -> HI ${slug}`,
      (await page.locator(`a[lang="hi"][href="/hi/astrology/learn/${slug}/"]`).count()) >= 1,
    );

    const hiRes = await page.goto(`${BASE}/hi/astrology/learn/${slug}/`, { waitUntil: "domcontentloaded" });
    check(`HI 200 ${slug}`, hiRes?.status() === 200, `status=${hiRes?.status()}`);
    check(
      `HI switcher -> EN ${slug}`,
      (await page.locator(`a[href="/astrology/learn/${slug}/"]:has-text("English")`).count()) >= 1,
    );
    check(
      `HI noindex ${slug}`,
      (await page.locator('meta[name="robots"][content*="noindex"]').count()) === 1,
    );
  }

  // A4: Sitemap check
  const smRes = await ctx.request.get(`${BASE}/sitemap.xml`);
  const smXml = await smRes.text();
  check("sitemap.xml HTTP 200", smRes.status() === 200);
  for (const slug of SLUGS) {
    check(`sitemap includes EN ${slug}`, smXml.includes(`/astrology/learn/${slug}/`));
    check(`sitemap excludes highlight-only HI ${slug}`, !smXml.includes(`/hi/astrology/learn/${slug}/`));
  }

  await ctx.close();
}

// =========================================================================
// PART B: Admin Dashboard + Learn CMS (route-mocked API)
// =========================================================================
if (process.env.QA_SKIP_ADMIN !== "1") {
console.log("=== PART B: Admin Learn CMS ===");
{
  const EN1 = {
    id: "11111111-1111-4111-8111-111111111111",
    slug: "the-12-rashis",
    lang: "en",
    translation_group_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    title: "The 12 Rashis — Moon Signs in Vedic Astrology",
    description: "Every rashi has a lord, an element, and a temperament.",
    content_md: "## Overview\n\nVedic Moon signs are sidereal.",
    sort_order: 1,
    status: "published",
    has_body: true,
    reading_minutes: 4,
    seo_title: null,
    seo_description: null,
    canonical_url: null,
    og_image_url: null,
    updated_at: "2026-12-02T10:00:00Z",
    sibling: {
      id: "22222222-2222-4222-8222-222222222222",
      slug: "the-12-rashis",
      lang: "hi",
      status: "published",
      has_body: false,
    },
  };
  const HI1 = {
    id: "22222222-2222-4222-8222-222222222222",
    slug: "the-12-rashis",
    lang: "hi",
    translation_group_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    title: "12 राशियाँ — वैदिक ज्योतिष में चंद्र राशि",
    description: "प्रत्येक राशि का अपना स्वामी ग्रह, तत्व और स्वभाव होता है।",
    content_md: "",
    sort_order: 1,
    status: "published",
    has_body: false,
    reading_minutes: 0,
    seo_title: null,
    seo_description: null,
    canonical_url: null,
    og_image_url: null,
    updated_at: "2026-12-02T10:00:00Z",
    sibling: {
      id: "11111111-1111-4111-8111-111111111111",
      slug: "the-12-rashis",
      lang: "en",
      status: "published",
      has_body: true,
    },
  };
  const EN_UNPAIRED = {
    id: "33333333-3333-4333-8333-333333333333",
    slug: "ashtakavarga-basics",
    lang: "en",
    translation_group_id: null,
    title: "Ashtakavarga Basics",
    description: "Bindus and transit strength across the twelve houses.",
    content_md: "## Bindus\n\nAshtakavarga scores transit strength.",
    sort_order: 8,
    status: "draft",
    has_body: true,
    reading_minutes: 3,
    seo_title: null,
    seo_description: null,
    canonical_url: null,
    og_image_url: null,
    updated_at: "2026-12-02T11:00:00Z",
    sibling: null,
  };
  const NEW_HI_ID = "44444444-4444-4444-8444-444444444444";

  let liveRows = [EN1, HI1, EN_UNPAIRED];
  let trashedRows = [];
  const listQueries = [];
  const postPayloads = [];
  const deleteIds = [];
  const restoreIds = [];
  const xlateCalls = [];

  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(`admin: ${m.text()}`);
  });
  page.on("pageerror", (e) => pageErrors.push(`admin: ${e.message}`));

  await page.addInitScript(() => {
    sessionStorage.setItem("vyotish.admin.token", "qa-token");
    sessionStorage.setItem("vyotish.admin.refresh", "qa-refresh");
    sessionStorage.setItem("vyotish.admin.email", "qa@vyotish.com");
  });

  await page.route("**/api/v1/admin/me", (r) =>
    r.fulfill({
      json: {
        data: {
          user_id: "qa-admin",
          email: "qa@vyotish.com",
          role: "super_admin",
          display_name: "QA Admin",
          capabilities: ["posts.read", "posts.write", "posts.purge"],
        },
      },
    }),
  );

  await page.route("**/api/v1/admin/stats", (r) =>
    r.fulfill({
      json: {
        data: {
          posts: { published: 12, draft: 1, trashed: 0 },
          learn: { published: 14, draft: 2, trashed: 0 },
          astrologers: { active: 4, inactive: 0, unconsented: 0 },
          pujas: { active: 6 },
          inbox: { new: 0, older_24h: 0, scheduled_today: 0, closed_7d: 0 },
          subscribers: { confirmed: 10, unsubscribed: 0, active: 10 },
          media: { count: 8 },
        },
      },
    }),
  );

  await page.route(/\/api\/v1\/admin\/learn(\?.*)?$/, (r) => {
    const req = r.request();
    if (req.method() === "POST") {
      const body = req.postDataJSON();
      postPayloads.push(body);
      return r.fulfill({
        status: 201,
        json: {
          data: {
            id: NEW_HI_ID,
            ...body,
            has_body: Boolean((body.content_md ?? "").trim()),
            sibling: null,
          },
        },
      });
    }
    const u = new URL(req.url());
    listQueries.push(u.search);
    const deleted = u.searchParams.get("deleted") === "true";
    const lang = u.searchParams.get("lang") ?? "";
    const status = u.searchParams.get("status") ?? "";
    const q = (u.searchParams.get("q") ?? "").toLowerCase();
    let rows = deleted ? [...trashedRows] : [...liveRows];
    if (lang) rows = rows.filter((x) => x.lang === lang);
    if (status) rows = rows.filter((x) => x.status === status);
    if (q) rows = rows.filter((x) => x.title.toLowerCase().includes(q) || x.slug.toLowerCase().includes(q));
    return r.fulfill({
      json: {
        data: { articles: rows },
        meta: { page: 1, per_page: 20, total: rows.length },
      },
    });
  });

  await page.route(/\/api\/v1\/admin\/learn\/[0-9a-f-]+\/restore$/, (r) => {
    const id = r.request().url().split("/").slice(-2)[0];
    restoreIds.push(id);
    const found = trashedRows.find((x) => x.id === id);
    trashedRows = trashedRows.filter((x) => x.id !== id);
    if (found) liveRows.push({ ...found, status: "draft" });
    return r.fulfill({ json: { data: { id, restored: true, status: "draft" } } });
  });

  await page.route(/\/api\/v1\/admin\/learn\/[0-9a-f-]+\/create-translation$/, (r) => {
    const id = r.request().url().split("/").slice(-2)[0];
    xlateCalls.push(id);
    const twin = {
      id: NEW_HI_ID,
      slug: "ashtakavarga-basics",
      lang: "hi",
      translation_group_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      title: "Ashtakavarga Basics",
      description: "Bindus and transit strength across the twelve houses.",
      content_md: "",
      sort_order: 8,
      status: "draft",
      has_body: false,
      reading_minutes: 0,
      seo_title: null,
      seo_description: null,
      canonical_url: null,
      og_image_url: null,
      updated_at: "2026-12-02T11:05:00Z",
      sibling: { id: EN_UNPAIRED.id, slug: EN_UNPAIRED.slug, lang: "en", status: "draft", has_body: true },
    };
    liveRows.push(twin);
    return r.fulfill({ status: 201, json: { data: twin } });
  });

  await page.route(/\/api\/v1\/admin\/learn\/[0-9a-f-]+(\?.*)?$/, (r) => {
    const m = r.request().method();
    const id = r.request().url().split("?")[0].split("/").pop();
    if (m === "DELETE") {
      deleteIds.push(id);
      const found = liveRows.find((x) => x.id === id);
      liveRows = liveRows.filter((x) => x.id !== id);
      if (found) trashedRows.push({ ...found, status: "archived" });
      return r.fulfill({ json: { data: { id, deleted: true } } });
    }
    const found = [...liveRows, ...trashedRows].find((x) => x.id === id) ?? EN1;
    return r.fulfill({ json: { data: found } });
  });

  // B1: Dashboard stat card + sidebar nav + quick action
  console.log("  B1: Dashboard");
  await page.goto(`${BASE}/admin/`, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelector("#s-learn")?.textContent === "14", null, { timeout: 10000 });
  check("Dashboard Learn stat = 14", (await page.locator("#s-learn").textContent()) === "14");
  check("Dashboard Learn hint = 2 drafts waiting", (await page.locator("#h-learn").textContent()) === "2 drafts waiting");
  check("Sidebar has Learn articles link", (await page.locator('nav a[href="/admin/learn/"]').count()) === 1);
  check("Quick action + New learn article present", (await page.locator('a[href="/admin/learn/edit/"]').count()) === 1);

  // B2: Admin Learn list — badges, search debounce, lang filter, confirm dialog Esc + Confirm trash, restore
  console.log("  B2: Learn list");
  await page.goto(`${BASE}/admin/learn/`, { waitUntil: "load" });
  await page.waitForSelector("#rows tr[data-id]", { timeout: 10000 });
  check("Admin Learn list renders 3 fixture rows", (await page.locator("#rows tr[data-id]").count()) === 3);
  check(
    "Highlight only badge renders for empty HI row",
    (await page.locator(`#rows tr[data-id="${HI1.id}"]`).textContent())?.includes("Highlight only") ?? false,
  );
  check(
    "Full badge renders for EN row",
    (await page.locator(`#rows tr[data-id="${EN1.id}"]`).textContent())?.includes("Full") ?? false,
  );

  // Debounced search carries q
  console.log("  B2a: Search debounce");
  await page.fill("#f-q", "ashtakavarga");
  await page.waitForFunction(() => document.querySelectorAll("#rows tr[data-id]").length === 1, null, { timeout: 10000 });
  check("Search query sent q=ashtakavarga", listQueries.some((q) => q.includes("q=ashtakavarga")));
  await page.fill("#f-q", "");
  await page.waitForFunction(() => document.querySelectorAll("#rows tr[data-id]").length === 3, null, { timeout: 10000 });

  // Language filter = hi
  console.log("  B2b: Lang filter");
  await page.selectOption("#f-lang", "hi");
  await page.waitForFunction(() => document.querySelectorAll("#rows tr[data-id]").length === 1, null, { timeout: 10000 });
  check("Language filter shows only HI row", (await page.locator(`#rows tr[data-id="${HI1.id}"]`).count()) === 1);
  await page.selectOption("#f-lang", "");
  await page.waitForFunction(() => document.querySelectorAll("#rows tr[data-id]").length === 3, null, { timeout: 10000 });

  // Trash row: first cancel with Escape (native <dialog> accessibility), then confirm
  console.log("  B2c: Trash dialog + restore");
  const trashBtn = page.locator(`#rows tr[data-id="${EN_UNPAIRED.id}"] button[data-act="trash"]`);
  await trashBtn.click();
  await page.waitForSelector("dialog[open]", { timeout: 10000 });
  await page.keyboard.press("Escape");
  await page.waitForSelector("dialog[open]", { state: "detached", timeout: 10000 });
  check("Escape closes confirm dialog without DELETE", deleteIds.length === 0);

  await trashBtn.click();
  await page.waitForSelector("dialog[open]", { timeout: 10000 });
  await page.locator("dialog[open] button[data-confirm], dialog[open] button.primary, dialog[open] button.danger, dialog[open] .btn.danger").first().click();
  await page.waitForFunction(() => document.querySelectorAll("#rows tr[data-id]").length === 2, null, { timeout: 10000 });
  check("Confirm dialog fires DELETE for row", deleteIds.includes(EN_UNPAIRED.id));

  // Trash tab -> Restore
  await page.click("#tab-trash");
  await page.waitForSelector(`#rows tr[data-id="${EN_UNPAIRED.id}"] button[data-act="restore"]`, { timeout: 10000 });
  await page.click(`#rows tr[data-id="${EN_UNPAIRED.id}"] button[data-act="restore"]`);
  await page.waitForFunction(() => document.querySelectorAll("#rows tr[data-id]").length === 0, null, { timeout: 10000 });
  check("Restore fires POST /restore", restoreIds.includes(EN_UNPAIRED.id));

  // Switch back to All -> Create HI translation on unpaired row
  console.log("  B2d: Create translation");
  await page.click("#tab-live");
  await page.waitForSelector(`#rows tr[data-id="${EN_UNPAIRED.id}"] button[data-act="translate"]`, { timeout: 10000 });
  await page.click(`#rows tr[data-id="${EN_UNPAIRED.id}"] button[data-act="translate"]`);
  await page.waitForURL(`**/admin/learn/edit/?id=${NEW_HI_ID}`, { timeout: 10000 });
  check("Translate button calls /create-translation and opens new twin in editor", xlateCalls.includes(EN_UNPAIRED.id));

  // B3: Editor — existing EN article view public link + sibling panel
  console.log("  B3: Edit existing EN");
  await page.goto(`${BASE}/admin/learn/edit/?id=${EN1.id}`, { waitUntil: "load" });
  await page.waitForFunction(() => (document.querySelector("#title")?.value ?? "").includes("12 Rashis"), null, { timeout: 10000 });
  check(
    "Editor View public page link points to /astrology/learn/the-12-rashis/",
    (await page.locator("#public-link").getAttribute("href")) === "/astrology/learn/the-12-rashis/",
  );
  check(
    "Editor translation panel shows paired HI highlight-only link",
    ((await page.locator("#xlate-panel").textContent()) ?? "").toLowerCase().includes("highlight only"),
  );

  // B4: New Learn editor — EN empty body publish rejected (role=alert + focus), HI highlight-only publish accepted
  console.log("  B4: New Learn editor EN/HI validation");
  await page.goto(`${BASE}/admin/learn/edit/`, { waitUntil: "load" });
  await page.waitForSelector("#form");
  await page.fill("#title", "New Topic Test");
  await page.fill("#slug", "new-topic-test");
  await page.fill("#description", "A concise topic highlight.");
  await page.selectOption("#lang", "en");
  await page.selectOption("#status", "published");
  await page.fill("#content_md", "");
  await page.click("#save");
  await page.waitForSelector("#form-error:not([hidden])");
  check("EN empty-body publish shows role=alert error", (await page.locator("#form-error").getAttribute("role")) === "alert");
  check("EN empty-body publish blocks POST", postPayloads.length === 0);
  const activeId = await page.evaluate(() => document.activeElement?.id);
  check("Invalid submit focuses #content_md", activeId === "content_md", `focused=${activeId}`);

  // Switch to Hindi + publish with highlight only -> succeeds!
  await page.selectOption("#lang", "hi");
  check(
    "HI publish-note explains highlight-only publishing",
    (await page.locator("#publish-note").textContent())?.includes("highlight") ?? false,
  );
  // Test XSS sanitization in live preview too
  await page.fill("#content_md", "Hello <script>window.__xss=1</script> **world**");
  check(
    "Live preview sanitizes script tags",
    (await page.evaluate(() => window.__xss === undefined && !document.querySelector("#preview script"))) === true,
  );
  await page.fill("#content_md", "");
  await page.click("#save");
  await page.waitForURL(`**/admin/learn/edit/?id=${NEW_HI_ID}`);
  check(
    "HI highlight-only publish succeeds with empty content_md",
    postPayloads.length === 1 && postPayloads[0].lang === "hi" && postPayloads[0].status === "published" && postPayloads[0].content_md === "",
    JSON.stringify(postPayloads),
  );

  await ctx.close();
}
}

await browser.close();

check("Zero console errors", consoleErrors.length === 0, consoleErrors.join(" | "));
check("Zero uncaught page errors", pageErrors.length === 0, pageErrors.join(" | "));

console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
if (failures.length > 0) {
  console.log("FAILURES:\n - " + failures.join("\n - "));
  process.exit(1);
}
