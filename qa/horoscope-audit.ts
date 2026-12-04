import type {
	HoroscopePayload,
	HoroscopePeriod,
	Lang,
} from "../backend/src/horoscope/compose";
import { payloadTexts } from "../backend/src/horoscope/validate";

interface Sample {
	period: HoroscopePeriod;
	date_key: string;
	lang: Lang;
	stale: boolean;
	signs: Array<{ sign: string; payload: HoroscopePayload | null }>;
}

export const AUDIT_PERIODS = [
	"yesterday",
	"daily",
	"tomorrow",
	"weekly",
	"monthly",
	"yearly",
] as const;

const normalize = (text: string) =>
	text
		.normalize("NFC")
		.toLowerCase()
		.replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
		.trim();

function trigrams(text: string) {
	const words = text.split(" ");
	return new Set(words.slice(2).map((_, i) => words.slice(i, i + 3).join(" ")));
}

export function scan(samples: Sample[]) {
	const unique = new Map<
		string,
		{ family: string; payload: HoroscopePayload }
	>();
	for (const sample of samples) {
		for (const { sign, payload } of sample.signs) {
			if (!payload) continue;
			const family =
				sample.period === "yesterday" || sample.period === "tomorrow"
					? "daily"
					: sample.period;
			unique.set(`${family}/${sample.date_key}/${sample.lang}/${sign}`, {
				family,
				payload,
			});
		}
	}
	const slots = new Map<
		string,
		Array<{ sign: string; date: string; text: string }>
	>();
	for (const { family, payload } of unique.values()) {
		for (const [slot, text] of payloadTexts(payload)) {
			const key = `${family}/${payload.lang}/${slot}`;
			const entries = slots.get(key) ?? [];
			entries.push({
				sign: payload.sign,
				date: payload.date_key,
				text: normalize(text),
			});
			slots.set(key, entries);
		}
	}
	let compared = 0;
	let exactAcrossSigns = 0;
	let exactAcrossDates = 0;
	let nearOverview = 0;
	let hindiWithoutDevanagari = 0;
	for (const [key, entries] of slots) {
		const overview = key.endsWith("/overview");
		const grams = overview ? entries.map(({ text }) => trigrams(text)) : [];
		if (key.includes("/hi/")) {
			hindiWithoutDevanagari += entries.filter(
				({ text }) => !/\p{Script=Devanagari}/u.test(text),
			).length;
		}
		for (const [i, a] of entries.entries()) {
			for (let j = i + 1; j < entries.length; j++) {
				const b = entries[j]!;
				// Count same-date cross-sign comparisons and same-sign cross-date comparisons.
				if (a.sign !== b.sign && a.date !== b.date) continue;
				compared++;
				if (a.text === b.text) {
					if (a.sign === b.sign) exactAcrossDates++;
					else exactAcrossSigns++;
				} else if (overview) {
					const left = grams[i]!;
					const right = grams[j]!;
					const shared = [...left].filter((gram) => right.has(gram)).length;
					if (shared >= 3 && shared / (left.size + right.size - shared) >= 0.75)
						nearOverview++;
				}
			}
		}
	}
	return {
		readings: unique.size,
		compared,
		exactAcrossSigns,
		exactAcrossDates,
		nearOverview,
		hindiWithoutDevanagari,
	};
}

const cell = (text: unknown) =>
	String(text ?? "—")
		.replaceAll("|", "\\|")
		.replace(/\r?\n/g, " ");

