// Visitor-facing copy sweep (S19 gate, reused per push — S24 additions; 17 December
// 2026: storage picture addresses are counted, and every built page is checked for
// its script policy).
// Scans every public dist file (HTML + JS chunks; /admin and /access excluded
// — authed surfaces, not visitor copy) for internal/dev tokens that must never
// reach a visitor. Pattern set = the S19 QA-REPORT list + S24 build terms + the D19
// zodiac glyph.
// Story-id/i18n-symbol patterns apply to HTML only: minified _astro chunks
// legally contain tokens like "S24" as mangled identifiers, not visitor copy.
// The script policy is checked on every HTML file of the built output, whatever
// its folder.
// Run: bun qa/dist-sweep.mjs   (dist must be built; pass DIST to override)
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const DIST = process.env.DIST ?? resolve(import.meta.dirname, "../frontend/dist");

const REVIEW_PATTERNS = [
  [/\bP11\b/g, "P11 review label"],
  [/Jyotish[iī]? review|Jyotiṣī review|specialist review is pending/gi, "editorial review"],
  [/research\s*§|अनुसंधान\s*§|शोध\s*§/gi, "internal research section"],
  [/ज्योतिषी की समीक्षा बाकी|ज्योतिषी-समीक्षित नहीं/gu, "Hindi editorial review"],
];
// The signs are drawn by ZodiacIcon (D19): a Unicode zodiac glyph in the build means
// one came back — in page copy or in a compiled string.
const ZODIAC_PATTERNS = [[/[\u2648-\u2653]/gu, "zodiac glyph (U+2648-U+2653)"]];

// Blog articles show pictures from this project's public storage: an address that
// starts at a quote, has the media bucket, and ends at the same quote. In HTML only
// that form is accepted. The provider's name anywhere else is a finding.
const STORAGE_PICTURE = /(["'])https:\/\/owgszyhxvyomxyxhoeed\.supabase\.co\/storage\/v1\/object\/public\/media\/[^"'\s<>]+\1/g;
// What an accepted address is replaced with before the patterns run. It matches no
// pattern and has no line break, so line numbers stay right.
const STORAGE_PICTURE_NOTE = "[storage picture]";

const HTML_PATTERNS = [
  [/\bEpic \d+/gi, "Epic N"],
  [/PRD\s?§/g, "PRD §"],
  [/\(P\d+\)/g, "(P#)"],
  [/\bP\d+\b/g, "P# token"],
  [/admin-authored|admin-managed|publication engine|admin area/gi, "admin-authored wording"],
  [/SAMPLE DATA|\(sample\)|Sample data/gi, "sample marker"],
  [/\bPhase [12]\b/g, "Phase 1/2"],
  [/GEMSTONES_SITE_URL/g, "GEMSTONES_SITE_URL"],
  [/Supabase/gi, "Supabase"],
  [/\bS2[0-9]\b/g, "story-id token (S2x)"],
  [/getStaticPaths|hiPathOf|langFromPath|withLang\(/g, "build/i18n symbol"],
  [/Twin proxy|hi-twin|re-export/gi, "twin build term"],
  [/\bi18n\b/g, "i18n token"],
  ...REVIEW_PATTERNS,
  ...ZODIAC_PATTERNS,
];
// Minified chunks: only tokens that would be a real leak even in compiled code.
const JS_PATTERNS = [
  [/GEMSTONES_SITE_URL/g, "GEMSTONES_SITE_URL"],
  [/Supabase/gi, "Supabase"],
  [/SAMPLE DATA/g, "sample marker"],
  [/admin-authored|admin-managed|publication engine/gi, "admin-authored wording"],
  ...REVIEW_PATTERNS,
  ...ZODIAC_PATTERNS,
];

// The value of an attribute in the text of one tag, or null when it is not there.
function attribute(attributes, name) {
  const match = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, "i").exec(attributes);
  return match ? match[1] ?? match[2] ?? match[3] : null;
}

// The inline scripts of a page that can run, each with its line and its first words.
function inlineScripts(html) {
  const scripts = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attributes = m[1] ?? "";
    const code = m[2];
    const type = attribute(attributes, "type")?.trim().toLowerCase();
    if (!code || attribute(attributes, "src") !== null || /^(?:application\/(?:ld\+)?json)$/.test(type ?? "")) continue;
    // Browsers normalise CR and CRLF before they check an inline script's hash.
    scripts.push({
      code: code.replace(/\r\n?/g, "\n"),
      line: html.slice(0, m.index).split("\n").length,
      start: code.trim().replace(/\s+/g, " ").slice(0, 40),
    });
  }
  return scripts;
}

// What is wrong with a page's script policy, as a browser reads it. This is the
// sweep's own copy of the rule the frontend's build step follows
// (frontend/scripts/finalize-cloudflare-output.ts), so a mistake in that step
// cannot hide behind the sweep: one policy; script-src with 'self' and with a hash
// for every inline script that can run, taken over the script as written (line
// endings normalised, not trimmed); script-src-attr with 'none'.
function policyProblems(html) {
  const policies = [];
  for (const m of html.matchAll(/<meta\b([^>]*)>/gi)) {
    if (attribute(m[1], "http-equiv")?.toLowerCase() === "content-security-policy") {
      policies.push({ index: m.index, content: attribute(m[1], "content") ?? "" });
    }
  }
  if (policies.length !== 1) {
    const found = policies.length ? `${policies.length} found, one expected` : "none";
    return [{ line: 1, text: `script policy: ${found}` }];
  }
  const line = html.slice(0, policies[0].index).split("\n").length;
  const problems = [];
  const directives = new Map();
  for (const directive of policies[0].content.split(";")) {
    const [name, ...values] = directive.trim().split(/\s+/);
    if (!name) continue;
    const key = name.toLowerCase();
    // Browsers use the first occurrence of a directive.
    if (directives.has(key)) {
      problems.push({ line, text: `script policy: duplicate ${key} directive` });
    } else {
      directives.set(key, values);
    }
  }
  const sources = directives.get("script-src") ?? [];
  if (!sources.includes("'self'")) problems.push({ line, text: "script policy: script-src does not list 'self'" });
  const attrSources = directives.get("script-src-attr") ?? [];
  if (attrSources.length !== 1 || attrSources[0] !== "'none'") {
    problems.push({ line, text: "script policy: script-src-attr must contain only 'none'" });
  }
  if (directives.has("script-src-elem")) {
    problems.push({ line, text: "script policy: script-src-elem overrides script-src" });
  }
  for (const { code, line: scriptLine, start } of inlineScripts(html)) {
    const hash = `'sha256-${createHash("sha256").update(code).digest("base64")}'`;
    if (!sources.includes(hash)) {
      problems.push({ line: scriptLine, text: `script policy: no hash for the inline script that starts "${start}"` });
    }
  }
  return problems;
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) yield* walk(full);
    else yield full;
  }
}

