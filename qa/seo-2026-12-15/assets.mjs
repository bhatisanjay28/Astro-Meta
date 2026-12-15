// Read-only asset probe (2026-12-15): for representative templates, records
// compressed HTML weight and the cache headers of every same-origin asset the
// page references (scripts, stylesheets, preloads, icons, fonts), plus the
// third-party hosts referenced. GET only.
// Usage: bun qa/seo-2026-12-15/assets.mjs
import { writeFileSync } from "node:fs";

const BASE = "https://vyotish.com";
const UA = "VyotishSEOBaseline/1.0 (read-only QA; +https://vyotish.com/)";
const pages = [
  "/", "/hi/", "/blog/", "/horoscope/aries/daily/", "/hi/horoscope/aries/daily/", "/panchang/varanasi/",
  "/calculators/moon-phase/", "/kundli/", "/consultations/ananya-dave/", "/poojan/maha-rudrabhishek/",
  "/astrology/", "/compatibility/aries/taurus/", "/about/", "/contact/", "/privacy/", "/coming-soon/",
];

const get = async (url) => {
  const t0 = Date.now();
  const res = await fetch(url, { headers: { "user-agent": UA, "accept-encoding": "br, gzip" }, redirect: "follow" });
  const buf = await res.arrayBuffer();
  const h = res.headers;
  return {
    status: res.status, finalUrl: res.url, ttfbMs: Date.now() - t0,
    bytes: buf.byteLength, encoding: h.get("content-encoding"), contentType: h.get("content-type"),
    cacheControl: h.get("cache-control"), cfCacheStatus: h.get("cf-cache-status"),
    serverTiming: h.get("server-timing"), age: h.get("age"), vary: h.get("vary"), link: h.get("link"),
    html: (h.get("content-type") ?? "").includes("text/html") ? new TextDecoder().decode(buf) : null,
  };
};

const out = { pages: [], assets: [], extHosts: {} };
const seen = new Set();
const bump = (k) => { out.extHosts[k] = (out.extHosts[k] ?? 0) + 1; };

for (const p of pages) {
  const u = BASE + p;
  let r;
  try { r = await get(u); } catch (e) { out.pages.push({ url: u, error: String(e) }); continue; }
  const { html, ...page } = r;
  out.pages.push(page);
  if (!html || r.status !== 200) continue;

  const refs = [];
  for (const m of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) refs.push({ href: m[1], rel: "script" });
  for (const m of html.matchAll(/<link\s[^>]*>/gi)) {
    const t = m[0];
    const rel = (t.match(/\brel=["']([^"']+)["']/i) ?? [])[1] ?? "";
    const href = (t.match(/\bhref=["']([^"']+)["']/i) ?? [])[1];
    if (!href || !/stylesheet|preload|icon|mask-icon|manifest|modulepreload/.test(rel)) continue;
    if (/preconnect|dns-prefetch/.test(rel)) continue;
    const as = (t.match(/\bas=["']([^"']+)["']/i) ?? [])[1];
    refs.push({ href, rel: as ? `${rel}:${as}` : rel });
  }
  for (const m of html.matchAll(/<link\s[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>/gi)) {
    const t = m[0];
    const rel = (t.match(/\brel=["']([^"']+)["']/i) ?? [])[1] ?? "";
    if (!/preconnect|dns-prefetch/.test(rel)) continue;
    let h; try { h = new URL(m[1]).hostname; } catch { continue; }
    bump(`${rel}:${h}`);
  }
  for (const m of html.matchAll(/<(?:script|img|iframe|source|video|audio)\b[^>]*\bsrc=["'](https?:\/\/[^"']+)["']/gi)) { let h; try { h = new URL(m[1]).hostname; } catch { continue; } if (h !== "vyotish.com") bump(h); }
  for (const m of html.matchAll(/<img\b[^>]*\bsrcset=["']([^"']+)["']/gi)) for (const part of m[1].split(",")) { const c = part.trim().split(/\s+/)[0]; if (/^https?:\/\//.test(c) && !c.startsWith(BASE + "/")) { try { bump(new URL(c).hostname); } catch {} } }

  for (const { href, rel } of refs) {
    let abs; try { abs = new URL(href, u).href; } catch { continue; }
    if (!abs.startsWith(BASE + "/")) { try { bump(new URL(abs).hostname); } catch {} continue; }
    if (seen.has(abs)) continue;
    seen.add(abs);
    try { const { html: _h, ...a } = await get(abs); out.assets.push({ ...a, rel, from: p }); } catch (e) { out.assets.push({ url: abs, rel, from: p, error: String(e) }); }
  }
  page.assetCount = refs.length;
}
writeFileSync(import.meta.dir + "/evidence/assets.json", JSON.stringify(out, null, 1));
const row = (a) => `${a.status ?? "ERR"}\t${String(a.bytes ?? "-").padStart(7)}\t${(a.encoding ?? "-").padEnd(4)}\t${String(a.ttfbMs).padStart(4)}ms\t${(a.cfCacheStatus ?? "-").padEnd(8)}\t${a.cacheControl ?? "-"}\t${a.rel ?? "document"}\t${a.url ?? ""}${a.error ? "  !! " + a.error : ""}`;
console.log("== PAGES (status, compressed bytes, encoding, TTFB, cf-cache, cache-control)");
for (const p of out.pages) console.log(row(p));
console.log("\n== ASSETS");
for (const a of out.assets) console.log(row(a));
console.log("\n== EXTERNAL HOSTS");
console.log(JSON.stringify(out.extHosts, null, 1));
