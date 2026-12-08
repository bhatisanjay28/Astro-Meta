import { readFileSync, writeFileSync } from "node:fs";
const R = JSON.parse(readFileSync(import.meta.dir + "/evidence/sweep-results.json", "utf8"));
const referrers = new Map();
for (const r of R) for (const l of r.links ?? []) {
  if (!referrers.has(l)) referrers.set(l, []);
  referrers.get(l).push(r.url);
}
console.log("unique internal link targets:", referrers.size);
const CONC = 10;
const targets = [...referrers.keys()];
const results = [];
const queue = [...targets];
await Promise.all(Array.from({ length: CONC }, async () => {
  while (queue.length) {
    const u = queue.shift();
    try {
      const res = await fetch(u, { redirect: "follow", headers: { "user-agent": "VyotishAudit/1.0" } });
      // drain body to free socket
      await res.text().catch(() => {});
      results.push({ url: u, status: res.status, finalUrl: res.url, refs: referrers.get(u).length, refSample: referrers.get(u).slice(0, 3) });
    } catch (e) { results.push({ url: u, status: null, error: String(e).slice(0, 100), refSample: referrers.get(u).slice(0, 3) }); }
  }
}));
writeFileSync(import.meta.dir + "/evidence/linkcheck.json", JSON.stringify(results, null, 1));
const bad = results.filter(r => r.status !== 200);
console.log("broken/redirected link targets:", bad.length);
for (const b of bad.slice(0, 30)) console.log(` ${b.status} ${b.url} (refs:${b.refs}) eg=${b.refSample[0]}`);
const redir = results.filter(r => r.status === 200 && r.finalUrl && r.finalUrl.replace(/\/$/,"") !== r.url.replace(/\/$/,""));
console.log("200-after-redirect targets:", redir.length);
for (const b of redir.slice(0, 15)) console.log(` ${b.url} -> ${b.finalUrl} (refs:${b.refs})`);
