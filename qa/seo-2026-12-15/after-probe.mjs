// Read-only live verification of the Epic 15 release (2026-12-15).
// Covers what the dist gate cannot see: worker-rendered pages (home, horoscope
// period pages), cache headers, robots.txt, feeds, index control.
// GET requests only.  Usage: bun qa/seo-2026-12-15/after-probe.mjs
const BASE = "https://vyotish.com";
const UA = "VyotishSEOVerify/1.0 (read-only QA; +https://vyotish.com)";
let pass = 0;
let fail = 0;
const t = (name, ok, detail = "") => {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  — ${detail}` : ""}`);
};
const get = async (path) => {
  const res = await fetch(BASE + path, { redirect: "follow", headers: { "user-agent": UA } });
  return { status: res.status, url: res.url, headers: res.headers, text: await res.text() };
};
const meta = (html, key, val) => {
  const tag = html.match(new RegExp(`<meta\\s[^>]*\\b${key}="${val}"[^>]*>`, "i"))?.[0];
  if (!tag) return null;
  const c = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i);
  return c ? (c[1] ?? c[2] ?? "").trim() : null;
};
const hasLink = (html, rel, href) =>
  [...html.matchAll(new RegExp(`<link\\s[^>]*\\brel="${rel}"[^>]*>`, "gi"))].some((m) =>
    (m[0].match(/\bhref=(?:"([^"]*)"|'([^']*)')/i) ?? [])[1] === href,
  );

// ---- 1. Home (worker-rendered) — share tags, icons, robots, JSON-LD --------
for (const [path, lang, card] of [
  ["/", "en_IN", "/images/og/default-en.png"],
  ["/hi/", "hi_IN", "/images/og/default-hi.png"],
]) {
  const r = await get(path);
  const h = r.text;
  t(`${path} 200`, r.status === 200, String(r.status));
  t(`${path} og:image = brand card`, meta(h, "property", "og:image") === BASE + card, meta(h, "property", "og:image") ?? "missing");
  t(`${path} og:image width/height 1200x630`, meta(h, "property", "og:image:width") === "1200" && meta(h, "property", "og:image:height") === "630");
  t(`${path} og:image:alt + type`, Boolean(meta(h, "property", "og:image:alt")) && meta(h, "property", "og:image:type") === "image/png");
  t(`${path} twitter:card large + twitter:image`, meta(h, "name", "twitter:card") === "summary_large_image" && meta(h, "name", "twitter:image") === BASE + card);
  t(`${path} og:locale ${lang} + alternate`, meta(h, "property", "og:locale") === lang && Boolean(meta(h, "property", "og:locale:alternate")));
  t(`${path} four icon links + manifest`, hasLink(h, "icon", "/favicon.ico") && hasLink(h, "icon", "/favicon.svg") && hasLink(h, "apple-touch-icon", "/apple-touch-icon.png") && hasLink(h, "manifest", "/manifest.webmanifest"));
  t(`${path} robots max-image-preview:large`, meta(h, "name", "robots") === "max-image-preview:large", meta(h, "name", "robots") ?? "missing");
  t(`${path} canonical + self hreflang`, hasLink(h, "canonical", BASE + path) && [...h.matchAll(/hreflang="([^"]+)"/g)].some((m) => m[1] === (lang === "en_IN" ? "en" : "hi")));
  t(`${path} footer sitemap link`, h.includes(`href="${path === "/" ? "/sitemap/" : "/hi/sitemap/"}"`));
  t(`${path} feed autodiscovery`, h.includes(`href="${path === "/" ? "/blog/rss.xml" : "/hi/blog/rss.xml"}"`));
  const ld = [...h.matchAll(/application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].flatMap((m) => {
    try { return JSON.parse(m[1].replace(/\\u003c/g, "<")); } catch { return []; }
  });
  const org = ld.find((n) => n["@type"] === "Organization");
  const site = ld.find((n) => n["@type"] === "WebSite");
  t(`${path} JSON-LD parses (${ld.length} nodes)`, ld.length >= 2);
  t(`${path} Organization @id + logo + contactPoint + alternateName`, org?.["@id"] === `${BASE}/#organization` && org?.logo?.url === `${BASE}/icons/icon-512.png` && org?.contactPoint?.availableLanguage?.length === 2 && !("email" in (org?.contactPoint ?? { email: 1 })) && org?.alternateName === "व्योतिष");
  t(`${path} WebSite @id + inLanguage + publisher ref`, site?.["@id"] === `${BASE}/#website` && site?.inLanguage === (lang === "en_IN" ? "en" : "hi") && site?.publisher?.["@id"] === `${BASE}/#organization`);
  t(`${path} no "verified scholars" copy`, !/Verified Jyotish|प्रमाणित ज्योतिष विद्वान/.test(h));
  t(`${path} no lab-certified gemstone claim`, !/lab-certified|प्रयोगशाला-प्रमाणित/.test(h));
  t(`${path} home cache s-maxage=60`, /s-maxage=60/.test(r.headers.get("cache-control") ?? ""), r.headers.get("cache-control") ?? "");
}

// ---- 2. Horoscope period page (worker-rendered) ----------------------------
for (const path of ["/horoscope/aries/daily/", "/hi/horoscope/aries/weekly/"]) {
  const r = await get(path);
  const h = r.text;
  t(`${path} 200`, r.status === 200, String(r.status));
  t(`${path} og:image + twitter:image`, Boolean(meta(h, "property", "og:image")) && Boolean(meta(h, "name", "twitter:image")));
  t(`${path} canonical`, hasLink(h, "canonical", BASE + path));
  t(`${path} WebPage @id`, h.includes(`#webpage"`));
  t(`${path} sidebar hrefs slashed`, !/href="\/(?:hi\/)?horoscope\/[a-z-]+\/(?:daily|weekly|monthly|yearly|yesterday|tomorrow)"/.test(h));
}

// ---- 3. Cache headers (S41) -----------------------------------------------
const header = async (path, needle) => {
  const r = await get(path);
  const cc = r.headers.get("cache-control") ?? "";
  t(`${path} 200 + ${needle}`, r.status === 200 && cc.includes(needle), cc || "no cache-control");
};
await header("/icons/icon-192.png", "max-age=604800");
await header("/images/og/default-en.png", "max-age=604800");
await header("/favicon.ico", "max-age=604800");
await header("/favicon.svg", "max-age=604800");
await header("/apple-touch-icon.png", "max-age=604800");
await header("/manifest.webmanifest", "max-age=86400");
await header("/turnstile.js", "max-age=86400");
await header("/fonts/cinzel-600-latin.woff2", "immutable");
const man = await get("/manifest.webmanifest");
let manifest = null;
try { manifest = JSON.parse(man.text); } catch { /* reported below */ }
t("manifest parses with id/start_url/icons", manifest?.id === "/" && manifest?.start_url === "/" && manifest?.icons?.length === 3 && (man.headers.get("content-type") ?? "").includes("json"), man.headers.get("content-type") ?? "");

// ---- 4. Index control (S34) -----------------------------------------------
for (const path of ["/coming-soon/", "/gemstones/", "/hi/gemstones/"]) {
  const r = await get(path);
  t(`${path} noindex, follow`, r.status === 200 && meta(r.text, "name", "robots") === "noindex, follow", meta(r.text, "name", "robots") ?? "missing");
  t(`${path} no JSON-LD`, !/application\/ld\+json/.test(r.text));
}
const robots = await get("/robots.txt");
t("robots.txt allows * and disallows /admin", robots.status === 200 && /User-agent: \*\s+Allow: \/\s+Disallow: \/admin\//.test(robots.text));
t("robots.txt lists 14 AI crawler groups", ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "meta-externalagent", "CCBot", "Bytespider", "Amazonbot"].every((token) => robots.text.includes(`User-agent: ${token}`)));
t("robots.txt states sitemap", robots.text.includes("Sitemap: https://vyotish.com/sitemap.xml"));

// ---- 5. Feeds, sitemap, HTML sitemap (S38/S39) ------------------------------
for (const [path, lang] of [["/blog/rss.xml", "en-in"], ["/hi/blog/rss.xml", "hi-in"]]) {
  const r = await get(path);
  t(`${path} 200 xml`, r.status === 200 && (r.headers.get("content-type") ?? "").includes("xml"), r.headers.get("content-type") ?? "");
  t(`${path} self link + language + lastBuildDate`, r.text.includes('rel="self"') && r.text.includes(`<language>${lang}</language>`) && r.text.includes("<lastBuildDate>"));
  const links = [...r.text.matchAll(/<link>([^<]+)<\/link>/g)].map((m) => m[1]);
  t(`${path} ${links.length} item links absolute + slashed`, links.length > 0 && links.every((l) => l.startsWith(BASE) && l.endsWith("/")));
}
const sm = await get("/sitemap.xml");
const locs = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
t(`sitemap.xml ${locs.length} URLs`, locs.length > 700, String(locs.length));
t("sitemap has no noindex URL", !locs.some((l) => /coming-soon|gemstones|\/blog\/tag\//.test(l)));
t("sitemap lists /sitemap/ and /hi/sitemap/", locs.includes(`${BASE}/sitemap/`) && locs.includes(`${BASE}/hi/sitemap/`));
t("sitemap lastmod is W3C date", [...sm.text.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].every((m) => /^\d{4}-\d{2}-\d{2}$/.test(m[1])) && /<lastmod>/.test(sm.text));
for (const path of ["/sitemap/", "/hi/sitemap/"]) {
  const r = await get(path);
  const count = (r.text.match(/<main[\s\S]*?<\/main>/i)?.[0].match(/<a\s[^>]*href="/g) ?? []).length;
  t(`${path} 200 indexable with ${count} links`, r.status === 200 && meta(r.text, "name", "robots") !== "noindex, follow" && count > 350);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
