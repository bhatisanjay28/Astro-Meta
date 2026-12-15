// One-off: compact list of title/description issues from the baseline sweep. Read-only.
// Usage: bun qa/seo-2026-12-15/title-issues.mjs [section-prefix]
import { readFileSync } from "node:fs";
const dir = new URL("./evidence/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const rows = JSON.parse(readFileSync(`${dir}sweep-results.json`, "utf8"));
const filter = process.argv[2] ?? "";
const section = (u) => {
  const p = new URL(u).pathname;
  const m = p.match(/^\/(?:hi\/)?([a-z-]+)/);
  return m ? m[1] : "home";
};
const out = [];
for (const r of rows) {
  const u = r.finalUrl || r.url;
  if (filter && !u.includes(filter)) continue;
  const title = r.title ?? "";
  const desc = r.metaDesc ?? "";
  const flags = [];
  if (title.includes("…")) flags.push("T…");
  if (title.length < 25) flags.push("Tshort");
  if (desc.includes("…")) flags.push("D…");
  if (desc.length < 70) flags.push(`Dshort${desc.length}`);
  if (r.lang === "hi" && (r.descDevaRatio ?? 1) < 0.3) flags.push("D-english-on-hi");
  if (r.lang === "hi" && (r.devaRatio ?? 1) < 0.3 && /[A-Za-z]{4}/u.test(title) && !/[ऀ-ॿ]/u.test(title)) flags.push("T-english-on-hi");
  if (flags.length) out.push({ u, flags: flags.join(","), title, h1: r.h1 ?? "", desc });
}
const groups = new Map();
for (const o of out) {
  const s = section(o.u);
  const list = groups.get(s) ?? [];
  list.push(o);
  groups.set(s, list);
}
for (const [s, list] of groups) {
  console.log(`\n## ${s} — ${list.length}`);
  for (const o of list) console.log(`${o.flags}\t${o.u}\n   T(${o.title.length}): ${o.title}\n   H1: ${o.h1}\n   D(${o.desc.length}): ${o.desc}`);
}
