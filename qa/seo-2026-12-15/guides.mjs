// One-off: list the Modern Web Guidance guide ids returned for each topic.
// Usage: bun qa/seo-2026-12-15/guides.mjs <saved-search-output.log>
import { readFileSync } from "node:fs";
const log = readFileSync(process.argv[2], "utf8");
for (const block of log.split(/^##### /m).slice(1)) {
  const eol = block.indexOf("\n");
  const topic = block.slice(0, eol);
  const start = block.indexOf("[{");
  const end = block.lastIndexOf("}]");
  if (start < 0 || end < 0) { console.log(`\n## ${topic}\n(no parseable result)`); continue; }
  const hits = JSON.parse(block.slice(start, end + 2));
  console.log(`\n## ${topic}`);
  for (const h of hits) console.log(`  ${h.id} — ${h.description.slice(0, 110)}`);
}
