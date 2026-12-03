import { kundliRoute } from "../../backend/src/routes/v1/kundli";
import reference from "./swiss-cases.json";

const TOLERANCE_DEGREES = 1 / 60;
const TOLERANCE_DAYS = 1;
const DAY_MS = 86_400_000;
const YEAR_MS = 365.25 * DAY_MS;
const LORDS = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
const DURATIONS = [7, 20, 6, 10, 7, 18, 16, 19, 17];
const COMBUSTION_ORBS: Record<string, [number, number]> = {
  Moon: [12, 12],
  Mars: [17, 17],
  Mercury: [14, 12],
  Jupiter: [11, 11],
  Venus: [10, 8],
  Saturn: [15, 15],
};

interface ExpectedPeriod {
  lord: string;
  start: number;
  end: number;
  children: ExpectedPeriod[];
}

interface ApiPeriod {
  lord: string;
  start: string;
  end: string;
  antardashas?: ApiPeriod[];
  pratyantardashas?: ApiPeriod[];
}

const discrepancies: string[] = [];
const maxLongitude: Record<string, number> = {};
const maxDashaDays = [0, 0, 0];

function check(condition: boolean, message: string) {
  if (!condition) discrepancies.push(message);
}

function angularDistance(left: number, right: number) {
  return Math.abs(((left - right + 540) % 360) - 180);
}

function subperiods(birth: number, parentIndex: number, start: number, duration: number, depth: number): ExpectedPeriod[] {
  const result: ExpectedPeriod[] = [];
  let cursor = start;
  for (let offset = 0; offset < LORDS.length; offset++) {
    const index = (parentIndex + offset) % LORDS.length;
    const span = (DURATIONS[index]! / 120) * duration;
    const end = cursor + span;
    if (end > birth) {
      result.push({
        lord: LORDS[index]!,
        start: Math.max(birth, cursor),
        end,
        children: depth === 1 ? subperiods(birth, index, cursor, span, 2) : [],
      });
    }
    cursor = end;
  }
  return result;
}

function dashaFromReference(birth: number, moonLongitude: number): ExpectedPeriod[] {
  const starPosition = (moonLongitude * 27) / 360;
  const starIndex = Math.floor(starPosition);
  const firstIndex = starIndex % LORDS.length;
  let cursor = birth - (starPosition - starIndex) * DURATIONS[firstIndex]! * YEAR_MS;
  return Array.from({ length: LORDS.length }, (_, offset) => {
    const index = (firstIndex + offset) % LORDS.length;
    const duration = DURATIONS[index]! * YEAR_MS;
    const period = {
      lord: LORDS[index]!,
      start: Math.max(birth, cursor),
      end: cursor + duration,
      children: subperiods(birth, index, cursor, duration, 1),
    };
    cursor += duration;
    return period;
  });
}

function compareDasha(label: string, expected: ExpectedPeriod[], actual: ApiPeriod[], depth = 0) {
  check(expected.length === actual.length, `${label} at level ${depth} has a different period count`);
  for (const [index, period] of expected.entries()) {
    const reported = actual[index];
    if (!reported) continue;
    const path = `${label} → ${period.lord}`;
    check(reported.lord === period.lord, `${path} reports ${reported.lord} instead`);
    const differenceDays = Math.max(
      Math.abs(Date.parse(reported.start) - period.start),
      Math.abs(Date.parse(reported.end) - period.end),
    ) / DAY_MS;
    maxDashaDays[depth] = Math.max(maxDashaDays[depth]!, differenceDays);
    check(differenceDays <= TOLERANCE_DAYS, `${path} differs by ${differenceDays} days`);
    if (depth < 2) {
      const children = depth === 0 ? reported.antardashas : reported.pratyantardashas;
      compareDasha(path, period.children, children ?? [], depth + 1);
    }
  }
}

for (const testCase of reference) {
  const response = await kundliRoute.request("/kundli?report=full", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(testCase.input),
  });
  if (!response.ok) {
    discrepancies.push(`${testCase.case} returned HTTP ${response.status}`);
    continue;
  }

  const { data } = await response.json();
  const swiss: Record<string, number[]> = testCase.swiss;
  check(data.birth.datetime_utc === testCase.utc, `${testCase.case} UTC conversion`);
  for (const position of [{ id: "Lagna", ...data.lagna }, ...data.grahas]) {
    const { id } = position;
    const label = `${testCase.case} ${id}`;
    const [longitude, speed] = swiss[id]!;
    const difference = angularDistance(position.lon, longitude!);
    maxLongitude[id] = Math.max(maxLongitude[id] ?? 0, difference);
    const sign = Math.floor(longitude! / 30);
    const padaIndex = Math.floor((longitude! * 3) / 10);

    check(difference <= TOLERANCE_DEGREES, `${label} longitude differs by ${difference}°`);
    check(position.signIndex === sign, `${label} D1 sign`);
    check(data.divisionals[id].D9 === padaIndex % 12, `${label} D9 sign`);
    check(position.nakshatraIndex === Math.floor(padaIndex / 4), `${label} nakshatra`);
    check(position.pada === (padaIndex % 4) + 1, `${label} pada`);
    if (id === "Lagna") continue;

    const retrograde = speed! < 0;
    check(position.retrograde === retrograde, `${label} motion`);
    const lagnaSign = Math.floor(swiss.Lagna![0]! / 30);
    check(data.houses[id] === ((sign - lagnaSign + 12) % 12) + 1, `${label} whole-sign house`);
    const orb = COMBUSTION_ORBS[id]?.[retrograde ? 1 : 0];
    if (orb !== undefined) {
      const separation = angularDistance(longitude!, swiss.Sun![0]!);
      check(position.combustion?.combust === (separation <= orb), `${label} combustion`);
    } else {
      check(position.combustion === null, `${label} combustion applicability`);
    }
  }

  const expected = dashaFromReference(Date.parse(testCase.utc), swiss.Moon![0]!);
  compareDasha(testCase.case, expected, data.dasha.mahadashas);
}

console.log(JSON.stringify({
  cases: reference.length,
  maxLongitudeDegrees: maxLongitude,
  maxDashaDifferenceDays: maxDashaDays,
  discrepancies,
}, null, 2));

if (discrepancies.length) process.exitCode = 1;
