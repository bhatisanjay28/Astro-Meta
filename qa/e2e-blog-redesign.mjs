// Blog redesign e2e (2026-11-28) — owner acceptance matrix for the bilingual
// Stitch-based blog. Covers: (1) hub hero/sidebar/featured/cards/search/
// load-more, (2) category pages EN+HI incl. the EXACT empty-category copy,
// (3) article page (meta, intro, dynamic TOC + scroll-spy, share row,
// JSON-LD), (4) sitemap pairing + _redirects + staged images, (5) admin
// shells compile. Drafts never build: /hi/blog has NO article pages while
// the Hindi editions are unpublished.
// Run: backend on :3101 (`bun scripts/dev-local.ts` in backend/), build the
// frontend against it (PUBLIC_API_BASE_URL=http://localhost:3101), start
// `bun run preview` on :4321, then `bun qa/e2e-blog-redesign.mjs`.
import { chromium } from "playwright-core";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = process.env.QA_BASE ?? "http://127.0.0.1:4321";
const DIST = resolve(__dirname, "../frontend/dist");
const SHOTS = resolve(__dirname, "../_bmad-output/blog-redesign/shots");
mkdirSync(SHOTS, { recursive: true });

let pass = 0;
let fail = 0;
const failures = [];
function check(name, ok, detail = "") {
  if (ok) {
    pass++;
  } else {
    fail++;
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  headless: true,
});
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const page = await ctx.newPage();

// ---- Group 0: static artefacts ------------------------------------------
console.log("Group 0 — static artefacts");
check(
  "hero image staged",
  existsSync(resolve(DIST, "images/blog/hero_cosmic_jyotish.jpg")),
);
check(
  "_redirects ships the 4 renamed categories + /blog/page/*",
  (() => {
    const t = readFileSync(resolve(DIST, "_redirects"), "utf8");
    return (
      t.includes("/blog/category/basics") &&
      t.includes("/blog/category/kundli-science") &&
      t.includes("/blog/category/panchang-guides") &&
      t.includes("/blog/category/muhurat-shastra") &&
      t.includes("/blog/page/*")
    );
  })(),
);
const OLD_SLUGS_GONE = (() => {
  for (const s of ["basics", "kundli-science", "panchang-guides", "muhurat-shastra"]) {
    if (existsSync(resolve(DIST, `blog/category/${s}`))) return false;
  }
  return true;
})();
check("no old category slugs built", OLD_SLUGS_GONE);
check("no /blog/page/N built", !existsSync(resolve(DIST, "blog/page")));
check(
  "no fabricated HI article pages while drafts unpublished",
  !existsSync(
    resolve(DIST, "hi/blog/saturn-transit-in-pisces-karmic-shifts-across-twelve-rashis"),
  ),
);

// ---- Group 1: hub --------------------------------------------------------
console.log("Group 1 — /blog/ hub");
await page.goto(BASE + "/blog/", { waitUntil: "domcontentloaded" });
check("hub serves lang=en", (await page.getAttribute("html", "lang")) === "en");
check("hero h1 present", ((await page.textContent("h1")) ?? "").trim().length > 0);
check("hero tagline/lede present", (await page.locator(".b-hero-lede").count()) === 1);
check("sidebar renders", (await page.locator("[data-blog-sidebar]").count()) === 1);
const sideCatCount = await page.locator("aside a[href^='/blog/category/']").count();
check("sidebar lists all categories (≥18)", sideCatCount >= 18, `got ${sideCatCount}`);
check("featured block present", (await page.locator(".b-feat").count()) === 1);
const cardCount = await page.locator(".b-card").count();
check("grid renders 9 first-page cards", cardCount === 9, `got ${cardCount}`);
check(
  "cards carry category label + meta",
  (await page.evaluate(() => {
    const c = document.querySelector(".b-card");
    return (
      !!c?.querySelector(".b-card-cat") &&
      !!c?.querySelector(".b-card-title") &&
      !!c?.querySelector(".b-card-excerpt") &&
      !!c?.querySelector(".b-card-meta time") &&
      !!c?.querySelector(".b-card-meta .b-card-minutes, .b-card-meta span:last-child")
    );
  })),
);
check(
  "featured card carries badge + CTA",
  (await page.evaluate(() => {
    const f = document.querySelector(".b-feat");
    return !!f?.querySelector(".b-feat-badge") && !!f?.querySelector(".b-feat-cta");
  })),
);
const moreBtn = page.locator("[data-blog-more]");
check("load-more button present", (await moreBtn.count()) === 1);
const summary = (await page.locator("[data-blog-summary]").textContent()) ?? "";
check("summary shows 10 of ≥16", /Showing 10 of (1[6-9]|[2-9]\d)/.test(summary), summary);
check("search form present", (await page.locator("[data-blog-search]").count()) === 1);
check("lang pills present", (await page.locator(".b-lang-pills a").count()) === 2);
const hiAlt = await page.getAttribute('head link[rel="alternate"][hreflang="hi"]', "href");
check("hub hreflang hi → /hi/blog/", hiAlt === "https://vyotish.com/hi/blog/", `got ${hiAlt}`);