function auditTable(samples: Sample[]) {
	const out = [
		"# Live Horoscope element audit",
		"",
		"Captured from the public API on 4 December 2026 IST. Each row shows English and Hindi values used by the unchanged baseline renderer. Dates attach to the archived capture. Ratings and house values are application conventions.",
		"",
	];
	for (const english of samples.filter(({ lang }) => lang === "en")) {
		const hindi = samples.find(
			({ period, lang }) => period === english.period && lang === "hi",
		);
		for (const { sign, payload: en } of english.signs) {
			const hi = hindi?.signs.find((row) => row.sign === sign)?.payload;
			const period = english.period === "daily" ? "Today" : english.period;
			const daily = ["yesterday", "daily", "tomorrow"].includes(english.period);
			const add = (
				element: string,
				enValue: unknown,
				hiValue: unknown,
				issue = "Present",
			) => {
				out.push(
					`| ${sign} | ${period} | ${element} | ${cell(enValue)} | ${cell(hiValue)} | ${issue} |`,
				);
			};
			out.push(
				`## ${sign} · ${period} · ${english.date_key}`,
				"",
				"| Sign | Period | Element | English | Hindi | Audit result or identified issue |",
				"|---|---|---|---|---|---|",
			);
			const textStatus = (a?: string, b?: string) =>
				!a || !b
					? "Missing reading text"
					: !/\p{Script=Devanagari}/u.test(b)
						? "Hindi output contains no Devanagari"
						: "Present. Baseline can choose different bilingual variants.";
			add(
				"Overview",
				en?.overview.text,
				hi?.overview.text,
				textStatus(en?.overview.text, hi?.overview.text),
			);
			add(
				"Overall rating",
				en?.rating,
				hi?.rating,
				"Qualitative band. No percentage, stars or numeric score.",
			);
			if (en?.range || hi?.range)
				add(
					"Date range",
					en?.range && Object.values(en.range).join(" to "),
					hi?.range && Object.values(hi.range).join(" to "),
				);
			for (const [name, area] of Object.entries(
				en?.areas ?? en?.year_areas ?? {},
			)) {
				const other = (hi?.areas ?? hi?.year_areas)?.[name];
				add(name, area.text, other?.text, textStatus(area.text, other?.text));
				add(`${name} rating`, area.rating, other?.rating, "Qualitative band");
				if (area.rating_basis || other?.rating_basis)
					add(`${name} rating basis`, area.rating_basis, other?.rating_basis);
			}
			add("Travel", null, null, "No standalone section in any period.");
			for (const key of ["thought", "dos", "donts"] as const) {
				add(
					key === "dos"
						? "Do"
						: key === "donts"
							? "Avoid"
							: "Thought of the day",
					en?.[key]?.text,
					hi?.[key]?.text,
					daily
						? textStatus(en?.[key]?.text, hi?.[key]?.text)
						: "Daily family only",
				);
			}
			if (en?.chandrashtama || hi?.chandrashtama)
				add(
					"Chandrashtama",
					en?.chandrashtama,
					hi?.chandrashtama,
					"00:05 IST snapshot can miss part of a day. Longer readings use a today label.",
				);
			const a = en?.lucky;
			const b = hi?.lucky;
			add(
				"Lucky attribution",
				a && `${a.planet} (${a.basis})`,
				b && `${b.planet_hi} (${b.basis})`,
				daily
					? "Sampled planet. Why-line uses today language on adjacent dates."
					: "Baseline uses the opening date even when that planet is unrepresentative of the window.",
			);
			add(
				"Lucky number",
				a?.number,
				b?.number,
				"Consistent with internal mapping. Numerology convention.",
			);
			add(
				"Lucky colours",
				a?.colours.map((v) => v.en).join(", "),
				b?.colours.map((v) => v.hi).join(", "),
				"Internal editorial palette",
			);
			add(
				"Lucky direction",
				a?.direction?.en,
				b?.direction?.hi,
				a?.planet === "Ketu"
					? "Omitted for Ketu by design"
					: "Internal editorial mapping",
			);
			add(
				"Lucky time",
				null,
				null,
				"Requires a location and a chosen timing method.",
			);
			add(
				"Deity",
				a?.deity.en,
				b?.deity.hi,
				"Associated deity. Check separation from graha addressed by the mantra.",
			);
			add(
				"Mantra, Sanskrit",
				a?.mantra.hi,
				b?.mantra.hi,
				"Devanagari seed mantra. See mantra validation list.",
			);
			add(
				"Mantra, romanization",
				a?.mantra.en,
				b?.mantra.en,
				a?.planet === "Rahu"
					? "Breem omits the h in Bhrīṃ."
					: "Romanized Sanskrit",
			);
			add(
				"Mantra name, meaning, count and time",
				null,
				null,
				"Baseline omits these fields. Counts and timing vary by tradition.",
			);
			for (const [i, day] of (en?.best_days ?? []).entries()) {
				const other = hi?.best_days?.[i];
				add(
					`Best day ${i + 1}`,
					`${day.date} ${day.planets_en.join(", ")}`,
					other && `${other.date} ${other.planets_hi.join(", ")}`,
				);
			}
			if (en?.testing_day)
				add(
					"Testing day",
					`${en.testing_day.date} ${en.testing_day.planets_en.join(", ")}`,
					hi?.testing_day &&
						`${hi.testing_day.date} ${hi.testing_day.planets_hi.join(", ")}`,
					"Baseline lists positive drivers even for the least supportive day.",
				);
			for (const [i, event] of (en?.sky ?? []).entries())
				add(
					`Monthly sky ${i + 1}`,
					`${event.date} ${event.en}`,
					`${event.date} ${event.hi}`,
					"Baseline date is the next sample’s date. First/last day can be missed.",
				);
			if (en?.sadesati?.active)
				add(
					"Saturn phase",
					en.sadesati.phases.map((p) => `${p.label} ${p.months_en}`).join(", "),
					hi?.sadesati?.phases
						.map((p) => `${p.label_hi} ${p.months_hi}`)
						.join(", "),
				);
			for (const [i, month] of (en?.month_table ?? []).entries()) {
				const other = hi?.month_table?.[i];
				add(
					`Year table · ${month.month}`,
					`${month.clause} (${month.rating})`,
					other && `${other.clause} (${other.rating})`,
					"Mid-month slow-planet commentary with rating based on daily scores.",
				);
			}
			out.push("");
		}
	}
	return out.join("\n");
}

if (import.meta.main) {
	const [input, output] = process.argv.slice(2);
	if (!input || !output)
		throw new Error("Usage: bun qa/horoscope-audit.ts baseline.json audit.md");
	const samples = (await Bun.file(input).json()) as Sample[];
	await Bun.write(output, auditTable(samples));
	console.log(scan(samples));
}
