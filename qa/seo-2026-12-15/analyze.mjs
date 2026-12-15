// Analysis for the 2026-12-15 SEO baseline sweep. Reads evidence/sweep-results.json
// (written by sweep.mjs) + evidence/sitemap.xml and writes evidence/sweep-analysis.json,
// printing a compact summary. Pure local computation — no network.
// Usage: bun qa/seo-2026-12-15/analyze.mjs
import { readFileSync, writeFileSync } from "node:fs";

const dir = import.meta.dir + "/evidence";
const rows = JSON.parse(readFileSync(dir + "/sweep-results.json", "utf8"));
const xml = readFileSync(dir + "/sitemap.xml", "utf8");
const pathOf = (u) => { try { return new URL(u).pathname; } catch { return u; } };
const langOf = (u) => (pathOf(u).startsWith("/hi/") ? "hi" : "en");
const sectionOf = (u) => {
  const p = pathOf(u).replace(/^\/hi\//, "/");
  const seg = p.split("/").filter(Boolean);
  if (!seg.length) return "home";
  const s0 = seg[0];
  if (s0 === "horoscope") return seg.length >= 3 ? `horoscope/${seg[2]}` : "horoscope/hub";
  if (["panchang", "astrology", "blog"].includes(s0)) return seg.length >= 2 ? `${s0}/item` : `${s0}/hub`;
  if (["calculators", "compatibility", "consultations", "poojan"].includes(s0)) return seg.length >= 2 ? `${s0}/item` : `${s0}/hub`;
  return s0;
};
const group = (items, key) => items.reduce((m, x) => ((m[key(x)] ??= []).push(x), m), {});
const count = (items, key) => Object.fromEntries(Object.entries(group(items, key)).map(([k, v]) => [k, v.length]).sort((a, b) => b[1] - a[1]));
const pct = (arr, p) => { if (!arr.length) return null; const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))]; };
const stats = (arr) => (arr.length ? { n: arr.length, p50: pct(arr, 50), p90: pct(arr, 90), max: arr.reduce((a, b) => Math.max(a, b), 0), min: arr.reduce((a, b) => Math.min(a, b), Infinity) } : null);

// ---- sitemap side ----
const smUrls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => {
  const b = m[1];
  return {
    loc: (b.match(/<loc>(.*?)<\/loc>/) ?? [])[1],
    lastmod: (b.match(/<lastmod>(.*?)<\/lastmod>/) ?? [])[1] ?? null,
    alternates: [...b.matchAll(/<xhtml:link[^>]*hreflang=["']([^"']+)["'][^>]*href=["']([^"']+)["']|<xhtml:link[^>]*href=["']([^"']+)["'][^>]*hreflang=["']([^"']+)["']/g)].map((x) => ({ lang: x[1] ?? x[4], href: x[2] ?? x[3] })),
  };
});
const smPaths = new Set(smUrls.map((u) => pathOf(u.loc)));
const smByPath = new Map(smUrls.map((u) => [pathOf(u.loc), u]));
const enPaths = [...smPaths].filter((p) => !p.startsWith("/hi/"));
const missingHiTwin = enPaths.filter((p) => !smPaths.has("/hi" + p));
const smLastmodBySection = {};
for (const u of smUrls) { const s = sectionOf(u.loc); smLastmodBySection[s] ??= { urls: 0, withLastmod: 0 }; smLastmodBySection[s].urls++; if (u.lastmod) smLastmodBySection[s].withLastmod++; }
const smAltIssues = [];
for (const u of smUrls) {
  const langs = u.alternates.map((a) => a.lang);
  for (const need of ["en", "hi", "x-default"]) if (!langs.includes(need)) smAltIssues.push({ loc: u.loc, missing: need });
  for (const a of u.alternates) {
    if (a.href !== a.href.replace(/\/?$/, "/") && !a.href.endsWith("/")) smAltIssues.push({ loc: u.loc, noTrailingSlash: a.href });
    if (a.lang !== "x-default" && pathOf(a.href) !== pathOf(u.loc) && langOf(a.href) !== a.lang) smAltIssues.push({ loc: u.loc, langMismatch: a });
  }
}
const xd = count(smUrls.flatMap((u) => u.alternates.filter((a) => a.lang === "x-default")), (a) => a.href);

