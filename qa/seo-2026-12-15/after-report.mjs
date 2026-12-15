// Before/after comparison for the Epic 15 release (2026-12-15).
// Reads the baseline sweep (evidence/sweep-results.json) and the after-release
// sweep (evidence/sweep-after.json) and prints a markdown table.
// Usage: bun qa/seo-2026-12-15/after-report.mjs
import { readFileSync } from "node:fs";

const load = (file) => {
  try {
    return JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
  } catch {
    return [];
  }
};
const before = load("./evidence/sweep-results.json");
const after = load("./evidence/sweep-after.json");

const count = (rows, fn) => rows.filter(fn).length;
const byTemplate = (rows, re) => rows.filter((r) => re.test(new URL(r.url).pathname));
// The sweep stores lengths in code points and leaves numeric entities
// ("&#38;" for &) undecoded — titles and descriptions are measured in graphemes.
const decodeNumeric = (s) =>
  (s ?? "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(Number.parseInt(h, 16)));
const graphemes = (s) => [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s ?? "")].length;
const descLen = (r) => graphemes(decodeNumeric(r.metaDesc));
const titleLen = (r) => graphemes(decodeNumeric(r.title));
const range = (rows) =>
  rows.length
    ? `${Math.min(...rows.map((r) => r.wordCount))}–${Math.max(...rows.map((r) => r.wordCount))}`
    : "n/a";
const brandEnd = (t) =>
  /(Vyotish|व्योतिष)(\s+(Blog|Learn|Poojan|Consultations|ब्लॉग|परामर्श|पूजन|सीखें))?$/iu.test(t ?? "");
const dupTitles = (rows) => {
  const seen = new Map();
  for (const r of rows) {
    const k = (r.title ?? "").toLowerCase();
    seen.set(k, (seen.get(k) ?? 0) + 1);
  }
  return [...seen.values()].filter((n) => n > 1).length;
};
const bareTotal = (rows) => rows.reduce((n, r) => n + (r.linksBare?.length ?? 0), 0);
const ldNodes = (rows, type) =>
  rows.flatMap((r) => r.jsonLd ?? []).filter((n) => type.test(n.type ?? ""));
const hasHreflangPair = (r) =>
  ["en", "hi"].every((l) => (r.hreflang ?? []).some((h) => h.lang === l));

const metrics = [
  ["URLs returning 200", (rows) => count(rows, (r) => r.status === 200)],
  ["Final URL equals the requested URL (no redirect hop)", (rows) => count(rows, (r) => r.finalUrl === r.url)],
  ["Titles under 25 graphemes", (rows) => count(rows, (r) => Boolean(r.title) && titleLen(r) < 25)],
  ["Titles with an ellipsis", (rows) => count(rows, (r) => /…|\.\.\./.test(r.title ?? ""))],
  ["Titles not ending with the brand", (rows) => count(rows, (r) => Boolean(r.title) && !brandEnd(r.title))],
  ["Duplicate titles (extra copies)", dupTitles],
  ["Descriptions outside 70–160 graphemes", (rows) => count(rows, (r) => descLen(r) < 70 || descLen(r) > 160)],
  ["Canonical not self-referencing", (rows) => count(rows, (r) => r.canonical !== r.finalUrl && r.canonical !== r.url)],
  ["Pages with og:image", (rows) => count(rows, (r) => Boolean(r.og?.image))],
  ["Pages with twitter:image", (rows) => count(rows, (r) => Boolean(r.twitter?.image))],
  ["Pages with og:locale", (rows) => count(rows, (r) => Boolean(r.og?.locale))],
  ["Pages with a reciprocal en/hi hreflang pair", (rows) => count(rows, hasHreflangPair)],
  ["noindex pages", (rows) => count(rows, (r) => /noindex/.test(r.robotsMeta ?? ""))],
  ["Bare internal links (total)", bareTotal],
  ["Pages with any bare internal link", (rows) => count(rows, (r) => (r.linksBare?.length ?? 0) > 0)],
  ["Pages with a BreadcrumbList", (rows) => count(rows, (r) => ldNodes([r], /BreadcrumbList/).length > 0)],
  ["Article nodes without an @id", (rows) => ldNodes(rows, /Article/).filter((n) => !n.id).length],
  ["JSON-LD parse errors", (rows) => ldNodes(rows, /PARSE_ERROR/).length],
];

console.log(`Baseline ${before.length} URLs, after release ${after.length} URLs.\n`);
console.log("| Metric | Before | After |");
console.log("|---|---|---|");
for (const [label, fn] of metrics) console.log(`| ${label} | ${fn(before)} | ${fn(after)} |`);

const templates = [
  ["Calculator pages (EN)", /^\/calculators\/[^/]+\/$/],
  ["Calculator pages (HI)", /^\/hi\/calculators\/[^/]+\/$/],
  ["Panchang city pages (EN)", /^\/panchang\/[^/]+\/$/],
  ["Panchang city pages (HI)", /^\/hi\/panchang\/[^/]+\/$/],
  ["Horoscope hub (EN)", /^\/horoscope\/$/],
  ["Muhurat hub (EN)", /^\/muhurat\/$/],
];
console.log("\nWord counts of <main> (min–max):");
for (const [label, re] of templates) {
  console.log(`- ${label}: ${range(byTemplate(before, re))} → ${range(byTemplate(after, re))}`);
}
const cache = (rows) => {
  const out = {};
  for (const r of rows) {
    const k = (r.hdrs?.cacheControl ?? "none").replace(/\s+/g, " ");
    out[k] = (out[k] ?? 0) + 1;
  }
  return Object.entries(out)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k, n]) => `${n}× ${k}`)
    .join(" | ");
};
console.log(`\nHTML cache headers before: ${cache(before)}`);
console.log(`HTML cache headers after: ${cache(after)}`);
const bad = after.filter((r) => r.status !== 200);
if (bad.length) console.log(`\nNot 200 after release:\n${bad.map((r) => `- ${r.url} — ${r.status ?? r.error}`).join("\n")}`);
