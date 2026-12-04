import { createHash } from "node:crypto";
import { lahiriAyanamsha } from "../backend/src/engine/ayanamsha";
import { antardashasOf, vimshottari } from "../backend/src/engine/dasha";
import { lagna, navamshaSignIndex, planetaryPositions } from "../backend/src/engine/kundli";
import reference from "./fixtures/jhora-8.0.json";

const DAY_MS = 86_400_000;
// Swiss and Vyotish place the Sun just before 0° in this case. JHora's
// exported longitude places it just after, changing these three classifications.
const REFERENCE_DIFFERENCES: Record<string, string[]> = {
  "Sun sidereal ingress before": ["Sun: D1", "Sun: nakshatra/pada", "Sun: D9"],
};
const ARCSECONDS_PER_DEGREE = 3600;
const JHORA_SHA256 = "3ddbe5fb0458ad1f0ad91b002c7efb8bba9f08891d3f46190aba97d570b17908";
const REQUIRED_IMPORTS = ["swe_calc", "swe_get_ayanamsa", "swe_set_sid_mode", "swe_houses", "swe_rise_trans"];

function angularError(left: number, right: number): number {
  return Math.abs(((left - right + 540) % 360) - 180) * ARCSECONDS_PER_DEGREE;
}

function dayDifference(date: Date, day: string): number {
  return Math.abs(Date.parse(date.toISOString().slice(0, 10)) - Date.parse(day)) / DAY_MS;
}

async function inspectJHora(executable: string): Promise<void> {
  const image = Bun.file(executable);
  const hash = createHash("sha256").update(await image.bytes()).digest("hex");
  if (hash !== JHORA_SHA256) {
    throw new Error("The executable differs from the recorded JHora 8.0 fixture binary.");
  }
  const result = Bun.spawnSync(
    ["bunx", "--package", "rea-agents@7.0.0", "rea", "inspect-pe-imports", executable, "--json"],
    { stderr: "inherit" },
  );
  if (result.exitCode !== 0) throw new Error("REA could not inspect the JHora PE import table.");
  const evidence: { normalized_result: { imports: { name: string; functions: { name?: string }[] }[] } } =
    JSON.parse(result.stdout.toString());
  const swiss = evidence.normalized_result.imports.find(
    (library) => library.name.toLowerCase() === "swedll32.dll",
  );
  const symbols = new Set(swiss?.functions.map((entry) => entry.name?.replace(/^_/, "").replace(/@\d+$/, "")));
  if (REQUIRED_IMPORTS.some((name) => !symbols.has(name))) {
    throw new Error("The expected Swiss Ephemeris imports were absent from the REA evidence.");
  }
  console.log("REA 7.0.0: verified JHora 8.0 binary and Swiss Ephemeris imports.");
}

const [mode, executable, ...extra] = Bun.argv.slice(2);
if (extra.length || (mode !== undefined && (mode !== "--binary" || !executable))) {
  throw new Error("Usage: bun qa/audit-jhora.ts [--binary <path-to-jhora.exe>]");
}
if (executable) await inspectJHora(executable);

for (const fixture of reference.cases) {
  const datetime = new Date(fixture.utc);
  const input = { datetime, latitude: fixture.latitude, longitude: fixture.longitude };
  const planets = planetaryPositions(input);
  const positions = [...planets, { ...lagna(input), planet: "Lagna" }];
  const differences: string[] = [];
  let maxGrahaArcseconds = 0;
  let lagnaArcseconds = 0;
  for (const p of positions) {
    const source = fixture.planets[p.planet as keyof typeof fixture.planets];
    const delta = angularError(p.lon, source.lon);
    if (p.planet === "Lagna") lagnaArcseconds = delta;
    else maxGrahaArcseconds = Math.max(maxGrahaArcseconds, delta);
    if (p.signIndex !== source.rashi) differences.push(`${p.planet}: D1`);
    if (p.nakshatraIndex !== source.nakshatra || p.pada !== source.pada) {
      differences.push(`${p.planet}: nakshatra/pada`);
    }
    if (navamshaSignIndex(p.lon) !== source.d9) differences.push(`${p.planet}: D9`);
    if ("retrograde" in p && ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"].includes(p.planet)
      && p.retrograde !== source.retrograde) differences.push(`${p.planet}: motion`);
  }

  const moon = planets.find((p) => p.planet === "Moon")!;
  const dashas = vimshottari(moon.lon, datetime).mahadashas;
  const completeDashas = dashas.map((p) => ({ ...p, start: p.cycle_start ?? p.start }));
  const antars = completeDashas.flatMap(antardashasOf);
  let maxDashaDayDelta = 0;
  for (const [expected, calculated] of [
    [fixture.majorStarts, completeDashas],
    [fixture.antarStarts, antars],
  ] as const) {
    if (expected.length !== calculated.length || expected.some((p, i) => p.lord !== calculated[i]?.lord)) {
      differences.push("Vimshottari period order");
      continue;
    }
    for (const [index, period] of expected.entries()) {
      maxDashaDayDelta = Math.max(maxDashaDayDelta, dayDifference(calculated[index]!.start, period.day));
    }
  }

  const documented = REFERENCE_DIFFERENCES[fixture.case] ?? [];
  const undocumentedDifference = differences.join("|") !== documented.join("|");
  if (maxGrahaArcseconds > 60 || lagnaArcseconds > 60 || maxDashaDayDelta > 1 || undocumentedDifference) {
    process.exitCode = 1;
  }

  console.log(JSON.stringify({
    case: fixture.case,
    maxGrahaArcseconds: Number(maxGrahaArcseconds.toFixed(2)),
    lagnaArcseconds: Number(lagnaArcseconds.toFixed(2)),
    ayanamshaArcseconds: Number(angularError(lahiriAyanamsha(datetime), fixture.ayanamsha).toFixed(2)),
    maxDashaDayDelta,
    differences,
  }));
}
