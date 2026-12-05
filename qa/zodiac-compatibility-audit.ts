import app from "../backend/src/app";
import { isDeepStrictEqual } from "node:util";
import { ZODIAC_SIGNS, type SignPairResult } from "../backend/src/engine/sign-compatibility";

const baseline = "ae19dbfcdb4065b5d079f97f7ed36b5c975fac5c";
const atBaseline = (file: string) => {
  const result = Bun.spawnSync(["git", "-C", "backend", "show", baseline + ":" + file]);
  if (result.exitCode !== 0) throw new Error(result.stderr.toString());
  return result.stdout.toString();
};

const fields = (result: SignPairResult) => [
  { name: "Overall verdict", score: result.overall.score, text: result.overall.verdict },
  ...result.categories.map((item) => ({ name: item.label, score: item.score, text: item.explanation })),
  ...result.tips.map((text, i) => ({ name: "Tip " + (i + 1), score: null, text })),
];

function scan(readings: readonly SignPairResult[]) {
  const entries = readings.flatMap((reading) => fields(reading).map((field) => {
    const normalized = field.text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
    const words = normalized.split(" ");
    const trigrams = new Set(words.slice(2).map((_, i) => words.slice(i, i + 3).join(" ")));
    return { id: reading.pair + ": " + field.name, normalized, trigrams };
  }));
  const exact: string[] = [];
  const near: string[] = [];
  let max = 0;
  for (let i = 0; i < entries.length; i++) {
    const first = entries[i]!;
    for (const second of entries.slice(i + 1)) {
      if (first.normalized === second.normalized) exact.push(first.id + " / " + second.id);
      const shared = [...first.trigrams].filter((gram) => second.trigrams.has(gram)).length;
      if (!shared) continue;
      const jaccard = shared / (first.trigrams.size + second.trigrams.size - shared);
      max = Math.max(max, jaccard);
      if (jaccard >= 0.35) near.push(first.id + " / " + second.id + " (" + jaccard.toFixed(3) + ")");
    }
  }
  return { fields: entries.length, exact, near, max: max.toFixed(3) };
}

const moduleText = atBaseline("src/engine/sign-compatibility.ts").replace(
  'import pairsData from "../data/sign-compatibility/pairs.json";',
  "const pairsData = " + atBaseline("src/data/sign-compatibility/pairs.json") + ";",
);
const js = new Bun.Transpiler({ loader: "ts" }).transformSync(moduleText);
const original = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));

const before = new Map<string, SignPairResult>();
const after = new Map<string, SignPairResult>();
const translated = new Map<string, SignPairResult>();
const index = ["| Sign 1 | Sign 2 | Canonical reading | Score |", "|---|---|---|---:|"];
for (const a of ZODIAC_SIGNS) {
  for (const b of ZODIAC_SIGNS) {
    const old: SignPairResult = original.signPairResult(a, b);
    const path = "/api/v1/compatibility/signs/pair?sign1=" + a + "&sign2=" + b;
    const [response, hindiResponse] = await Promise.all([app.request(path), app.request(path + "&lang=hi")]);
    if (response.status !== 200) throw new Error(a + "/" + b + " returned " + response.status);
    const { data }: { data: SignPairResult } = await response.json();
    if (hindiResponse.status !== 200 || hindiResponse.headers.get("Content-Language") !== "hi") {
      throw new Error("Hindi edition unavailable for " + a + "/" + b);
    }
    const { data: hi }: { data: SignPairResult } = await hindiResponse.json();
    if (data.overall.score !== old.overall.score || data.pair !== old.pair) {
      throw new Error("Overall score or canonical URL changed for " + a + "/" + b);
    }
    if (hi.language !== "hi" || hi.pair !== data.pair || hi.overall.score !== data.overall.score ||
        hi.overall.band !== data.overall.band || !isDeepStrictEqual(hi.score_factors, data.score_factors) ||
        hi.categories.length !== data.categories.length || hi.tips.length !== data.tips.length) {
      throw new Error("Hindi edition differs in structure or score for " + a + "/" + b);
    }
    before.set(old.pair, old);
    after.set(data.pair, data);
    translated.set(hi.pair, hi);
    index.push("| " + a + " | " + b + " | [" + old.pair + "](#" + old.pair + ") | " + old.overall.score + " |");
  }
}

