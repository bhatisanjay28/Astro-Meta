// Prints the parts of evidence/sweep-analysis.json that the console summary truncates.
// Usage: bun qa/seo-2026-12-15/report.mjs [part]
import { readFileSync } from "node:fs";
const A = JSON.parse(readFileSync(import.meta.dir + "/evidence/sweep-analysis.json", "utf8"));
const R = JSON.parse(readFileSync(import.meta.dir + "/evidence/sweep-results.json", "utf8"));
const J = (x) => JSON.stringify(x);
const part = process.argv[2] ?? "all";
const out = (name, fn) => { if (part === "all" || part === name) { console.log(`\n##### ${name}`); fn(); } };

out("og", () => {
  const { imageSamples, typeBySection, ...o } = A.og; console.log(J(o));
  console.log("typeBySection " + J(typeBySection));
});
out("hreflang", () => { const { xDefaultTargets, ...o } = A.hreflang; console.log(J(o)); console.log("x-default distinct targets " + Object.keys(xDefaultTargets).length); });
out("words", () => console.log(J(A.words.bySection)));
out("desc-section", () => {
  const by = {};
  for (const r of R) {
    const p = new URL(r.url).pathname.replace(/^\/hi\//, "/"); const seg = p.split("/").filter(Boolean);
    const s = !seg.length ? "home" : ["panchang", "horoscope", "calculators", "poojan", "consultations", "blog"].includes(seg[0]) && seg.length >= (seg[0] === "horoscope" ? 3 : 2) ? `${seg[0]}/item` : `${seg[0]}/hub`;
    const k = `${s}|${new URL(r.url).pathname.startsWith("/hi/") ? "hi" : "en"}`;
    by[k] ??= { n: 0, lt70: 0, lens: [] }; by[k].n++; if (r.descLen < 70) by[k].lt70++; if (by[k].lens.length < 4) by[k].lens.push(r.descLen);
  }
  console.log(J(by));
  for (const u of ["https://vyotish.com/panchang/varanasi/", "https://vyotish.com/hi/panchang/varanasi/", "https://vyotish.com/panchang/xi-an/", "https://vyotish.com/pancham/", "https://vyotish.com/horoscope/aries/daily/", "https://vyotish.com/calculators/moon-phase/", "https://vyotish.com/calculators/sade-sati/", "https://vyotish.com/astrology/learn/the-27-nakshatras/"]) {
    const r = R.find((x) => x.url === u); if (r) console.log(`${u}\n  title(${r.titleLen}): ${r.title}\n  desc(${r.descLen}): ${r.metaDesc}\n  h1: ${r.h1} | words ${r.wordCount} | h2 ${r.h2Count} | ld ${(r.jsonLd ?? []).map((j) => j.type).join(",")}`);
  }
});
out("ld", () => { const { bySection, ...o } = A.jsonLd; console.log(J(o)); });
out("ld-detail", () => {
  const show = (u) => { const r = R.find((x) => x.url === u); console.log(`\n${u}`); console.log(J(r?.jsonLd)); };
  for (const u of ["https://vyotish.com/", "https://vyotish.com/consultations/ananya-dave/", "https://vyotish.com/poojan/maha-rudrabhishek/", "https://vyotish.com/panchang/varanasi/", "https://vyotish.com/horoscope/aries/daily/", "https://vyotish.com/calculators/moon-phase/", "https://vyotish.com/blog/sidereal-vs-tropical-zodiac-why-ayanamsha-matters/", "https://vyotish.com/about/", "https://vyotish.com/compatibility/aries/taurus/", "https://vyotish.com/kundli/", "https://vyotish.com/astrology/learn/the-27-nakshatras/"]) show(u);
});
out("links", () => {
  console.log("offSitemapTargets " + J(A.links.offSitemapTargets));
  console.log("external " + J(A.links.external));
  console.log("bareRedirectHops " + J(A.links.bareRedirectHops));
  console.log("withQuery " + J(A.links.withQuery));
  console.log("crossLang " + J(A.links.crossLang) + " homeLinks " + A.links.homeLinks);
  // inbound distribution per section (EN only)
  const en = R.filter((r) => !new URL(r.url).pathname.startsWith("/hi/"));
  const inbound = new Map(); for (const r of R) for (const p of r.linkPaths ?? []) inbound.set(p, (inbound.get(p) ?? 0) + 1);
  const bySec = {};
  for (const r of en) {
    const p = new URL(r.url).pathname; const seg = p.split("/").filter(Boolean);
    const s = !seg.length ? "home" : (["panchang", "horoscope", "calculators", "poojan", "consultations", "blog", "astrology", "compatibility"].includes(seg[0]) && seg.length >= (["horoscope", "compatibility"].includes(seg[0]) ? 3 : 2) ? `${seg[0]}/item` : `${seg[0]}/hub`);
    (bySec[s] ??= []).push({ p, n: inbound.get(p) ?? 0 });
  }
  for (const [s, v] of Object.entries(bySec)) { v.sort((a, b) => a.n - b.n); console.log(`${s}: n=${v.length} min=${v[0].n} p25=${v[Math.floor(v.length * 0.25)].n} median=${v[Math.floor(v.length / 2)].n} max=${v.at(-1).n} lowest: ${v.slice(0, 4).map((x) => x.p + "=" + x.n).join(" ")}`); }
  // who links to a weak compatibility page and a blog post
  for (const target of ["/compatibility/pisces/pisces/", "/compatibility/aries/taurus/", "/blog/sidereal-vs-tropical-zodiac-why-ayanamsha-matters/", "/panchang/varanasi/", "/calculators/age/"]) {
    const src = R.filter((r) => (r.linkPaths ?? []).includes(target)).map((r) => new URL(r.url).pathname);
    console.log(`\ninbound of ${target} (${src.length}): ${src.slice(0, 12).join(" ")}${src.length > 12 ? " …" : ""}`);
  }
  const home = R.find((r) => r.url === "https://vyotish.com/");
  console.log("\nhome page internal link targets (" + home.linkPaths.length + "): " + home.linkPaths.join(" "));
  console.log("home links with query: " + J(home.linksWithQuery) + " | bare: " + J(home.linksBare) + " | ext: " + J(home.extHosts));
  const types = {}; for (const p of home.linkPaths) { const t = p.split("/").filter(Boolean)[0] ?? "home"; types[t] = (types[t] ?? 0) + 1; } console.log("home link types " + J(types));
});
out("headers", () => console.log(J(A.headers)));
out("perf", () => console.log(J(A.perf.bySection) + "\n" + J(A.perf.largest)));
out("misc", () => {
  console.log("h2Zero " + J(A.headings.h2Zero) + " noMain " + J(A.headings.noMain));
  console.log("h1 samples rest " + J(Object.fromEntries(Object.entries(A.headings.samples).filter(([k]) => !/horoscope\/(daily|monthly|tomorrow|weekly|yearly|yesterday)|astrology\/item|blog\/item|calculators\/item|consultations\/item|compatibility\/item/.test(k)))));
  console.log("title samples " + J(A.title.samples));
  console.log("desc samples " + J(Object.fromEntries(Object.entries(A.desc.samples).filter(([k]) => !/horoscope\/(monthly|tomorrow|weekly|yearly|yesterday)|astrology\/item|blog\/item|calculators\/item|compatibility\/item/.test(k)))));
  console.log("thin300 " + J(A.words.thin300.slice(0, 50)));
  console.log("enWithDeva " + J(A.langPurity.enWithDeva.slice(0, 5)));
  const hi = R.filter((r) => new URL(r.url).pathname.startsWith("/hi/") && r.devaRatio < 0.8).sort((a, b) => a.devaRatio - b.devaRatio);
  console.log(`hi pages <0.80: ${hi.length}`); console.log(J(hi.slice(0, 25).map((r) => [new URL(r.url).pathname, r.devaRatio])));
  const titlesNoBrand = R.filter((r) => r.title && !/vyotish|व्योतिष/i.test(r.title)); console.log(`titles without brand (either script): ${titlesNoBrand.length}`); console.log(J(titlesNoBrand.slice(0, 30).map((r) => new URL(r.url).pathname + " :: " + r.title)));
});
