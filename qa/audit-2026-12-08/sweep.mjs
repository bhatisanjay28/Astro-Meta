// Read-only live sweep of every sitemap URL for audit 2026-12-08.
// Collects: status/redirects/TTFB, title/meta/canonical/hreflang/og/h1/robots,
// lang attr, Devanagari ratio (HI purity), images missing alt, JSON-LD types,
// internal links (for sitewide link check). No writes to production.
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = "https://vyotish.com";
const xml = readFileSync(process.argv[2] ?? join(tmpdir(), "vyotish-sitemap.xml"), "utf8");
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const CONC = 8;

const isDevanagari = (ch) => ch >= "\u0900" && ch <= "\u097F";
const ratio = (s) => {
  const letters = [...s].filter((c) => /\p{L}/u.test(c));
  if (!letters.length) return 0;
  return letters.filter(isDevanagari).length / letters.length;
};
const abs = (h) => { try { return new URL(h, BASE).href; } catch { return null; } };

async function fetchOne(url) {
  const rec = { url, status: null, finalUrl: null, ttfbMs: null, totalMs: null, error: null };
  try {
    const t0 = Date.now();
    const res = await fetch(url, { redirect: "follow", headers: { "user-agent": "VyotishAudit/1.0 (read-only QA)" } });
    rec.status = res.status;
    rec.finalUrl = res.url;
    rec.ttfbMs = Date.now() - t0;
    if (!res.ok) { rec.totalMs = Date.now() - t0; return rec; }
    const html = await res.text();
    rec.totalMs = Date.now() - t0;
    rec.bytes = html.length;
    const pick = (re) => { const m = html.match(re); return m ? m[1].trim() : null; };
    rec.title = pick(/<title[^>]*>([\s\S]*?)<\/title>/i);
    rec.metaDesc = pick(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']/i);
    rec.canonical = pick(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
    rec.robotsMeta = pick(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);
    rec.ogTitle = pick(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i);
    rec.ogImage = pick(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i);
    rec.lang = pick(/<html[^>]*\slang=["']([^"']+)["']/i);
    rec.hreflang = [...html.matchAll(/hreflang=["']([^"']+)["']/g)].map((m) => m[1]);
    const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim());
    rec.h1Count = h1s.length; rec.h1 = h1s[0] ?? null;
    rec.h2Count = (html.match(/<h2[\s>]/gi) ?? []).length;
    rec.imgTotal = (html.match(/<img[\s>]/gi) ?? []).length;
    rec.imgNoAlt = ([...html.matchAll(/<img\b([^>]*)>/gi)].filter((m) => !/\balt=/.test(m[1]))).length;
    rec.jsonLdTypes = [...html.matchAll(/application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)]
      .flatMap((m) => { try { const j = JSON.parse(m[1]); const arr = Array.isArray(j) ? j : [j]; return arr.map((o) => o["@type"] ?? (o["@graph"] ? o["@graph"].map((g) => g["@type"]).join("+") : "?")); } catch { return ["PARSE_ERROR"]; } });
    const bodyText = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
    rec.devaRatio = Number(ratio(bodyText).toFixed(3));
    rec.links = [...html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["']/gi)].map((m) => abs(m[1])).filter((h) => h && (h.startsWith(BASE) || h.startsWith("/")));
    rec.links = [...new Set(rec.links)];
    rec.internalLinkCount = rec.links.length;
  } catch (e) { rec.error = String(e).slice(0, 200); }
  return rec;
}

const results = [];
let done = 0;
const queue = [...urls];
await Promise.all(Array.from({ length: CONC }, async () => {
  while (queue.length) {
    const u = queue.shift();
    const r = await fetchOne(u);
    results.push(r);
    done++;
    if (done % 100 === 0) console.error(`progress ${done}/${urls.length}`);
  }
}));
results.sort((a, b) => a.url.localeCompare(b.url));
writeFileSync(import.meta.dir + "/evidence/sweep-results.json", JSON.stringify(results, null, 1));
console.error(`done ${results.length} URLs`);
