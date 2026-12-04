import { expect, test } from "bun:test";
import { allRows } from "../_bmad-output/horoscope/content/bank";
import {
	composeHoroscope,
	type HoroscopePayload,
	type Lang,
	monthlySky,
} from "../backend/src/horoscope/compose";
import {
	generateHoroscopes,
	makePick,
} from "../backend/src/horoscope/generate";
import {
	addDays,
	istDateKey,
	istStartOfDay,
	periodDays,
} from "../backend/src/horoscope/ist";
import { moonForDay } from "../backend/src/horoscope/moon";
import {
	HOROSCOPE_SIGNS,
	PLANET_ATTRIBUTES,
} from "../backend/src/horoscope/rules";
import { snapshotForDay } from "../backend/src/horoscope/score";
import type { LibraryRow } from "../backend/src/horoscope/select";
import {
	payloadTexts,
	validateBatch,
	type ValidationRow,
} from "../backend/src/horoscope/validate";
import { resolveCurrent } from "../backend/src/routes/v1/horoscope";
import { AUDIT_PERIODS, scan } from "./horoscope-audit";

// New Delhi, IST. Published minutes, so compare to the unrounded engine time.
const references = [
	["2026-01-02", "Gemini", "09:25", "09:26"],
	["2026-01-04", "Cancer", "09:42", "09:43"],
	["2026-01-06", "Leo", "12:17", "12:17"],
	["2026-01-08", "Virgo", "18:38", "18:39"],
	["2026-01-11", "Libra", "04:52", "04:52"],
	["2026-01-16", "Sagittarius", "05:47", "05:47"],
	["2026-01-18", "Capricorn", "16:40", "16:41"],
	["2026-01-21", "Aquarius", "01:35", "01:35"],
	["2026-01-23", "Pisces", "08:33", "08:33"],
	["2026-01-25", "Aries", "13:35", "13:35"],
] as const;

const edgeDates = [
	"2026-01-31",
	"2026-03-08",
	"2026-11-01",
	"2026-12-31",
	"2027-01-01",
];
const dates = [...references.map(([date]) => date), ...edgeDates];
const langs = ["en", "hi"] as const;
const bank = new Map<string, LibraryRow[]>();
for (const row of allRows) {
	const key = `${row.slot}|${row.condition}|${row.lang}`;
	const list = bank.get(key) ?? [];
	list.push({ ...row, is_active: true });
	bank.set(key, list);
}

function memoize<T>(read: (key: string) => T) {
	const map = new Map<string, T>();
	return (key: string): T => {
		const saved = map.get(key);
		if (saved !== undefined) return saved;
		const value = read(key);
		map.set(key, value);
		return value;
	};
}

const lunar = memoize(moonForDay);
const snapshot = memoize((date) => snapshotForDay(date, lunar(date)));
const sky = memoize(monthlySky);

test("all signs and tabs across 15 dates have complete bilingual payloads", () => {
	const distinct = new Map<string, ValidationRow[]>();
	const scanInputs = [];
	for (const date of dates) {
		const now = new Date(`${date}T12:00:00+05:30`);
		for (const tab of AUDIT_PERIODS) {
			const { period, dateKey } = resolveCurrent(tab, now);
			const window = `${period}/${dateKey}`;
			let rows = distinct.get(window);
			if (!rows) {
				const { days } = periodDays(period, dateKey);
				const snaps = days.map(snapshot);
				const lunarDays = period === "yearly" ? undefined : days.map(lunar);
				rows = HOROSCOPE_SIGNS.flatMap((sign) =>
					langs.map((lang) => ({
						period,
						dateKey,
						sign,
						lang,
						payload: composeHoroscope({
							period,
							dateKey,
							sign,
							snaps,
							lunarDays,
							sky: period === "monthly" ? sky(dateKey) : undefined,
							ctx: { lang, pick: makePick(bank, dateKey, sign, lang) },
						}),
					})),
				);
				distinct.set(window, rows);
				expect(validateBatch(rows).violations).toEqual([]);
			}
			for (const lang of langs) {
				const signs = rows.filter((row) => row.lang === lang);
				expect(
					new Set(signs.map(({ payload }) => payload.overview.text)).size,
				).toBeGreaterThan(1);
				scanInputs.push({
					period: tab,
					date_key: dateKey,
					lang,
					stale: false,
					signs,
				});
			}
			for (let i = 0; i < rows.length; i += 2) {
				const en = rows[i]!.payload;
				const hi = rows[i + 1]!.payload;
				expect(hi.rating).toBe(en.rating);
				expect(hi.variants).toEqual(en.variants);
				expect(hi.moon).toEqual(en.moon);
				expect(hi.lucky).toEqual(en.lucky);
				expect(en.lucky?.mantra).toEqual(
					PLANET_ATTRIBUTES[en.lucky!.planet].mantra,
				);
				expect(en.range).toEqual(hi.range);
				for (const text of payloadTexts(hi).values())
					expect(text).toMatch(/\p{Script=Devanagari}/u);
				if (period === "daily") {
					expect(en.moon).toBeDefined();
					expect(en.dos?.planet && en.donts?.planet).toBeTruthy();
				}
				if (period === "monthly") {
					expect(
						en.best_days?.some((day) => day.date === en.testing_day?.date),
					).toBe(false);
					expect(en.sky?.every((event) => event.date.startsWith(dateKey))).toBe(
						true,
					);
				}
			}
		}
	}
	expect(scanInputs.flatMap((sample) => sample.signs)).toHaveLength(2160);
	for (const rows of distinct.values()) {
		for (const row of rows) {
			if (row.period !== "monthly") continue;
			const [year, month] = row.dateKey.split("-");
			const yearRow = distinct.get(`yearly/${year}`)?.find(
				(candidate) => candidate.sign === row.sign && candidate.lang === row.lang,
			);
			expect(yearRow?.payload.month_table?.[Number(month) - 1]?.rating).toBe(row.payload.rating);
		}
	}
	console.log(
		"Audit duplicate scan (distinct date windows, fixture library):",
		scan(scanInputs),
	);
}, 45_000);