// load-more appends the next page (live fetch against the build's API base)
await moreBtn.click();
await page.waitForFunction(() => document.querySelectorAll(".b-card").length > 9, undefined, {
  timeout: 8000,
});
const afterMore = await page.locator(".b-card").count();
check("load-more appends cards", afterMore > 9, `got ${afterMore}`);
const moreHidden = await moreBtn.evaluate((el) => el.hasAttribute("hidden"));
check("load-more hides when exhausted", moreHidden);

// search is site-wide within the edition: submitting filters, clear restores
await page.fill("#blog-q", "saturn");
await page.press("#blog-q", "Enter");
await page.waitForFunction(
  () =>
    (document.querySelector("[data-blog-heading]")?.textContent ?? "").length > 0 &&
    document.querySelectorAll(".b-card").length > 0 &&
    (document.querySelector("[data-blog-featured]")?.hasAttribute("hidden") ?? true),
  undefined,
  { timeout: 8000 },
);
const searchCards = await page.locator(".b-card").count();
check("search shows results without category filter", searchCards >= 1, `got ${searchCards}`);
await page.locator("[data-blog-clear]").click();
await page.waitForFunction(() => document.querySelectorAll(".b-card").length >= 9, undefined, {
  timeout: 8000,
});
check("clear restores the full grid", (await page.locator(".b-card").count()) >= 9);

// ---- Group 2: category pages ---------------------------------------------
console.log("Group 2 — category pages EN + HI");
const EN_CAT = "/blog/category/vedic-astrology-basics/";
const HI_CAT = "/hi/blog/category/वैदिक-ज्योतिष-की-मूल-बातें/";
await page.goto(BASE + EN_CAT, { waitUntil: "domcontentloaded" });
check("EN category 200 + h1", ((await page.textContent("h1")) ?? "").includes("Vedic Astrology Basics"));
check(
  "EN category breadcrumbs to hub",
  (await page.evaluate(() => document.querySelector(".b-crumbs a")?.getAttribute("href"))) === "/blog/",
);
check(
  "EN category sidebar marks active link",
  (await page.evaluate(() => !!document.querySelector("aside a[aria-current='page'][href='/blog/category/vedic-astrology-basics']"))),
);
check("EN category toolbar badge", (await page.locator(".b-badge").count()) === 1);
const enCatHiAlt = await page.getAttribute('head link[rel="alternate"][hreflang="hi"]', "href");
check(
  "EN category hreflang hi → Devanagari slug",
  !!enCatHiAlt && enCatHiAlt.includes("वैदिक-ज्योतिष-की-मूल-बातें"),
  `got ${enCatHiAlt}`,
);

// an empty category: the EXACT owner-approved copy
const EMPTY_COPY =
  "No articles published in this category yet. Explore other topics from Vyotish Blog.";
const emptyCat = await page.evaluate(async (base) => {
  // walk the category links until one yields the empty state (no cards)
  const links = [...document.querySelectorAll("aside a[href^='/blog/category/']")];
  for (const a of links) {
    const res = await fetch(base + a.getAttribute("href"));
    const html = await res.text();
    if (html.includes("b-empty") && !html.includes('class="b-card"')) {
      return { href: a.getAttribute("href"), html };
    }
  }
  return null;
}, BASE);
if (!emptyCat) {
  check("an empty category exists to test", false);
} else {
  check("empty category renders EXACT approved copy", emptyCat.html.includes(EMPTY_COPY));
  check(
    "empty category offers Explore All",
    emptyCat.html.includes("/blog/"),
  );
}