// ---- page records ----
const ok = rows.filter((r) => r.status === 200 && !r.error);
const A = { fetched: rows.length, ok: ok.length };
A.statusCodes = count(rows, (r) => r.status ?? "ERR");
A.redirected = rows.filter((r) => r.finalUrl && r.finalUrl !== r.url).map((r) => `${r.url} -> ${r.finalUrl}`);
A.errors = rows.filter((r) => r.error || r.status !== 200).map((r) => ({ url: r.url, status: r.status, error: r.error }));
A.notInSitemapAnymore = ok.filter((r) => !smPaths.has(pathOf(r.url))).map((r) => r.url);
A.byLang = count(ok, (r) => langOf(r.url));
const sections = group(ok, (r) => sectionOf(r.url));
A.sections = Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, { n: v.length, en: v.filter((r) => langOf(r.url) === "en").length, hi: v.filter((r) => langOf(r.url) === "hi").length }]));

const list = (items, f) => items.map(f);
// titles
const titles = group(ok.filter((r) => r.title), (r) => r.title.toLowerCase().replace(/\s+/g, " ").trim());
A.title = {
  missing: list(ok.filter((r) => !r.title), (r) => r.url),
  dupGroups: Object.values(titles).filter((g) => g.length > 1).map((g) => ({ title: g[0].title, n: g.length, sample: g.slice(0, 3).map((r) => r.url) })),
  dupEnGroups: Object.values(group(ok.filter((r) => r.title && langOf(r.url) === "en"), (r) => r.title.toLowerCase().replace(/\s+/g, " ").trim())).filter((g) => g.length > 1).map((g) => ({ title: g[0].title, n: g.length, sample: g.slice(0, 2).map((r) => r.url) })),
  len: stats(ok.map((r) => r.titleLen)),
  buckets: { lt15: ok.filter((r) => r.titleLen > 0 && r.titleLen < 15).length, b15_60: ok.filter((r) => r.titleLen >= 15 && r.titleLen <= 60).length, b61_70: ok.filter((r) => r.titleLen > 60 && r.titleLen <= 70).length, gt70: ok.filter((r) => r.titleLen > 70).length },
  over70: list(ok.filter((r) => r.titleLen > 70), (r) => ({ url: r.url, len: r.titleLen, title: r.title })).slice(0, 40),
  under15: list(ok.filter((r) => r.titleLen > 0 && r.titleLen < 15), (r) => ({ url: r.url, title: r.title })).slice(0, 40),
  noBrand: ok.filter((r) => r.title && !/vyotish/i.test(r.title)).length,
  bySectionMedian: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, pct(v.map((r) => r.titleLen), 50)])),
  samples: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.filter((r) => langOf(r.url) === "en").slice(0, 2).map((r) => r.title)])),
};
// descriptions
const descKey = (r) => (r.metaDesc ?? "").toLowerCase().replace(/\s+/g, " ").trim();
const descs = group(ok.filter((r) => r.metaDesc), (r) => descKey(r));
A.desc = {
  missing: list(ok.filter((r) => !r.metaDesc), (r) => r.url),
  empty: ok.filter((r) => r.metaDesc === "").length,
  dupGroups: Object.values(descs).filter((g) => g.length > 1).map((g) => ({ n: g.length, sample: g.slice(0, 3).map((r) => r.url), desc: g[0].metaDesc.slice(0, 90) })),
  dupEnGroups: Object.values(group(ok.filter((r) => r.metaDesc && langOf(r.url) === "en"), (r) => descKey(r))).filter((g) => g.length > 1).map((g) => ({ n: g.length, sample: g.slice(0, 3).map((r) => r.url), desc: g[0].metaDesc.slice(0, 90) })),
  len: stats(ok.map((r) => r.descLen)),
  buckets: { lt70: ok.filter((r) => r.descLen > 0 && r.descLen < 70).length, b70_160: ok.filter((r) => r.descLen >= 70 && r.descLen <= 160).length, b161_200: ok.filter((r) => r.descLen > 160 && r.descLen <= 200).length, gt200: ok.filter((r) => r.descLen > 200).length },
  over200: list(ok.filter((r) => r.descLen > 200), (r) => ({ url: r.url, len: r.descLen })).slice(0, 40),
  lt70: list(ok.filter((r) => r.descLen > 0 && r.descLen < 70), (r) => ({ url: r.url, len: r.descLen, desc: r.metaDesc })).slice(0, 40),
  hiPagesWithLatinDesc: list(ok.filter((r) => langOf(r.url) === "hi" && r.metaDesc && r.descDevaRatio < 0.5), (r) => ({ url: r.url, ratio: r.descDevaRatio, desc: r.metaDesc.slice(0, 80) })),
  bySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, { missing: v.filter((r) => !r.metaDesc).length, medianLen: pct(v.map((r) => r.descLen), 50), hiLatin: v.filter((r) => langOf(r.url) === "hi" && r.metaDesc && r.descDevaRatio < 0.5).length }])),
  samples: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.filter((r) => langOf(r.url) === "en").slice(0, 2).map((r) => r.metaDesc)])),
};
// canonical / robots / lang
const canonMismatch = ok.filter((r) => !r.canonical || pathOf(r.canonical) !== pathOf(r.url) || !r.canonical.startsWith("https://vyotish.com"));
A.canonical = {
  missing: list(ok.filter((r) => !r.canonical), (r) => r.url),
  mismatch: list(canonMismatch.filter((r) => r.canonical), (r) => ({ url: r.url, canonical: r.canonical })).slice(0, 60),
  withQueryOrHash: list(ok.filter((r) => r.canonical && /[?#]/.test(r.canonical)), (r) => ({ url: r.url, canonical: r.canonical })),
  nonHttps: ok.filter((r) => r.canonical && !r.canonical.startsWith("https://")).length,
};
A.robots = {
  meta: count(ok, (r) => r.robotsMeta ?? "(none)"),
  googlebot: count(ok, (r) => r.googlebot ?? "(none)"),
  noindex: list(ok.filter((r) => /noindex/i.test(r.robotsMeta ?? "")), (r) => r.url),
  googleVerify: count(ok, (r) => r.googleVerify ? "present" : "(none)"),
  googleVerifyBySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.filter((r) => r.googleVerify).length])),
  bingVerify: ok.filter((r) => r.bingVerify).length,
};
A.htmlLang = { values: count(ok, (r) => r.lang ?? "(none)"), byLangSection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, count(v, (r) => r.lang ?? "(none)")])) };
// hreflang (HTML)
const hlIssues = [];
for (const r of ok) {
  const langs = r.hreflang.map((h) => h.lang);
  for (const need of ["en", "hi", "x-default"]) if (!langs.includes(need)) hlIssues.push({ url: r.url, missing: need, has: langs });
  for (const h of r.hreflang) {
    if (!h.href?.startsWith("https://vyotish.com/")) hlIssues.push({ url: r.url, badHref: h });
    else if (!h.href.endsWith("/")) hlIssues.push({ url: r.url, noSlash: h.href });
  }
  const self = r.hreflang.find((h) => h.lang === langOf(r.url));
  if (self && self.href && pathOf(self.href) !== pathOf(r.url)) hlIssues.push({ url: r.url, selfMismatch: self.href });
  if (self && self.href && self.href !== r.canonical) hlIssues.push({ url: r.url, selfNotCanonical: { self: self.href, canonical: r.canonical } });
}
// reciprocity
const byPath = new Map(ok.map((r) => [pathOf(r.url), r]));
const nonRecip = [];
for (const r of ok) for (const h of r.hreflang) {
  if (h.lang === "x-default" || !h.href) continue;
  const t = byPath.get(pathOf(h.href));
  if (!t) { nonRecip.push({ url: r.url, targetMissingFromSitemapOrSweep: h.href }); continue; }
  if (!t.hreflang.some((x) => x.lang === langOf(r.url) && pathOf(x.href ?? "") === pathOf(r.url))) nonRecip.push({ url: r.url, lang: h.lang, notLinkedBack: h.href });
}
A.hreflang = {
  perPageCount: count(ok, (r) => r.hreflang.length),
  issues: hlIssues.slice(0, 80),
  issueCount: hlIssues.length,
  nonReciprocal: nonRecip.slice(0, 40),
  nonReciprocalCount: nonRecip.length,
  xDefaultTargets: count(ok.flatMap((r) => r.hreflang.filter((h) => h.lang === "x-default")), (h) => h.href),
  sitemapMissing: smAltIssues.slice(0, 20),
  sitemapXDefault: xd,
  htmlVsSitemapMismatch: ok.filter((r) => { const s = smByPath.get(pathOf(r.url)); return s && s.alternates.length !== r.hreflang.length; }).map((r) => r.url).slice(0, 20),
};
A.sitemap = { urls: smUrls.length, missingHiTwin, lastmodBySection: smLastmodBySection, lastmodTotal: smUrls.filter((u) => u.lastmod).length, imageTags: (xml.match(/<image:image>/g) ?? []).length, hasIndex: /<sitemapindex/.test(xml) };
// OG / twitter
const hasImg = (r) => !!r.og?.image;
A.og = {
  type: count(ok, (r) => r.og?.type ?? "(none)"),
  typeBySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, count(v, (r) => r.og?.type ?? "(none)")])),
  image: { present: ok.filter(hasImg).length, missing: ok.length - ok.filter(hasImg).length, missingBySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, { missing: v.filter((r) => !hasImg(r)).length, en: v.filter((r) => !hasImg(r) && langOf(r.url) === "en").length, hi: v.filter((r) => !hasImg(r) && langOf(r.url) === "hi").length }])) },
  imageSamples: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, [...new Set(v.map((r) => r.og?.image).filter(Boolean))].slice(0, 3)])),
  imageDistinct: new Set(ok.map((r) => r.og?.image).filter(Boolean)).size,
  imageDims: { withW: ok.filter((r) => r.og?.imageWidth).length, withH: ok.filter((r) => r.og?.imageHeight).length, withAlt: ok.filter((r) => r.og?.imageAlt).length },
  imageType: count(ok, (r) => r.og?.imageType ?? "(none)"),
  urlMissing: ok.filter((r) => !r.og?.url).length,
  urlNotCanonical: list(ok.filter((r) => r.og?.url && r.og.url !== r.canonical), (r) => ({ url: r.url, ogUrl: r.og.url })).slice(0, 20),
  titleMissing: ok.filter((r) => !r.og?.title).length,
  titleDiffersFromTitle: ok.filter((r) => r.og?.title && r.title && r.og.title.trim() !== r.title.trim()).length,
  locale: count(ok, (r) => r.og?.locale ?? "(none)"),
  siteName: count(ok, (r) => r.og?.siteName ?? "(none)"),
  twitterCard: count(ok, (r) => r.twitter?.card ?? "(none)"),
  twitterImageMissing: ok.filter((r) => !r.twitter?.image).length,
};
// headings
const h1s = group(ok.filter((r) => r.h1), (r) => r.h1.toLowerCase());
A.headings = {
  h1Zero: list(ok.filter((r) => r.h1Count === 0), (r) => r.url),
  h1Multi: list(ok.filter((r) => r.h1Count > 1), (r) => ({ url: r.url, n: r.h1Count })).slice(0, 30),
  h1DupGroups: Object.values(h1s).filter((g) => g.length > 1).map((g) => ({ h1: g[0].h1, n: g.length, sample: g.slice(0, 4).map((r) => r.url) })).slice(0, 40),
  h2Zero: list(ok.filter((r) => r.h2Count === 0), (r) => r.url),
  h2BySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, stats(v.map((r) => r.h2Count))])),
  noMain: list(ok.filter((r) => !r.hasMain), (r) => r.url),
  samples: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.filter((r) => langOf(r.url) === "en").slice(0, 3).map((r) => r.h1)])),
};
// content depth
A.words = {
  overall: stats(ok.map((r) => r.wordCount)),
  bySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, { ...stats(v.map((r) => r.wordCount)), enMedian: pct(v.filter((r) => langOf(r.url) === "en").map((r) => r.wordCount), 50), hiMedian: pct(v.filter((r) => langOf(r.url) === "hi").map((r) => r.wordCount), 50), lt300: v.filter((r) => r.wordCount < 300).length, lt150: v.filter((r) => r.wordCount < 150).length }])),
  thin300: list(ok.filter((r) => r.wordCount < 300), (r) => ({ url: r.url, words: r.wordCount })).slice(0, 60),
  thin150Count: ok.filter((r) => r.wordCount < 150).length,
};
// language purity
A.langPurity = {
  hiLowRatio: list(ok.filter((r) => langOf(r.url) === "hi" && r.devaRatio < 0.75), (r) => ({ url: r.url, ratio: r.devaRatio })).slice(0, 60),
  hiLowRatioCount: ok.filter((r) => langOf(r.url) === "hi" && r.devaRatio < 0.75).length,
  hiRatioBySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, pct(v.filter((r) => langOf(r.url) === "hi").map((r) => r.devaRatio), 10)])),
  hiLatinTitle: list(ok.filter((r) => langOf(r.url) === "hi" && r.title && r.titleDevaRatio === undefined && ratioOf(r.title) < 0.5), (r) => ({ url: r.url, title: r.title })).slice(0, 40),
  enWithDeva: list(ok.filter((r) => langOf(r.url) === "en" && r.devaRatio > 0.1), (r) => ({ url: r.url, ratio: r.devaRatio })).slice(0, 40),
};
function ratioOf(s) { const l = [...(s ?? "")].filter((c) => /\p{L}/u.test(c)); return l.length ? l.filter((c) => c >= "\u0900" && c <= "\u097F").length / l.length : 0; }
// images
const sumImg = (v, k) => v.reduce((n, r) => n + (r[k] ?? 0), 0);
A.images = {
  total: sumImg(ok, "imgTotal"), noAlt: sumImg(ok, "imgNoAlt"), emptyAlt: sumImg(ok, "imgEmptyAlt"), noDims: sumImg(ok, "imgNoDims"), eagerNoDims: sumImg(ok, "imgEagerNoDims"), lazy: sumImg(ok, "imgLazy"), fetchpriorityHigh: sumImg(ok, "imgFetchpriority"),
  hosts: Object.fromEntries(Object.entries(ok.reduce((m, r) => { for (const [h, n] of Object.entries(r.imgHosts ?? {})) m[h] = (m[h] ?? 0) + n; return m; }, {})).sort((a, b) => b[1] - a[1])),
  pagesNoImg: ok.filter((r) => r.imgTotal === 0).length,
  bySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, { imgs: sumImg(v, "imgTotal"), noAlt: sumImg(v, "imgNoAlt"), noDims: sumImg(v, "imgNoDims"), pagesNoImg: v.filter((r) => r.imgTotal === 0).length }])),
};
// scripts / resources
A.resources = {
  scriptHosts: ok.reduce((m, r) => { for (const [h, n] of Object.entries(r.scriptHosts ?? {})) m[h] = (m[h] ?? 0) + n; return m; }, {}),
  extInline: stats(ok.map((r) => r.scriptInline)),
  pagesTurnstile: ok.filter((r) => r.hasTurnstile).length, turnstileSections: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.filter((r) => r.hasTurnstile).length]).filter(([, n]) => n)),
  pagesGtmRef: ok.filter((r) => r.hasGtm).length, pagesCfInsights: ok.filter((r) => r.hasCfInsights).length,
  preloads: count(ok.flatMap((r) => r.preloads ?? []), (p) => p.replace(/^https:\/\/vyotish\.com/, "")),
  preloadCountPerPage: count(ok, (r) => (r.preloads ?? []).length),
  preconnects: count(ok.flatMap((r) => r.preconnects ?? []), (p) => p),
  stylesheets: count(ok, (r) => r.stylesheets),
  inlineStyleBytes: stats(ok.map((r) => r.inlineStyleBytes)),
  iframes: sumImg(ok, "iframes"),
  viewportMissing: ok.filter((r) => !r.viewport).length,
};
// JSON-LD
const ldAll = ok.flatMap((r) => (r.jsonLd ?? []).map((j) => ({ ...j, url: r.url })));
const noLd = ok.filter((r) => !(r.jsonLd ?? []).length);
A.jsonLd = {
  pagesNone: noLd.length, pagesNoneBySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.filter((r) => !(r.jsonLd ?? []).length).length]).filter(([, n]) => n)),
  pagesNoneSamples: noLd.slice(0, 12).map((r) => r.url),
  types: count(ldAll, (j) => j.type),
  bySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, count(v.flatMap((r) => r.jsonLd ?? []), (j) => j.type)])),
  parseErrors: ldAll.filter((j) => j.type === "PARSE_ERROR").map((j) => j.url),
  articles: (() => { const a = ldAll.filter((j) => /Article|Posting/.test(j.type)); return { n: a.length, authorTypes: count(a, (j) => j.authorType ?? "(none)"), authorNames: count(a, (j) => j.authorName ?? "(none)"), publisher: count(a, (j) => j.publisherType ?? "(none)"), withDateModified: a.filter((j) => j.dateModified).length, withDatePublished: a.filter((j) => j.datePublished).length, withImage: a.filter((j) => j.image > 0).length, withWordCount: a.filter((j) => j.wordCount).length, mainEntity: count(a, (j) => j.mainEntityOfPage ?? "(none)"), inLanguage: count(a, (j) => j.inLanguage ?? "(none)"), about: a.filter((j) => j.about > 0).length, publishedRange: [a.map((j) => j.datePublished).filter(Boolean).sort()[0], a.map((j) => j.datePublished).filter(Boolean).sort().at(-1)], sample: a.find((j) => langOf(j.url) === "en") }; })(),
  breadcrumbs: (() => { const b = ldAll.filter((j) => j.type === "BreadcrumbList"); return { n: b.length, items: count(b, (j) => j.items ?? "?"), sections: count(b, (j) => sectionOf(j.url)) }; })(),
  faq: (() => { const f = ldAll.filter((j) => j.type === "FAQPage"); return { n: f.length, questions: count(f, (j) => j.questions ?? "?"), sections: Object.fromEntries(Object.entries(group(f, (j) => sectionOf(j.url))).map(([k, v]) => [k, v.length])), urls: f.map((j) => j.url) }; })(),
  org: (() => { const o = ldAll.filter((j) => j.type === "Organization"); return { n: o.length, names: count(o, (j) => j.name ?? "(none)"), sameAs: count(o, (j) => String(j.sameAs)), logo: o.filter((j) => j.logo).length, url: count(o, (j) => j.url ?? "(none)"), sections: count(o, (j) => sectionOf(j.url)) }; })(),
  person: (() => { const p = ldAll.filter((j) => j.type === "Person"); return { n: p.length, names: count(p, (j) => j.name ?? "(none)"), jobTitle: count(p, (j) => j.jobTitle ?? "(none)"), sameAs: count(p, (j) => String(j.sameAs)), image: p.filter((j) => j.image).length, urls: p.map((j) => j.url) }; })(),
  website: (() => { const w = ldAll.filter((j) => j.type === "WebSite"); return { n: w.length, names: count(w, (j) => j.name ?? "(none)"), searchAction: w.filter((j) => j.hasSearchAction).length, inLanguage: count(w, (j) => j.inLanguage ?? "(none)"), urls: w.map((j) => j.url) }; })(),
  webPage: (() => { const w = ldAll.filter((j) => j.type === "WebPage"); return { n: w.length, dateModified: w.filter((j) => j.dateModified).length, inLanguage: count(w, (j) => j.inLanguage ?? "(none)"), sections: count(w, (j) => sectionOf(j.url)) }; })(),
  service: (() => { const s = ldAll.filter((j) => /Service|Product|Offer/.test(j.type)); return { n: s.length, list: s.map((j) => ({ url: j.url, type: j.type, name: j.name, offers: j.offers, provider: j.provider, price: j.price })) }; })(),
  other: ldAll.filter((j) => !/Article|Posting|BreadcrumbList|FAQPage|Organization|Person|WebSite|WebPage|Service|Product|Offer|PARSE_ERROR/.test(j.type)).slice(0, 10),
};
// links graph
const inbound = new Map();
const targets = new Map(); // path -> { count, sample, bare }
const ext = new Map();
const withQuery = new Map();
const bareLinks = new Map();
for (const r of ok) {
  for (const p of r.linkPaths ?? []) {
    inbound.set(p, (inbound.get(p) ?? 0) + 1);
    const t = targets.get(p) ?? { count: 0, sample: r.url };
    t.count++; targets.set(p, t);
  }
  for (const q of r.linksWithQuery ?? []) withQuery.set(q, (withQuery.get(q) ?? 0) + 1);
  for (const b of r.linksBare ?? []) { const t = bareLinks.get(b) ?? { count: 0, sample: r.url }; t.count++; bareLinks.set(b, t); }
  for (const h of r.extHosts ?? []) ext.set(h, (ext.get(h) ?? 0) + 1);
}
const offSitemap = [...targets.keys()].filter((p) => !smPaths.has(p) && !/\.[a-z0-9]+$/i.test(p) && !p.startsWith("/admin"));
A.links = {
  inbound: stats([...smPaths].map((p) => inbound.get(p) ?? 0)),
  orphans: [...smPaths].filter((p) => !inbound.has(p)),
  weak1: [...smPaths].filter((p) => inbound.get(p) === 1).length,
  inboundBySection: Object.fromEntries(Object.entries(group([...smPaths].filter((p) => p.startsWith("/hi/") === false).map((p) => ({ p, n: inbound.get(p) ?? 0 })), (x) => sectionOf("https://vyotish.com" + x.p))).map(([k, v]) => [k, { n: v.length, zero: v.filter((x) => !x.n).length, median: pct(v.map((x) => x.n), 50), min: Math.min(...v.map((x) => x.n)), max: Math.max(...v.map((x) => x.n)) }])),
  topInbound: [...inbound.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25),
  offSitemapTargets: offSitemap.map((p) => ({ path: p, ...targets.get(p) })).sort((a, b) => b.count - a.count),
  bareRedirectHops: [...bareLinks.entries()].map(([p, t]) => ({ path: p, ...t })).sort((a, b) => b.count - a.count).slice(0, 30),
  bareHopCount: bareLinks.size,
  withQuery: [...withQuery.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30),
  external: [...ext.entries()].sort((a, b) => b[1] - a[1]),
  extDistinct: ext.size,
  crossLang: (() => { let enToHi = 0, hiToEn = 0; for (const r of ok) for (const p of r.linkPaths ?? []) { if (langOf(r.url) === "en" && p.startsWith("/hi/")) enToHi++; if (langOf(r.url) === "hi" && !p.startsWith("/hi/")) hiToEn++; } return { enToHi, hiToEn }; })(),
  homeLinks: (byPath.get("/")?.linkPaths ?? []).length,
};
// headers / performance
A.headers = {
  cacheControl: count(ok, (r) => r.hdrs?.cacheControl ?? "(none)"),
  cacheBySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, count(v, (r) => (r.hdrs?.cacheControl ?? "(none)").replace("public, max-age=0, ", "") + " | " + (r.hdrs?.serverTiming ? r.hdrs.serverTiming.replace("vyotish-edge;desc=", "") : "cf:" + r.hdrs?.cfCacheStatus))])),
  serverTiming: count(ok, (r) => r.hdrs?.serverTiming ?? "(none)"),
  cfCacheStatus: count(ok, (r) => r.hdrs?.cfCacheStatus ?? "(none)"),
  lastModifiedHeader: ok.filter((r) => r.hdrs?.lastModified).length,
  contentType: count(ok, (r) => r.hdrs?.contentType ?? "(none)"),
};
A.perf = {
  ttfb: stats(ok.map((r) => r.ttfbMs)), bytes: stats(ok.map((r) => r.bytes)),
  bySection: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, { ttfb: stats(v.map((r) => r.ttfbMs)), bytes: stats(v.map((r) => r.bytes)) }])),
  largest: [...ok].sort((a, b) => b.bytes - a.bytes).slice(0, 12).map((r) => ({ url: r.url, bytes: r.bytes })),
};

