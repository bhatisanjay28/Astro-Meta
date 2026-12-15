// Targeted read-only probes that settle questions the main sweep could not answer.
// Usage: bun qa/seo-2026-12-15/probe.mjs   (GET only; writes evidence/probe.json)
import { writeFileSync, mkdirSync } from "node:fs";
const BASE = "https://vyotish.com";
const out = {};
const get = async (path) => {
  const r = await fetch(BASE + path, { headers: { "user-agent": "Mozilla/5.0 (compatible; VyotishSEOBaseline/1.0; +https://vyotish.com/)" } });
  return { status: r.status, url: r.url, headers: Object.fromEntries(r.headers), html: await r.text() };
};
const metaTag = (html, key, val) => (html.match(new RegExp(`<meta\\s[^>]*(?:${key}=["']${val}["'])[^>]*>`, "i")) ?? [null])[0];

// 1. Raw description/title tags (the sweep regex stops at a literal apostrophe).
out.rawMeta = {};
for (const p of ["/panchang/varanasi/", "/horoscope/aries/daily/", "/horoscope/taurus/daily/", "/horoscope/aries/weekly/", "/calculators/moon-phase/", "/calculators/sade-sati/", "/poojan/maha-rudrabhishek/", "/poojan/griha-pravesh-vastu/", "/muhurat/", "/astrology/learn/the-27-nakshatras/", "/panchang/xi-an/", "/hi/consultations/ananya-dave/", "/consultations/ananya-dave/", "/hi/poojan/maha-rudrabhishek/"]) {
  const { html } = await get(p);
  out.rawMeta[p] = { title: (html.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? null, desc: metaTag(html, "name", "description"), ogTitle: metaTag(html, "property", "og:title"), ogDesc: metaTag(html, "property", "og:description") };
}

// 2. Blog category + tag pages: status, indexability, post-link count.
const cats = ["vedic-astrology-basics", "panchang-hindu-calendar", "planetary-transits", "kundli-birth-chart", "dasha-planetary-periods", "nakshatra-astrology", "zodiac-signs-rashis", "marriage-kundli-matching", "vastu-architecture", "hindu-festivals-traditions", "ancient-texts-scriptures", "muhurat-auspicious-timing", "houses-bhava-analysis", "yogas-doshas", "remedies-rituals", "gemstones-astrology", "numerology", "mythology-ancient-stories"];
out.categories = [];
for (const c of cats) {
  const p = `/blog/category/${c}/`; const { status, url, html } = await get(p);
  const robots = metaTag(html, "name", "robots");
  const posts = [...html.matchAll(/<a\s[^>]*href="(\/blog\/[^"\/]+\/)"/g)].map((m) => m[1]);
  out.categories.push({ p, status, final: url.replace(BASE, ""), robots, title: (html.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? null, postLinks: [...new Set(posts)].length });
}

// 3–4. Beacon + Turnstile on representative pages.
out.thirdParty = {};
for (const p of ["/about/", "/", "/horoscope/aries/daily/", "/hi/", "/contact/", "/calculators/rashi/", "/blog/"]) {
  const { html, headers } = await get(p);
  const beacon = html.match(/<script[^>]*cloudflareinsights[^>]*>(?:[^<]*)<\/script>/i)?.[0] ?? null;
  out.thirdParty[p] = {
    beacon: beacon ? beacon.replace(/"token":\s*"([0-9a-f]{8})[0-9a-f]+/, '"token":"$1…') : null,
    beaconTokenLen: (html.match(/"token":\s*"([0-9a-f]+)"/) ?? [])[1]?.length ?? 0,
    challengesCf: (html.match(/challenges\.cloudflare\.com[^"' ]*/g) ?? []).slice(0, 3),
    turnstileScriptTag: (html.match(/<script[^>]*turnstile[^>]*>/i) ?? [null])[0],
    externalScripts: [...html.matchAll(/<script[^>]*src="(https?:\/\/[^"]+)"/g)].map((m) => new URL(m[1]).host),
    csp: headers["content-security-policy"] ?? null,
    cc: headers["cache-control"] ?? null,
    st: headers["server-timing"] ?? null,
  };
}

// 5. DNS TXT: search-engine verification records.
out.dnsTxt = {};
for (const name of ["vyotish.com", "www.vyotish.com"]) {
  const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${name}&type=TXT`, { headers: { accept: "application/dns-json" } }).catch(() => null);
  if (!r) { out.dnsTxt[name] = "lookup failed"; continue; }
  const j = await r.json().catch(() => ({}));
  out.dnsTxt[name] = (j.Answer ?? []).map((a) => a.data).filter((d) => /verification|msvalidate|google|bing|yandex/i.test(d));
}

// 6. Contact signals (NAP) on contact/about/consultation pages.
out.contact = {};
for (const p of ["/contact/", "/about/", "/hi/contact/", "/hi/about/", "/consultations/", "/consultations/ananya-dave/"]) {
  const { html } = await get(p);
  const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  out.contact[p] = {
    mailto: [...new Set([...html.matchAll(/href="(mailto:[^"]+)"/g)].map((m) => m[1]))],
    tel: [...new Set([...html.matchAll(/href="(tel:[^"]+)"/g)].map((m) => m[1]))],
    wa: [...new Set([...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) => m[1].slice(0, 40)))],
    emails: [...new Set(text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) ?? [])],
    cfEmailProtect: (html.match(/cdn-cgi\/email-protection/g) ?? []).length,
  };
}

// 7. Real status codes for error paths and redirect hops.
out.status = {};
for (const p of ["/this-page-does-not-exist-seo/", "/about", "/about/index.html", "/sitemap.xml", "/robots.txt", "/blog/page/2/", "/hi/this-page-does-not-exist-seo/", "/admin/", "/feed.xml", "/rss.xml", "/manifest.json", "/favicon.ico", "/apple-touch-icon.png", "/og-image.png"]) {
  const r = await fetch(BASE + p, { redirect: "manual" });
  out.status[p] = { status: r.status, location: r.headers.get("location"), ct: r.headers.get("content-type") };
}

// 8. fetchpriority on the blog hub.
{
  const { html } = await get("/blog/");
  const imgs = [...html.matchAll(/<img\s[^>]*>/g)].map((m) => m[0]);
  out.blogImages = { total: imgs.length, high: imgs.filter((i) => /fetchpriority="high"/.test(i)).length, eager: imgs.filter((i) => /loading="eager"/.test(i)).length, sampleHigh: imgs.filter((i) => /fetchpriority="high"/.test(i)).slice(0, 2).map((i) => i.slice(0, 260)) };
}

// 9. Brand assets available (logo etc.) referenced from pages.
{
  const { html } = await get("/");
  out.brandAssets = [...new Set([...html.matchAll(/(?:src|href)="(\/(?:images|icons|favicon|apple|android)[^"]*)"/g)].map((m) => m[1]))].slice(0, 40);
  out.headIcons = [...html.matchAll(/<link\s[^>]*rel="(?:icon|apple-touch-icon|mask-icon|manifest)"[^>]*>/g)].map((m) => m[0]).slice(0, 10);
}

// 10. Sitemap lastmod sample + coming-soon/gemstones entries.
{
  const { html } = await get("/sitemap.xml");
  const urls = [...html.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  out.sitemap = { urls: urls.length, withLastmod: urls.filter((u) => /<lastmod>/.test(u)).length, lastmodSamples: urls.filter((u) => /<lastmod>/.test(u)).slice(0, 3).map((u) => (u.match(/<loc>([^<]+)/) ?? [])[1] + " " + (u.match(/<lastmod>([^<]+)/) ?? [])[1]), format: html.slice(0, 220) };
}

mkdirSync(import.meta.dir + "/evidence", { recursive: true });
writeFileSync(import.meta.dir + "/evidence/probe.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1).slice(0, 14000));