test("lunar event dates and destination signs match both published January references", () => {
	for (const [date, sign, drik, panchangBodh] of references) {
		const event = lunar(date).changes.find(({ kind }) => kind === "sign");
		expect(event?.en).toBe(sign);
		const at = new Date(event!.at);
		expect(istDateKey(at)).toBe(date);
		const difference = (time: string) =>
			Math.abs(at.getTime() - Date.parse(`${date}T${time}:00+05:30`)) / 1000;
		expect(difference(drik)).toBeLessThan(180);
		expect(difference(panchangBodh)).toBeLessThan(180);
		console.log(
			date,
			sign,
			at.toISOString(),
			Math.round(difference(drik)),
			Math.round(difference(panchangBodh)),
		);
	}
	expect(lunar("2026-01-01").changes.map(({ en }) => en)).toEqual([
		"Rohini",
		"Mrigashira",
	]);
	// Spring and autumn DST changes elsewhere cannot affect the IST publication date.
	for (const date of ["2026-03-08", "2026-11-01", "2027-01-01"]) {
		const midnight = istStartOfDay(date);
		expect(
			resolveCurrent("daily", new Date(midnight.getTime() - 1)).dateKey,
		).toBe(addDays(date, -1));
		expect(resolveCurrent("daily", midnight).dateKey).toBe(date);
	}
});

test("the scheduled generator writes all dated windows through the storage contract", async () => {
	const originalFetch = globalThis.fetch;
	let published: Array<{
		date_key: string;
		period: string;
		lang: Lang;
		sign: string;
		payload: HoroscopePayload;
	}> = [];
	let runLog = false;
	const uniqueLibrary = [
		...new Map(
			allRows.map((row) => [
				`${row.slot}|${row.condition}|${row.lang}|${row.variant_no}`,
				row,
			]),
		).values(),
	];
	try {
		globalThis.fetch = Object.assign(
			async (input: string | URL | Request, init?: RequestInit) => {
				const url = new URL(String(input));
				const table = url.pathname.split("/").at(-1);
				if (table === "horoscope_library") {
					const offset = Number(url.searchParams.get("offset"));
					const limit = Number(url.searchParams.get("limit"));
					return Response.json(uniqueLibrary.slice(offset, offset + limit));
				}
				if (table === "horoscopes" && init?.method === "POST") {
					published = JSON.parse(String(init.body));
				}
				if (table === "horoscope_run_log" && init?.method === "POST")
					runLog = true;
				return Response.json([]);
			},
			{ preconnect: originalFetch.preconnect },
		);
		const result = await generateHoroscopes({
			SUPABASE_URL: "https://local-fixture.invalid",
			SUPABASE_SERVICE_ROLE_KEY: "fixture-service-role",
		});
		expect(result.status).toBe("success");
		expect(result.published).toBe(336);
		expect(runLog).toBe(true);
		const keys = published.map(
			(row) => `${row.period}/${row.date_key}/${row.sign}/${row.lang}`,
		);
		expect(new Set(keys).size).toBe(336);
		for (const { payload, period } of published) {
			expect(payload.lucky).toBeDefined();
			if (period === "daily") expect(payload.moon).toBeDefined();
		}
	} finally {
		globalThis.fetch = originalFetch;
	}
}, 45_000);

test("an unpaired phrase falls back in both languages with the same variant", () => {
	const library = new Map([
		[
			"daily.overview|rating=good|en",
			[
				{
					slot: "daily.overview",
					condition: "rating=good",
					lang: "en",
					variant_no: 1,
					text: "Unpaired",
					is_active: true,
				},
			],
		],
	]);
	const pick = (lang: Lang) =>
		makePick(
			library,
			"2026-12-04",
			"aries",
			lang,
		)("daily.overview", "rating=good", "good");
	const en = pick("en");
	const hi = pick("hi");
	expect(en.source).toBe("fallback");
	expect(hi.source).toBe("fallback");
	expect(en.variantNo).toBe(hi.variantNo);
	expect(hi.text).toMatch(/\p{Script=Devanagari}/u);
});

test("a disallowed outcome guarantee in one language excludes its pair", () => {
	const condition = "rating=good";
	const slot = "daily.overview";
	const row = { slot, condition, variant_no: 1, is_active: true };
	const library = new Map([
		[
			`${slot}|${condition}|en`,
			[{ ...row, lang: "en", text: "Expect guaranteed profits." }],
		],
		[
			`${slot}|${condition}|hi`,
			[{ ...row, lang: "hi", text: "अपनी प्राथमिकताओं पर ध्यान दें।" }],
		],
	]);
	for (const lang of langs) {
		expect(
			makePick(library, "2026-12-04", "aries", lang)(slot, condition, "good")
				.source,
		).toBe("fallback");
	}
});