writeFileSync(dir + "/sweep-analysis.json", JSON.stringify(A, null, 1));
// ---- human summary ----
const P = console.log;
P(`fetched ${A.fetched} ok ${A.ok} status ${JSON.stringify(A.statusCodes)} redirected ${A.redirected.length} langs ${JSON.stringify(A.byLang)}`);
P(`sitemap: ${JSON.stringify(A.sitemap)}`);
P(`redirects: ${JSON.stringify(A.redirected.slice(0, 10))}`);
P(`title: ${JSON.stringify({ len: A.title.len, buckets: A.title.buckets, missing: A.title.missing.length, dupGroups: A.title.dupGroups.length, dupEn: A.title.dupEnGroups.length, noBrand: A.title.noBrand })}`);
P(`title dupEn: ${JSON.stringify(A.title.dupEnGroups.slice(0, 8))}`);
P(`title over70: ${JSON.stringify(A.title.over70.slice(0, 12))}`);
P(`title under15: ${JSON.stringify(A.title.under15.slice(0, 8))}`);
P(`title median by section: ${JSON.stringify(A.title.bySectionMedian)}`);
P(`desc: ${JSON.stringify({ len: A.desc.len, buckets: A.desc.buckets, missing: A.desc.missing.length, dupGroups: A.desc.dupGroups.length, dupEn: A.desc.dupEnGroups.length })}`);
P(`desc dupEn: ${JSON.stringify(A.desc.dupEnGroups.slice(0, 8))}`);
P(`desc by section: ${JSON.stringify(A.desc.bySection)}`);
P(`desc hi-latin (${A.desc.hiPagesWithLatinDesc.length}): ${JSON.stringify(A.desc.hiPagesWithLatinDesc.slice(0, 30))}`);
P(`desc over200: ${JSON.stringify(A.desc.over200.slice(0, 10))}`);
P(`desc lt70: ${JSON.stringify(A.desc.lt70.slice(0, 20))}`);
P(`canonical: missing ${A.canonical.missing.length} mismatch ${A.canonical.mismatch.length} ${JSON.stringify(A.canonical.mismatch.slice(0, 6))}`);
P(`robots: ${JSON.stringify(A.robots)}`);
P(`html lang: ${JSON.stringify(A.htmlLang)}`);
P(`hreflang: perPage ${JSON.stringify(A.hreflang.perPageCount)} issues ${A.hreflang.issueCount} ${JSON.stringify(A.hreflang.issues.slice(0, 8))} nonRecip ${A.hreflang.nonReciprocalCount} xDefault ${JSON.stringify(A.hreflang.xDefaultTargets)} smMissing ${JSON.stringify(A.hreflang.sitemapMissing)} htmlVsSm ${JSON.stringify(A.hreflang.htmlVsSitemapMismatch)}`);
P(`og: ${JSON.stringify({ ...A.og, imageSamples: undefined })}`);
P(`og image samples: ${JSON.stringify(A.og.imageSamples)}`);
P(`headings: h1Zero ${A.headings.h1Zero.length} h1Multi ${A.headings.h1Multi.length} h2Zero ${A.headings.h2Zero.length} noMain ${A.headings.noMain.length}`);
P(`h1 dup: ${JSON.stringify(A.headings.h1DupGroups.slice(0, 10))}`);
P(`h2 by section: ${JSON.stringify(A.headings.h2BySection)}`);
P(`h1 samples: ${JSON.stringify(A.headings.samples)}`);
P(`words: ${JSON.stringify(A.words.bySection)} thin<300 ${A.words.thin300.length} shown / thin<150 ${A.words.thin150Count}`);
P(`lang purity: hiLow ${A.langPurity.hiLowRatioCount} hiRatioP10 ${JSON.stringify(A.langPurity.hiRatioBySection)} hiLatinTitle ${A.langPurity.hiLatinTitle.length} enWithDeva ${A.langPurity.enWithDeva.length}`);
P(`hiLow sample: ${JSON.stringify(A.langPurity.hiLowRatio.slice(0, 20))}`);
P(`hiLatinTitle: ${JSON.stringify(A.langPurity.hiLatinTitle.slice(0, 20))}`);
P(`images: ${JSON.stringify({ ...A.images, bySection: undefined })}`);
P(`images by section: ${JSON.stringify(A.images.bySection)}`);
P(`resources: ${JSON.stringify(A.resources)}`);
P(`jsonLd: types ${JSON.stringify(A.jsonLd.types)} none ${A.jsonLd.pagesNone} ${JSON.stringify(A.jsonLd.pagesNoneBySection)} parseErr ${A.jsonLd.parseErrors.length}`);
P(`jsonLd by section: ${JSON.stringify(A.jsonLd.bySection)}`);
P(`jsonLd articles: ${JSON.stringify(A.jsonLd.articles)}`);
P(`jsonLd rest: ${JSON.stringify({ bc: A.jsonLd.breadcrumbs, faq: { ...A.jsonLd.faq, urls: A.jsonLd.faq.urls.slice(0, 12) }, org: A.jsonLd.org, person: { ...A.jsonLd.person, urls: A.jsonLd.person.urls.slice(0, 6) }, website: { ...A.jsonLd.website, urls: A.jsonLd.website.urls.slice(0, 6) }, webPage: A.jsonLd.webPage, service: A.jsonLd.service, other: A.jsonLd.other })}`);
P(`links: ${JSON.stringify({ ...A.links, topInbound: A.links.topInbound.slice(0, 12), offSitemapTargets: A.links.offSitemapTargets.slice(0, 40), orphans: A.links.orphans.slice(0, 60), external: A.links.external.slice(0, 25), bareRedirectHops: A.links.bareRedirectHops.slice(0, 12), withQuery: A.links.withQuery.slice(0, 12) })}`);
P(`orphans total: ${A.links.orphans.length}`);
P(`headers: ${JSON.stringify(A.headers)}`);
P(`perf: ${JSON.stringify(A.perf)}`);
