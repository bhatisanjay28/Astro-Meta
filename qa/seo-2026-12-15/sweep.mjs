// Read-only live SEO baseline sweep (2026-12-15) of every sitemap URL.
// Extends qa/audit-2026-12-08/sweep.mjs with: OG/Twitter coverage, hreflang
// pairs, head alternates, JSON-LD summaries, main-content word counts, image
// attributes, third-party hosts, preloads, response cache headers, normalised
// internal link targets (for orphan / redirect-hop analysis). No writes to
// production — GET requests only, identified by a custom user agent.
// Usage: bun qa/seo-2026-12-15/sweep.mjs [sitemap.xml] [--limit N] [--out evidence/file.json]
// (--out keeps the baseline evidence file intact when re-running after a release.)
import { readFileSync, writeFileSync } from "node:fs";

const BASE = "https://vyotish.com";
const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--")) ?? import.meta.dir + "/evidence/sitemap.xml";
const limit = Number(args[args.indexOf("--limit") + 1] ?? 0);
const out = args.includes("--out") ? args[args.indexOf("--out") + 1] : "evidence/sweep-results.json";
const xml = readFileSync(file, "utf8");
let urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (limit) urls = urls.filter((_, i) => i % Math.ceil(urls.length / limit) === 0);
const CONC = 6;
const UA = "VyotishSEOBaseline/1.0 (read-only QA; +https://vyotish.com/)";

const isDevanagari = (ch) => ch >= "\u0900" && ch <= "\u097F";
const ratio = (s) => {
  const letters = [...(s ?? "")].filter((c) => /\p{L}/u.test(c));
  if (!letters.length) return 0;
  return letters.filter(isDevanagari).length / letters.length;
};
const strip = (s) => (s ?? "").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const dec = (s) => (s ?? "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

// meta helper that tolerates either attribute order
const meta = (html, key, val) => {
  const re = new RegExp(`<meta\\s[^>]*\\b${key}=["']${val}["'][^>]*>`, "i");
  const m = html.match(re);
  if (!m) return null;
  // quote-agnostic: the content value may contain the other quote kind
  const c = m[0].match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i);
  return c ? dec(c[1] || c[2]).trim() : null;
};
const norm = (h) => {
  try {
    const u = new URL(h, BASE + "/");
    if (u.hostname !== "vyotish.com") return { ext: u.hostname };
    let p = u.pathname;
    if (!p.endsWith("/") && !/\.[a-z0-9]+$/i.test(p)) p += "/";
    return { path: p, bare: !u.pathname.endsWith("/") && !/\.[a-z0-9]+$/i.test(u.pathname), query: u.search, hash: u.hash };
  } catch { return null; }
};

function summarizeLd(o) {
  const type = Array.isArray(o["@type"]) ? o["@type"].join("|") : o["@type"] ?? "?";
  const s = { type, id: o["@id"] ?? null };
  if (/Article|Posting/.test(type)) {
    s.headline = o.headline ?? null;
    s.datePublished = o.datePublished ?? null;
    s.dateModified = o.dateModified ?? null;
    s.authorType = o.author ? (Array.isArray(o.author) ? o.author.map((a) => a["@type"] ?? typeof a).join("+") : o.author["@type"] ?? typeof o.author) : null;
    s.authorName = o.author ? (Array.isArray(o.author) ? o.author.map((a) => a.name ?? null).join("+") : o.author.name ?? null) : null;
    s.image = o.image ? (Array.isArray(o.image) ? o.image.length : 1) : 0;
    s.wordCount = o.wordCount ?? null;
    s.publisherType = o.publisher?.["@type"] ?? null;
    s.mainEntityOfPage = o.mainEntityOfPage ? (typeof o.mainEntityOfPage === "string" ? "id" : o.mainEntityOfPage["@id"] ? "id" : "?") : null;
    s.about = Array.isArray(o.about) ? o.about.length : o.about ? 1 : 0;
    s.inLanguage = o.inLanguage ?? null;
  }
  if (type === "BreadcrumbList") s.items = o.numberOfItems ?? (o.itemListElement ?? []).length;
  if (type === "FAQPage") s.questions = (o.mainEntity ?? []).length;
  if (type === "Organization" || type === "Person") {
    s.name = o.name ?? null;
    s.sameAs = o.sameAs ? (Array.isArray(o.sameAs) ? o.sameAs.length : 1) : 0;
    s.logo = !!o.logo; s.image = o.image ? 1 : 0;
    s.jobTitle = o.jobTitle ?? null; s.url = o.url ?? null;
    s.address = o.address ? 1 : 0; s.telephone = o.telephone ?? null;
  }
  if (type === "WebSite") { s.name = o.name ?? null; s.hasSearchAction = !!o.potentialAction; s.url = o.url ?? null; s.inLanguage = o.inLanguage ?? null; }
  if (type === "Service" || type === "Product" || type === "Offer") { s.name = o.name ?? null; s.offers = o.offers ? 1 : 0; s.provider = o.provider ? 1 : 0; s.price = o.offers?.price ?? o.price ?? null; }
  if (type === "WebPage") { s.name = o.name ?? null; s.dateModified = o.dateModified ?? null; s.inLanguage = o.inLanguage ?? null; s.speakable = o.speakable ? 1 : 0; s.mainEntity = o.mainEntity ? 1 : 0; }
  return s;
}