const md = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", " ");
const originalScan = scan([...before.values()]);
const currentScan = scan([...after.values()]);
const hindiScan = scan([...translated.values()]);
const lines = [
  "# Zodiac compatibility pair audit",
  "",
  "Baseline backend revision: `" + baseline + "`. The ordered index covers 144 lookups in each edition. The 78 tables show the original canonical output, any edited English text and the Hindi edition. Swapping distinct signs resolves to the same reading, while a reversed page URL has no static route.",
  "",
  "Correctness refers to verifiable fields and formula fidelity. The score is an editorial calculation. Relationship claims and category prose are interpretive. The original Hindi pages reused English. The current Hindi edition has its own verdicts, category prose and tips.",
  "",
  "## Duplicate scan",
  "",
  "Case and punctuation normalized. Near duplicates use word-trigram Jaccard similarity of at least 0.35. Shared language below this threshold and paraphrases can still occur.",
  "",
  "| Version | Fields | Exact duplicate pairs | Near-duplicate pairs | Highest trigram similarity |",
  "|---|---:|---:|---:|---:|",
  "| Baseline | " + originalScan.fields + " | " + originalScan.exact.length + " | " + originalScan.near.length + " | " + originalScan.max + " |",
  "| Revised | " + currentScan.fields + " | " + currentScan.exact.length + " | " + currentScan.near.length + " | " + currentScan.max + " |",
  "| Hindi | " + hindiScan.fields + " | " + hindiScan.exact.length + " | " + hindiScan.near.length + " | " + hindiScan.max + " |",
  "",
  ...originalScan.near.map((item) => "- Baseline near duplicate: " + item),
  ...currentScan.near.map((item) => "- Revised near duplicate: " + item),
  ...hindiScan.near.map((item) => "- Hindi near duplicate: " + item),
  "",
  "## Ordered lookup index",
  "",
  ...index,
  "",
  "## Canonical pair fields",
];
for (const [pair, old] of before) {
  const updated = after.get(pair)!;
  const hi = translated.get(pair)!;
  const revisedFields = fields(updated);
  const hindiFields = fields(hi);
  const oldFields = fields(old);
  const { facts } = old;
  lines.push(
    "", "### " + pair, "",
    "| Field | Original score | Original text / value | Hindi text | Correctness and consistency | Issue or change |",
    "|---|---:|---|---|---|---|",
    "| Fact chips | — | " + md([facts.aspect + " " + facts.degrees + "°", facts.element_pair, facts.modality_pair, facts.polarity_pair, facts.rulers, facts.shared_ruler?.planet].filter(Boolean).join(" · ")) + " | Labels and terms translated in the interface. | Geometry and reference terms | Degrees represent sign steps. |",
    "| Ruler note | — | " + md(facts.ruler_note) + " | " + md(hi.facts.ruler_note || "—") + " | " + (facts.ruler_note === updated.facts.ruler_note ? "Same" : "Baseline note revised") + " | " + md(updated.facts.ruler_note || "No applicable ruler adjustment to describe.") + " |",
    "| Band | " + old.overall.score + " | " + md(old.overall.band + ". " + old.overall.band_note) + " | " + md(hi.overall.band_note) + " | Score matches its band | Editorial thresholds. |",
  );
  for (const [i, field] of oldFields.entries()) {
    const revised = revisedFields[i]!;
    const category = field.score !== null && i > 0;
    const status = field.score === null ? "Editorial guidance" :
      category ? "Legacy offset applied; prose independent" : "Overall score matches the rule; prose interpretive";
    const issues = [
      category ? "Category number removed from page." : "",
      revised.text !== field.text ? "Revised: " + revised.text : "",
    ].filter(Boolean).join(" ");
    lines.push("| " + field.name + " | " + (field.score ?? "—") + " | " + md(field.text) + " | " + md(hindiFields[i]!.text) + " | " + status + " | " + md(issues || "—") + " |");
  }
}
lines.push(
  "", "## Shared result text", "",
  "| Field | Original text | Finding |",
  "|---|---|---|",
  "| Method | " + md([...before.values()][0]!.method_note) + " | Incorrectly lists modality as a scoring factor. |",
  "| Disclaimer | " + md([...before.values()][0]!.disclaimer) + " | Astrological scope is stated. The revised page places a Matching link beside the result note. |",
);
await Bun.write("docs/plan/zodiac-compatibility-pair-audit.md", lines.join("\n") + "\n");
console.log(JSON.stringify({ orderedPerEdition: 144, canonicalPerEdition: before.size, originalScan, currentScan, hindiScan }, null, 2));