await page.goto(BASE + HI_CAT, { waitUntil: "domcontentloaded" });
check("HI category 200 + lang=hi", (await page.getAttribute("html", "lang")) === "hi");
check("HI category Devanagari h1", /[\u0900-\u097F]/.test((await page.textContent("h1")) ?? ""));
const hiCatEnAlt = await page.getAttribute('head link[rel="alternate"][hreflang="en"]', "href");
check(
  "HI category hreflang en → EN slug",
  hiCatEnAlt === "https://vyotish.com/blog/category/numerology" ||
    /vyotish\.com\/blog\/category\/[a-z-]+/.test(hiCatEnAlt ?? ""),
  `got ${hiCatEnAlt}`,
);
const hiCatHiHubs = await page.evaluate(() =>
  [...document.querySelectorAll("a[href]")].filter((a) => (a.getAttribute("href") ?? "").startsWith("/hi/blog/category/")).length,
);
check("HI category sidebar links HI slugs", hiCatHiHubs >= 10, `got ${hiCatHiHubs}`);

// ---- Group 3: article page -------------------------------------------------
console.log("Group 3 — article page");
await page.goto(BASE + "/blog/", { waitUntil: "domcontentloaded" });
const articleHref = await page.evaluate(() => {
  const a = document.querySelector(
    "a[href^='/blog/']:not([href='/blog/']):not([href*='/blog/category/']):not([href*='/blog/tag/']):not([href='/blog/rss.xml'])",
  );
  return a ? a.getAttribute("href") : null;
});
check("hub exposes an article link", !!articleHref, `got ${articleHref}`);
await page.goto(BASE + articleHref, { waitUntil: "domcontentloaded" });
check("article lang=en", (await page.getAttribute("html", "lang")) === "en");
check(
  "article meta row: author + date + minutes",
  (await page.evaluate(() => {
    const meta = document.querySelector(".meta");
    if (!meta) return false;
    const text = meta.textContent ?? "";
    return text.length > 0 && meta.querySelectorAll(".meta-item").length >= 3;
  })),
);
check("article hero image", (await page.locator("img.hero").count()) === 1);
check("intro lead present", (await page.locator(".intro").count()) === 1);
const h2count = await page.locator(".prose h2").count();
check("body has H2 sections", h2count >= 2, `got ${h2count}`);
const tocLinks = await page.evaluate(() => {
  const links = [...document.querySelectorAll("[data-toc-link]")];
  return links.map((a) => ({ href: a.getAttribute("href"), text: a.textContent }));
});
check("dynamic TOC populated", tocLinks.length >= 2, `got ${tocLinks.length}`);
check(
  "TOC anchors match rendered heading ids",
  (await page.evaluate(() => {
    const links = [...document.querySelectorAll("[data-toc-link]")];
    if (links.length === 0) return false;
    return links.every((a) => {
      const id = (a.getAttribute("href") ?? "").slice(1);
      return id && !!document.getElementById(id);
    });
  })),
);
check(
  "initial scroll-spy marks first heading",
  (await page.evaluate(() => {
    const links = [...document.querySelectorAll("[data-toc-link]")];
    return links.length > 0 && links[0].getAttribute("aria-current") === "true";
  })),
);
if (tocLinks.length > 1) {
  await page.evaluate(() => {
    const a = document.querySelectorAll("[data-toc-link]")[1];
    a.scrollIntoView();
    a.click();
  });
  await page.waitForTimeout(900);
  const scrolled = await page.evaluate(() => window.scrollY > 100);
  check("TOC click scrolls to the section", scrolled);
  const currentIdx = await page.evaluate(() => {
    const links = [...document.querySelectorAll("[data-toc-link]")];
    return links.findIndex((a) => a.getAttribute("aria-current") === "true");
  });
  check("scroll-spy follows the section", currentIdx > 0, `idx ${currentIdx}`);
}
check("copy-link button present", (await page.locator("[data-copy-link]").count()) === 1);
check(
  "share links (WhatsApp/X/Telegram/Facebook)",
  (await page.evaluate(() => {
    const hrefs = [...document.querySelectorAll(".share a")].map((a) => a.getAttribute("href") ?? "");
    return (
      hrefs.some((h) => h.includes("wa.me")) &&
      hrefs.some((h) => h.includes("twitter.com")) &&
      hrefs.some((h) => h.includes("t.me")) &&
      hrefs.some((h) => h.includes("facebook.com"))
    );
  })),
);
const artHiAlt = await page.getAttribute('head link[rel="alternate"][hreflang="hi"]', "href");
check(
  // honest alternates only: the HI hub while no twin is published, or a
  // published Devanagari-slug twin — never a fabricated latin-slug twin
  "article hi alternate → /hi/blog hub fallback or published Devanagari twin",
  !!artHiAlt &&
    artHiAlt.startsWith("https://vyotish.com/hi/blog") &&
    !/^https:\/\/vyotish\.com\/hi\/blog\/[a-z0-9-]+$/.test(artHiAlt),
  `got ${artHiAlt}`,
);
check(
  "Article JSON-LD + BreadcrumbList",
  (await page.evaluate(() => {
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent ?? "").join("\n");
    return ld.includes('"Article"') && ld.includes('"BreadcrumbList"');
  })),
);
check(
  "canonical honours article URL",
  ((await page.getAttribute('link[rel="canonical"]', "href")) ?? "").endsWith(articleHref),
);