async function fetchOne(url) {
  const rec = { url, status: null, finalUrl: null, ttfbMs: null, totalMs: null, error: null };
  try {
    const t0 = Date.now();
    const res = await fetch(url, { redirect: "follow", headers: { "user-agent": UA, "accept-encoding": "br, gzip" } });
    rec.status = res.status;
    rec.finalUrl = res.url;
    rec.ttfbMs = Date.now() - t0;
    rec.hdrs = {
      cacheControl: res.headers.get("cache-control"),
      serverTiming: res.headers.get("server-timing"),
      cfCacheStatus: res.headers.get("cf-cache-status"),
      lastModified: res.headers.get("last-modified"),
      age: res.headers.get("age"),
      contentType: res.headers.get("content-type"),
    };
    if (!res.ok) { rec.totalMs = Date.now() - t0; return rec; }
    const html = await res.text();
    rec.totalMs = Date.now() - t0;
    rec.bytes = html.length;

    rec.title = strip((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1]);
    rec.titleLen = rec.title ? [...rec.title].length : 0;
    rec.metaDesc = meta(html, "name", "description");
    rec.descLen = rec.metaDesc ? [...rec.metaDesc].length : 0;
    rec.descDevaRatio = Number(ratio(rec.metaDesc).toFixed(2));
    rec.canonical = (html.match(/<link\s[^>]*rel=["']canonical["'][^>]*>/i)?.[0].match(/href=["']([^"']+)["']/i) ?? [])[1] ?? null;
    rec.robotsMeta = meta(html, "name", "robots");
    rec.googlebot = meta(html, "name", "googlebot");
    rec.googleVerify = meta(html, "name", "google-site-verification");
    rec.bingVerify = meta(html, "name", "msvalidate.01");
    rec.lang = (html.match(/<html[^>]*\slang=["']([^"']+)["']/i) ?? [])[1] ?? null;
    rec.og = {
      type: meta(html, "property", "og:type"), url: meta(html, "property", "og:url"), title: meta(html, "property", "og:title"),
      image: meta(html, "property", "og:image"), imageWidth: meta(html, "property", "og:image:width"), imageHeight: meta(html, "property", "og:image:height"),
      imageAlt: meta(html, "property", "og:image:alt"), imageType: meta(html, "property", "og:image:type"),
      locale: meta(html, "property", "og:locale"), siteName: meta(html, "property", "og:site_name"),
    };
    rec.twitter = { card: meta(html, "name", "twitter:card"), image: meta(html, "name", "twitter:image") };
    rec.hreflang = [...html.matchAll(/<link\s[^>]*hreflang=["']([^"']+)["'][^>]*>/gi)].map((m) => ({ lang: m[1], href: (m[0].match(/href=["']([^"']+)["']/i) ?? [])[1] ?? null }));
    const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => strip(m[1]));
    rec.h1Count = h1s.length; rec.h1 = h1s[0] ?? null;
    rec.h2Count = (html.match(/<h2[\s>]/gi) ?? []).length;
    rec.h3Count = (html.match(/<h3[\s>]/gi) ?? []).length;

    const mainHtml = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) ?? [])[1] ?? (html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i) ?? [])[1] ?? html;
    const mainText = mainHtml.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<svg[\s\S]*?<\/svg>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
    rec.wordCount = mainText.split(/\s+/).filter(Boolean).length;
    rec.hasMain = /<main\b/i.test(html);

    const imgs = [...html.matchAll(/<img\b([^>]*)>/gi)].map((m) => m[1]);
    rec.imgTotal = imgs.length;
    rec.imgNoAlt = imgs.filter((a) => !/\balt=/.test(a)).length;
    rec.imgEmptyAlt = imgs.filter((a) => /alt=["']\s*["']/.test(a)).length;
    rec.imgNoDims = imgs.filter((a) => !/\bwidth=/.test(a) || !/\bheight=/.test(a)).length;
    rec.imgLazy = imgs.filter((a) => /loading=["']lazy["']/.test(a)).length;
    rec.imgEagerNoDims = imgs.filter((a) => !/loading=["']lazy["']/.test(a) && (!/\bwidth=/.test(a) || !/\bheight=/.test(a))).length;
    rec.imgHosts = {};
    for (const a of imgs) { const src = (a.match(/src=["']([^"']+)["']/i) ?? [])[1]; if (!src) continue; let h = "inline"; try { h = new URL(src, BASE).hostname; } catch {} rec.imgHosts[h] = (rec.imgHosts[h] ?? 0) + 1; }
    rec.imgFetchpriority = imgs.filter((a) => /fetchpriority=["']high["']/.test(a)).length;

    const scripts = [...html.matchAll(/<script\b([^>]*)>/gi)].map((m) => m[1]);
    const ext = scripts.map((a) => (a.match(/src=["']([^"']+)["']/i) ?? [])[1]).filter(Boolean);
    rec.scriptInline = scripts.length - ext.length;
    rec.scriptHosts = {};
    for (const s of ext) { let h = "self"; try { const u = new URL(s, BASE); if (u.hostname !== "vyotish.com") h = u.hostname; } catch {} rec.scriptHosts[h] = (rec.scriptHosts[h] ?? 0) + 1; }
    rec.scriptAsyncDefer = ext.length ? scripts.filter((a) => /src=/.test(a) && /(async|defer)=?/.test(a)).length : 0;
    rec.hasTurnstile = /challenges\.cloudflare\.com/.test(html);
    rec.hasGtm = /googletagmanager|google-analytics/.test(html);
    rec.hasCfInsights = /cloudflareinsights\.com/.test(html);
    rec.preloads = [...html.matchAll(/<link\s[^>]*rel=["']preload["'][^>]*>/gi)].map((m) => (m[0].match(/href=["']([^"']+)["']/i) ?? [])[1]);
    rec.preconnects = [...html.matchAll(/<link\s[^>]*rel=["'](?:preconnect|dns-prefetch)["'][^>]*>/gi)].map((m) => (m[0].match(/href=["']([^"']+)["']/i) ?? [])[1]);
    rec.stylesheets = (html.match(/<link\s[^>]*rel=["']stylesheet["']/gi) ?? []).length;
    rec.inlineStyleBytes = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].reduce((n, m) => n + m[1].length, 0);
    rec.viewport = /name=["']viewport["']/i.test(html);
    rec.iframes = (html.match(/<iframe\b/gi) ?? []).length;
    rec.canonicalHreflangCount = rec.hreflang.length;

    rec.jsonLd = [...html.matchAll(/application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].flatMap((m) => {
      try {
        const j = JSON.parse(m[1]);
        return (Array.isArray(j) ? j : [j]).flatMap((o) => (o["@graph"] ? o["@graph"].map(summarizeLd) : [summarizeLd(o)]));
      } catch { return [{ type: "PARSE_ERROR" }]; }
    });

    const bodyText = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
    rec.devaRatio = Number(ratio(bodyText).toFixed(3));

    const hrefs = [...html.matchAll(/<a\b[^>]*href=["']([^"'#][^"']*)["']/gi)].map((m) => dec(m[1]));
    const paths = new Set(), extHosts = new Set(), withQuery = new Set(), bare = new Set();
    for (const h of hrefs) {
      if (/^(mailto|tel|javascript|whatsapp):/i.test(h)) continue;
      const n = norm(h);
      if (!n) continue;
      if (n.ext) { extHosts.add(n.ext); continue; }
      paths.add(n.path);
      if (n.query) withQuery.add(n.path + n.query);
      if (n.bare) bare.add(n.path);
    }
    rec.linkPaths = [...paths];
    rec.linksWithQuery = [...withQuery];
    rec.linksBare = [...bare];
    rec.extHosts = [...extHosts];
  } catch (e) { rec.error = String(e).slice(0, 200); }
  return rec;
}

const results = [];
let done = 0;
const queue = [...urls];
await Promise.all(Array.from({ length: CONC }, async () => {
  while (queue.length) {
    const u = queue.shift();
    results.push(await fetchOne(u));
    done++;
    if (done % 100 === 0) console.error(`progress ${done}/${urls.length}`);
  }
}));
results.sort((a, b) => a.url.localeCompare(b.url));
writeFileSync(import.meta.dir + "/" + out, JSON.stringify(results));
console.error(`done ${results.length} URLs -> ${out}`);
