// One-off: settle beacon injection + Turnstile references on live pages. GET only.
const BASE = "https://vyotish.com";
for (const p of ["/about/", "/", "/calculators/rashi/"]) {
  const r = await fetch(BASE + p, { headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.3", accept: "text/html" } });
  const html = await r.text();
  const ctx = (re, n = 3) => [...html.matchAll(re)].slice(0, n).map((m) => html.slice(Math.max(0, m.index - 160), m.index + 260).replace(/\s+/g, " "));
  console.log(`\n=== ${p}  bytes=${html.length}`);
  console.log("insights:", JSON.stringify(ctx(/cloudflareinsights/g, 2)));
  console.log("challenges:", JSON.stringify(ctx(/challenges\.cloudflare\.com/g, 2)));
  console.log("beacon-ish tags:", JSON.stringify([...html.matchAll(/<script[^>]*(?:beacon|insights)[^>]*>/gi)].map((m) => m[0])));
}
const loader = await (await fetch(BASE + "/turnstile.js")).text();
console.log("\n=== /turnstile.js (first 1500 chars)\n" + loader.slice(0, 1500));
const about = await (await fetch(BASE + "/about/")).text();
const text = about.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
console.log("\n=== /about/ main text (first 1800)\n" + (text.match(/About Us[\s\S]{0,1800}/) ?? [text.slice(0, 1800)])[0]);
console.log("\nemail-protection links:", (about.match(/email-protection/g) ?? []).length, JSON.stringify(ctx.call(null, /email-protection/g)));
const svg = await (await fetch(BASE + "/favicon.svg")).text();
console.log("\n=== favicon.svg\n" + svg.slice(0, 1500));