// ---- Group 4: sitemap -------------------------------------------------------
console.log("Group 4 — sitemap");
const res = await fetch(BASE + "/sitemap.xml");
const xml = await res.text();
check("sitemap fetches", res.ok);
check("sitemap pairs categories EN↔HI", xml.includes("/blog/category/vedic-astrology-basics</loc>") && xml.includes("/hi/blog/category/"));
check("sitemap has no /blog/page/ entries", !xml.includes("/blog/page/"));
check(
  "sitemap article entries carry lastmod",
  xml.includes("/blog/saturn-transit-in-pisces-karmic-shifts-across-twelve-rashis</loc><lastmod>"),
);
check(
  "sitemap has no fabricated HI article twins",
  !/\/hi\/blog\/[a-z0-9-]+<\/loc>/.test(xml),
);

// ---- Group 5: admin shells compile ------------------------------------------
console.log("Group 5 — admin shells");
for (const p of ["/admin/posts", "/admin/posts/edit", "/admin/taxonomy"]) {
  const r = await fetch(BASE + p);
  const html = await r.text();
  check(`${p} renders the shell`, r.ok && html.includes("<html"), `status ${r.status}`);
}
check(
  "editor shell carries the new fields",
  (await (await fetch(BASE + "/admin/posts/edit")).text()).includes("reading_minutes_override") &&
    (await (await fetch(BASE + "/admin/posts/edit")).text()).includes("xlate-panel"),
);
check(
  "taxonomy shell carries slug_hi + icon + active",
  (await (await fetch(BASE + "/admin/taxonomy")).text()).includes("cat-slug-hi") &&
    (await (await fetch(BASE + "/admin/taxonomy")).text()).includes("cat-icon"),
);

// ---- Group 6: mobile spot checks --------------------------------------------
console.log("Group 6 — mobile (390×844)");
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mpage = await mctx.newPage();
await mpage.goto(BASE + "/blog/", { waitUntil: "domcontentloaded" });
const overflow = await mpage.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
check("hub mobile: no horizontal overflow", overflow <= 1, `overflow ${overflow}px`);
const sideHidden = await mpage.evaluate(() => {
  const s = document.querySelector("[data-blog-sidebar]");
  return !!s && getComputedStyle(s).display === "none";
});
check("hub mobile: sidebar collapsed behind toggle", sideHidden);
await mpage.locator("[data-blog-side-toggle]").click();
const sideOpen = await mpage.evaluate(() => {
  const s = document.querySelector("[data-blog-sidebar]");
  return !!s && s.hasAttribute("data-open");
});
check("hub mobile: toggle opens the category panel", sideOpen);
await mpage.screenshot({ path: resolve(SHOTS, "mobile-hub.png") });

await mpage.goto(BASE + articleHref, { waitUntil: "domcontentloaded" });
const artOverflow = await mpage.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
check("article mobile: no horizontal overflow", artOverflow <= 1, `overflow ${artOverflow}px`);
const tocDetails = await mpage.evaluate(() => {
  const d = document.querySelector("aside details, .toc details");
  return !!d;
});
check("article mobile: TOC in a <details> disclosure", tocDetails);
await mpage.screenshot({ path: resolve(SHOTS, "mobile-article.png") });

await browser.close();
console.log(`\nblog-redesign e2e: ${pass} pass / ${fail} fail`);
if (failures.length > 0) {
  console.log("FAILURES:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
