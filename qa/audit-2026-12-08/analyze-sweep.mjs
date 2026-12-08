import { readFileSync, writeFileSync } from "node:fs";
const R = JSON.parse(readFileSync(import.meta.dir + "/evidence/sweep-results.json", "utf8"));
const out = {};
const by = (pred) => R.filter(pred);

out.non200 = by(r => r.status !== 200).map(r => ({ url: r.url, status: r.status, finalUrl: r.finalUrl, error: r.error }));
out.redirects = by(r => r.finalUrl && !r.finalUrl.split("?")[0].replace(/\/?$/, "/").includes(r.url.replace(/^https:\/\/vyotish\.com/, "").replace(/\/?$/, "/"))).length;

// Canonical checks
out.canonicalMissing = by(r => r.status === 200 && !r.canonical).map(r => r.url);
out.canonicalMismatch = by(r => r.status === 200 && r.canonical && r.canonical.replace(/\/$/, "") !== r.url.replace(/\/$/, "")).map(r => ({ url: r.url, canonical: r.canonical }));

// hreflang reciprocity: EN page should reference HI twin and vice versa
const twin = (u) => u.includes("/hi/") ? u.replace("/hi/", "/") : u.replace("https://vyotish.com/", "https://vyotish.com/hi/");
out.hreflangIssues = by(r => r.status === 200).filter(r => {
  const t = twin(r.url);
  const partners = r.hreflang ?? [];
  const hasSelf = partners.length >= 2;
  return !hasSelf;
}).map(r => ({ url: r.url, hreflang: [...new Set(r.hreflang ?? [])] }));

// Titles / descriptions
const titleMap = new Map(), descMap = new Map();
for (const r of by(x => x.status === 200)) {
  if (r.title) titleMap.set(r.title, (titleMap.get(r.title) ?? []).concat(r.url));
  if (r.metaDesc) descMap.set(r.metaDesc, (descMap.get(r.metaDesc) ?? []).concat(r.url));
}
out.dupTitles = [...titleMap].filter(([, v]) => v.length > 1).map(([t, v]) => ({ title: t, count: v.length, urls: v.slice(0, 6) }));
out.dupDescs = [...descMap].filter(([, v]) => v.length > 1).map(([t, v]) => ({ count: v.length, sample: v.slice(0, 4) }));
out.missingTitle = by(r => r.status === 200 && (!r.title || r.title.length < 3)).map(r => r.url);
out.missingDesc = by(r => r.status === 200 && !r.metaDesc).map(r => r.url);
out.titleLens = { short: by(r => r.status===200 && r.title && r.title.length < 20).length, long: by(r => r.status===200 && r.title && r.title.length > 65).length };
out.descLens = { missing: out.missingDesc.length, short: by(r => r.status===200 && r.metaDesc && r.metaDesc.length < 50).length, long: by(r => r.status===200 && r.metaDesc && r.metaDesc.length > 165).length };

// H1
out.h1Issues = { zero: by(r => r.status === 200 && r.h1Count === 0).length, multi: by(r => r.status === 200 && r.h1Count > 1).map(r => ({ url: r.url, n: r.h1Count })) };

// Hindi purity: /hi pages should be predominantly Devanagari
out.hiPurity = by(r => r.status === 200 && r.url.includes("/hi/"))
  .filter(r => r.devaRatio < 0.75)
  .map(r => ({ url: r.url, ratio: r.devaRatio, h1: r.h1 }))
  .sort((a, b) => a.ratio - b.ratio);
const hiAll = by(r => r.status === 200 && r.url.includes("/hi/"));
out.hiPuritySummary = { total: hiAll.length, below75: out.hiPurity.length, below50: out.hiPurity.filter(x => x.ratio < 0.5).length };

// Images
out.imgNoAltPages = by(r => r.status === 200 && r.imgNoAlt > 0).map(r => ({ url: r.url, missing: r.imgNoAlt, total: r.imgTotal })).sort((a,b) => b.missing - a.missing);

// JSON-LD
const ldCount = new Map();
for (const r of by(x => x.status === 200)) for (const t of r.jsonLdTypes ?? []) ldCount.set(t, (ldCount.get(t) ?? 0) + 1);
out.jsonLd = { parseErrors: R.filter(r => (r.jsonLdTypes ?? []).includes("PARSE_ERROR")).map(r => r.url), types: [...ldCount].sort((a, b) => b[1] - a[1]) };
out.noJsonLd = by(r => r.status === 200 && (r.jsonLdTypes ?? []).length === 0).map(r => r.url);

// Performance snapshot
const ok = by(r => r.status === 200 && r.ttfbMs != null);
const pct = (arr, p) => arr.sort((a, b) => a - b)[Math.floor(arr.length * p)];
out.perf = { n: ok.length, ttfbP50: pct(ok.map(r => r.ttfbMs), .5), ttfbP90: pct(ok.map(r => r.ttfbMs), .9), ttfbMax: Math.max(...ok.map(r => r.ttfbMs)), bytesP50: pct(ok.map(r => r.bytes), .5), bytesP90: pct(ok.map(r => r.bytes), .9), bytesMax: Math.max(...ok.map(r => r.bytes)) };
out.bigPages = ok.sort((a, b) => b.bytes - a.bytes).slice(0, 8).map(r => ({ url: r.url, kb: Math.round(r.bytes / 1024) }));

// Language set parity: URLs in EN without HI twin in sitemap & vice versa
const enSet = new Set(R.map(r => r.url.replace("/hi/", "/")));
const hiSet = new Set(R.map(r => r.url.includes("/hi/") ? r.url : r.url.replace("https://vyotish.com/", "https://vyotish.com/hi/")));
out.missingHiTwin = R.map(r => r.url).filter(u => !u.includes("/hi/")).filter(u => hiSet.has(twin(u)) === false && u !== "https://vyotish.com/" && !u.includes("/hi"));
out.missingEnTwin = R.map(r => r.url).filter(u => u.includes("/hi/")).filter(u => enSet.has(twin(u)) === false);

// robots meta noindex
out.noindex = by(r => r.robotsMeta && /noindex/i.test(r.robotsMeta)).map(r => ({ url: r.url, robots: r.robotsMeta }));

// ogImage coverage
out.missingOgImage = by(r => r.status === 200 && !r.ogImage).length;
out.ogImageSample = by(r => r.status === 200 && r.ogImage).slice(0, 3).map(r => r.ogImage);

writeFileSync(import.meta.dir + "/evidence/sweep-analysis.json", JSON.stringify(out, null, 1));
// Console summary
const log = (k, v) => console.log(k, JSON.stringify(v).slice(0, 3000));
for (const k of Object.keys(out)) log(k, out[k]);