// /privacy/* legitimately names infrastructure processors (DPDP disclosure,
// S19 review condition C2); /admin + /access are authed surfaces, not visitor copy.
const banned = (p) =>
  p.includes(`${sep}admin${sep}`) ||
  p.includes(`${sep}access${sep}`) ||
  /(^|\\|\/)privacy(\\|\/|\.|$)/.test(relative(DIST, p));
const hits = [];
let files = 0;
let pages = 0;
let storagePictures = 0;
const storageAddresses = new Set();
const storagePages = new Set();
for (const f of walk(DIST)) {
  if (!/\.(html|js)$/.test(f)) continue;
  const src = readFileSync(f, "utf8");
  const html = f.endsWith(".html");
  if (html) {
    pages += 1;
    for (const { line, text } of policyProblems(src)) hits.push(`${relative(DIST, f)}:${line} [${text}]`);
  }
  if (banned(f)) continue;
  files += 1;
  let text = src;
  if (html) {
    for (const [address] of src.matchAll(STORAGE_PICTURE)) {
      storagePictures += 1;
      storageAddresses.add(address.slice(1, -1));
      storagePages.add(relative(DIST, f));
    }
    text = src.replace(STORAGE_PICTURE, STORAGE_PICTURE_NOTE);
  }
  const patterns = html ? HTML_PATTERNS : JS_PATTERNS;
  for (const [re, label] of patterns) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      const line = text.slice(0, m.index).split("\n").length;
      const ctx = text.slice(Math.max(0, m.index - 60), m.index + 60).replace(/\s+/g, " ");
      hits.push(`${relative(DIST, f)}:${line} [${label}] …${ctx}…`);
      if (hits.length >= 400) { hits.push("(cap reached — fix before full listing)"); break; }
    }
    if (hits.length >= 400) break;
  }
}
console.log(`swept ${files} files`);
console.log(`policy checked on ${pages} HTML pages`);
console.log(`accepted ${storagePictures} storage picture addresses (${storageAddresses.size} distinct on ${storagePages.size} pages)`);
if (hits.length) {
  console.log(`FINDINGS: ${hits.length}`);
  for (const h of hits.slice(0, 60)) console.log("  " + h);
  process.exit(1);
} else {
  console.log("CLEAN — no banned tokens in public dist, and the script policy is complete on every built page");
}
