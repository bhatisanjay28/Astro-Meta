// Hindi blog conversion (sidereal-vs-tropical) — build the Hindi article
// markdown from the pandoc DOCX extraction.
//
// Owner constraints:
//  - content comes VERBATIM from Sidereal_Hindi_Blog.docx (no re-translation)
//  - same image as the EN article (thumb_vedic_astro.jpg, embedded mid-article
//    at the same structural spot — end of the ayanamsha-schools section)
//  - the DOCX's Word equation converts to the plain-text formula line the EN
//    article uses (the renderer is plain remark/GFM — no math support, so the
//    pandoc LaTeX `\\\[ \\text{…} \\\]` would ship as raw TeX text)
//  - bold section labels become ## / ### headings (structure only — matches
//    how the EN article stores sections and feeds the auto-TOC); inline bold
//    and every word of Hindi text pass through untouched
//  - "Top of Form"/"Bottom of Form" Word artifacts dropped
//
// Mechanical guarantee of verbatim-ness: each output paragraph is derived
// from a source paragraph (whitespace-collapsed only); the script asserts
// every surviving paragraph's text exists in the source paragraph set.

import { mkdirSync } from "node:fs";

const ROOT = new URL("../../", import.meta.url); // Astro-Meta root
const SRC = new URL("sidereal-hindi-extracted.md", ROOT);
const OUT_DIR = new URL("_bmad-output/hindi-blog-sidereal/", ROOT);
mkdirSync(OUT_DIR, { recursive: true });

const src = await Bun.file(SRC).text();

/* 1. Split into paragraphs, collapse hard-wrapped lines (pandoc wraps at
 * word boundaries, so joining with a single space is lossless). */
const paras = src
  .split(/\n\s*\n/)
  .map((p) => p.replace(/\s+/g, " ").trim())
  .filter(Boolean)
  .filter((p) => p !== "Top of Form" && p !== "Bottom of Form");

/* 2. Heading map — whole-paragraph bold labels from the DOCX → section
 * structure (## = top-level section, ### = subsection). Anything whole-bold
 * but not listed stays a bold paragraph (the formula lead-in and the final
 * emphasised conclusion paragraph). */
const H2 = new Set([
  "एक ही आकाश, लेकिन दो अलग-अलग संदर्भ प्रणालियाँ",
  "अयनांश वास्तव में क्या मापता है?",
  "लाहिड़ी (चित्रपक्ष) और अयनांश की अन्य पद्धतियाँ",
  "ज्योतिषीय गणनाओं में अयनांश का महत्व",
  "दोनों प्रणालियों में क्या समान रहता है?",
  "आपको किस राशि चक्र का उपयोग करना चाहिए?",
  "निष्कर्ष: वैदिक ज्योतिष में अयनांश क्यों महत्वपूर्ण है?",
]);
const H3 = new Set([
  "1. लाहिड़ी अयनांश (Lahiri / Chitrapaksha)",
  "2. रमन अयनांश (Raman)",
  "3. केपी अयनांश (KP / Krishnamurti)",
  "4. J2000 / फैगन-ब्रैडली (Fagan-Bradley)",
  "राशि में ग्रहों की स्थिति (Sign Placements)",
  "भावों की सीमाएँ (House Boundaries)",
  "वर्ग कुंडलियाँ (Divisional Charts)",
]);

/* 3. The DOCX equation (pandoc LaTeX form) → plain-text formula line, worded
 * exactly as the equation itself, styled like the EN article's formula line. */
const FORMULA = "निरयन देशांतर = सायन देशांतर − अयनांश";

/* 4. Image embed — same image, same alt, same structural position as the EN
 * article (after the schools section closes, before the practical-importance
 * section). EN embeds it after the paragraph beginning "For most charts…" —
 * the Hindi article's equivalent close is "इसी कारण प्रत्येक सटीक वैदिक…". */
const IMAGE = "![Comparison of sidereal and tropical zodiac reference frames in the zodiac belt](https://vyotish.com/images/blog/thumb_vedic_astro.jpg)";
const IMAGE_AFTER = "इसी कारण प्रत्येक सटीक वैदिक जन्म कुंडली में इस्तेमाल किए गए अयनांश का स्पष्ट उल्लेख होना चाहिए।";

const out = [];
let imagePlaced = false;
let formulaSeen = 0;

for (const p of paras) {
  if (p.includes("\\text{") || p.startsWith("\\\\[")) {
    // the DOCX equation paragraph → plain-text formula
    formulaSeen += 1;
    out.push(FORMULA);
    continue;
  }
  const wholeBold = /^\*\*(.+)\*\*$/s.exec(p);
  if (wholeBold) {
    const text = wholeBold[1].trim();
    if (H2.has(text)) { out.push(`## ${text}`); continue; }
    if (H3.has(text)) { out.push(`### ${text}`); continue; }
    out.push(p); // bold lead-in / emphasised conclusion — keep verbatim
    continue;
  }
  out.push(p);
  if (p === IMAGE_AFTER) { out.push("", IMAGE); imagePlaced = true; }
}

if (formulaSeen !== 1) throw new Error(`expected exactly 1 equation paragraph, got ${formulaSeen}`);
if (!imagePlaced) throw new Error("image anchor paragraph not found — placement failed");

const contentMd = out.join("\n\n").replace(/\n{3,}/g, "\n\n"); // normalize blank lines

/* 5. Verbatim assertion: every output paragraph's plain text (headings and
 * image stripped) must equal a source paragraph's plain text. */
const srcSet = new Set(paras.map((p) => p.replace(/\*\*/g, "").trim()));
for (const line of out) {
  if (!line || line === IMAGE || line === FORMULA) continue; // "" = blank separator
  const plain = line.replace(/^#{2,3} /, "").replace(/\*\*/g, "").trim();
  if (!srcSet.has(plain)) throw new Error(`verbatim check failed for: ${plain.slice(0, 60)}…`);
}

/* 6. Derived fields — intro = first paragraph (EN pattern: intro_md mirrors
 * content_md's opening paragraph); excerpt = the intro's first sentence
 * (verbatim DOCX text); reading minutes ≈ words/200 (EN 4 min ≈ 198 wpm). */
const introMd = paras[0];
const excerpt = introMd.slice(0, introMd.indexOf("।") + 1);
const words = contentMd.replace(/[#*!\-[\]()`]/g, " ").split(/\s+/).filter(Boolean).length;
const readingMinutes = Math.max(3, Math.round(words / 200));

await Bun.write(new URL("content-hi.md", OUT_DIR), contentMd);
await Bun.write(
  new URL("fields.json", OUT_DIR),
  `${JSON.stringify({ introMd, excerpt, words, readingMinutes }, null, 2)}\n`,
);

console.log(`paragraphs in: ${paras.length}, out: ${out.length}`);
console.log(`words: ${words} → reading_minutes: ${readingMinutes}`);
console.log(`excerpt (${excerpt.length} chars): ${excerpt}`);
console.log(`content written: ${contentMd.length} chars`);
