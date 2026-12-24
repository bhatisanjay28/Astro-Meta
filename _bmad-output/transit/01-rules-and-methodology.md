# 01 — Planetary Transit (Gochar) Rules & Methodology

**Owner:** Mary (Analyst) · **Phase:** 1 of the staged BMAD workflow · **Status:** DRAFT for owner approval
**Date:** 24 December 2026 · **Applies to:** edition 2027 (launch target), edition 2028 (pre-generated)
**Companion artefacts:** `02-verified-date-set.md` (human-readable dates), `03-verified-transit-dates.json` (machine-readable ledger), `04-content-outline-en-hi.md`, `05-source-register-internal.md`, `06-competitor-structure-analysis.md`, `07-risk-register.md`, `README.md` (approval gate).

> Internal working document. Nothing in this file is public website copy. Source names and URLs live only in `05-source-register-internal.md`. Public pages use plain language and never expose source IDs, verification tolerances, delta figures, third-party names or external links.

---

## 1. Purpose and scope

This document fixes the astronomical definitions, verification standard and Gochar interpretation rules for the yearly **Planetary Transit Centre (Gochar)** section in the Horoscope mega menu (desktop dropdown + mobile accordion, English + Hindi).

Phase 1 (Mary) covers:

1. Research authentic classical and respected modern Gochar sources, separating governing rules from discovery-only leads.
2. Fix rules for house-from-Moon, Vedha, exceptions, Ashtakavarga, retrograde, combustion and nakshatra transits, and the definitions of Sade Sati and Dhaiya.
3. Fix the astronomical settings (ayanamsha, node model, combustion orbs, ingress and station definitions, IST boundaries).
4. Build and verify a two-year date set (2027 and pre-generated 2028): sign ingresses, nakshatra ingresses for slow planets, stations, combustion windows and eclipses — each checked against two independent authoritative ephemeris sources, and eclipses additionally against a published eclipse canon, under explicit documented tolerances.
5. Outline original English + Hindi content for the future pages and the reusable interpretation library.
6. Analyse respected Gochar section structures for patterns and ideas only (no copied wording, tables, layout, images or predictions).
7. Record risks and open decisions for owner approval.

**Not in Phase 1:** application code, frontend edits, Supabase migrations, admin UI, cron jobs, or publishing. Phase 1 writes only under `_bmad-output/transit/`.

---

## 2. Edition, calendar and time conventions

| Item | Rule |
|---|---|
| Edition | A **Gregorian calendar year in India Standard Time (IST, UTC+05:30, no DST)**. |
| 2027 edition window | `[2027-01-01 00:00:00 IST, 2028-01-01 00:00:00 IST)` = `[2026-12-31T18:30:00Z, 2027-12-31T18:30:00Z)` |
| 2028 edition window | `[2028-01-01 00:00:00 IST, 2029-01-01 00:00:00 IST)` = `[2027-12-31T18:30:00Z, 2028-12-31T18:30:00Z)` |
| Boundary ownership | An event belongs to the edition year in which its **IST** instant falls, not UTC. E.g. a station at `2028-01-01 02:00 IST` belongs to 2028 even though UTC is still 31 Dec 2027. |
| Stored vs displayed time | Store UTC instants; render every public date/time in IST with the IST label. Use 24-hour `HH:MM` for exact transit instants to avoid AM/PM ambiguity, e.g. `3 June 2027, 06:02 IST`. |
| Leap years | Year window is computed from the IST calendar (handles 29 February automatically). 2028 is a leap year; no special-casing elsewhere. |
| Rollover recommendation | On **1 December** (IST) each year the default/menu edition advances to the next year (e.g. 1 Dec 2027 → 2028). The previous year stays available as an archive. The data generator must always hold **at least the current edition + two future years** (on 24 Dec 2026: 2027 and 2028 are ready as required; the pipeline extends this to 2029 before Dec 2027). See §9. |
| Year labels | Menu label: EN **“Planetary Transit 2027”**, HI **“ग्रह गोचर 2027”**. Section name: EN **“Planetary Transit Centre (Gochar)”**, HI **“ग्रह गोचर केंद्र”**. Menu position: directly below “All signs & periods” in the Horoscope menu group. Final copy approval in the owner gate (README D-T15). |

---

## 3. Astronomical engine settings

The transit centre uses the **existing production astronomy stack as the single source of truth**, so that dated transits agree with the Kundli and Current Transit Chart on this site. No new ephemeris settings are introduced.

| Setting | Value | Source of truth in repo | Register |
|---|---|---|---|
| Ephemeris (primary) | `SR-01` primary production ephemeris (geocentric apparent positions; package/version in register) | `backend/src/engine/bodies.ts`, `kundli.ts` | SR-01 |
| Zodiac | Sidereal, whole-sign (rāśi = 30° segments) | `backend/src/engine/kundli.ts` (`SIGNS`) | SR-01 |
| Ayanamsha | **Lahiri / Chitrapaksha**, as implemented in the project (not a second formula) | `backend/src/engine/ayanamsha.ts` (`lahiriAyanamsha`) | SR-01 |
| Ayanamsha sample | 1 Jan 2027 00:00 IST = **24.23714°** (project); Sri Lanka/Indian official Lahiri values differ by ~0.003–0.004° | probe | SR-01 vs SR-02 |
| Rahu | **Mean ascending lunar node** (mathematical convention in `SR-11` §47.7; tropical → minus project Lahiri ayanamsha) | `backend/src/engine/nodes.ts` (`rahuSiderealLon`) | SR-01, SR-10, SR-11 |
| Ketu | `Rahu + 180°` | `backend/src/engine/nodes.ts` (`ketuSiderealLon`) | SR-01 |
| Nodes in 2027 | No sign change. Rahu in Capricorn, Ketu in Cancer throughout 2027. | date set | — |
| Nodes in 2028 | **23 June 2028, 23:32 IST**: Rahu Capricorn → Sagittarius (retrograde), Ketu Cancer → Gemini (retrograde). | date set | — |
| Houses | Whole-sign from the natal Moon sign for all public Gochar reading. No Placidus/equal cusps, no ascendant needed. | D17; `wholeSignHouses()` in `kundli.ts` is the house analogy | — |
| Combustion orbs | From `COMBUSTION_ORBS` / `combustionOf()` in `backend/src/engine/kundli.ts`: Moon 12°/12°, Mars 17°/17°, Mercury 14° direct / 12° retrograde, Jupiter 11°/11°, Venus 10° direct / 8° retrograde, Saturn 15°/15° (traditional orb convention in `SR-10`). | `kundli.ts` | SR-01 |
| Public combustion scope | Mars, Mercury, Jupiter, Venus, Saturn. **Moon combustion is excluded from public output** (kept internal only): the Moon is combust for ~2 days every lunar month, which is noise at yearly-planning level. | Phase 1 recommendation | — |
| Eclipse engine | `SR-01` global solar/lunar eclipse search + local solar eclipse search + lunar altitude sampling at 10 Indian reference cities. | probe | SR-01 |
| Eclipse cross-check | Global peak against `SR-02` and the published eclipse canon `SR-03`. Local visibility is computed from geometric altitude > 0° (no refraction), city-centre coordinates, 0 m elevation. | date set | SR-02, SR-03 |

**Important engine match:** `SR-02` was run in sidereal Lahiri mode with the mean node and sidereal speed flags. The project and `SR-02` ayanamsha differ from **+0.00288° on 1 Jan 2027 to +0.00473° on 31 Dec 2028** (project ayanamsha is slightly larger and the gap widens ~0.0013°/year); this explains most slow-planet timing differences in §6. `SR-02` was not substituted for the project engine; it is used only as an independent check. Register identities: `05-source-register-internal.md`.

---

## 4. Event definitions

### 4.1 Sign ingress (rāśi saṅkrānti / gochar)
The first instant the planet's **sidereal geocentric ecliptic longitude** crosses a multiple of 30.000° from the previous sign into the destination sign. The instant is solved in UTC, then rendered in IST. `degree_in_sign` in the data set is normalized to **0°00′ of the destination sign**; a raw probe value of 30° at a retrograde boundary is a rounding artefact, not a 30° position (3 records in 2027 and 2 in 2028 were normalized). The record stores `from`, `to`, `direction` (`direct` / `retrograde`), the exact instant, the nakshatra and pāda at ingress, and the verification check.

- All nine grahas are computed: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu.
- For public display, the non-Moon sign ingresses (55 in 2027; 49 in 2028) are the **major transit table**. The Moon's 160–161 sign ingresses per year are **support data only**: they feed the Moon monthly-cycle explainer and any optional month calendar, never a 160-row table on the main planet page.

### 4.2 Nakshatra ingress
The first instant the sidereal longitude crosses a multiple of `360/27 = 13°20′`. Publicly listed for **slow bodies only**: Jupiter, Saturn, Rahu and Ketu. For fast planets (Sun, Moon, Mars, Mercury, Venus), the nakshatra and pāda at each ingress/station are metadata on the sign-ingress/station record; they are not a standalone event list (volumes: 10 nakshatra ingresses/year for the four slow bodies vs. hundreds for the Moon alone).

### 4.3 Stations (retrograde and direct)
A station is the instant the planet's sidereal **speed changes sign**: direct → retrograde is the **retrograde station** (vakrī); retrograde → direct is the **direct station** (mārgī). Computed by root-finding on longitude around the stationary window, with the station's longitude, sign, degree-in-sign, nakshatra and pāda stored. The Sun and Moon never station; Rahu/Ketu have no direct station in the mean-node model (always retrograde). Venus/Mars/Jupiter/Saturn stations are listed when they occur; Mercury stations three times a year (2027: 3 retrograde + 3 direct; 2028: likewise).

### 4.4 Combustion (astā / combust window)
A planet is combust while its angular separation from the Sun is **≤ its orb** (`combustionOf()`). Orbs depend on the planet's instantaneous motion (direct vs retrograde) and are fixed in §3. The window opens when separation falls to the orb and closes when it rises past the orb (`orb_boundary`). Windows that straddle the edition boundary are kept with:
- actual `start` and `end` instants (needed for context: e.g. Mercury combustion began 7 Dec 2026 and ends 23 Jan 2027);
- `clipped_to_year` and `clipped_start_ist` / `clipped_end_ist` (what the public page shows for that edition);
- `spans_year_start` / `spans_year_end` flags.

No 2027–2028 window contains a same-planet station that changes the orb mid-window (checked during computation). Venus 2028 combustion (27 May–6 Jun 2028, 8° orb) sits wholly inside its retrograde station period (11 May–23 Jun 2028). Mercury windows alternate 14° direct / 12° retrograde consistently with its stations.

### 4.5 Eclipses
The data set stores every solar or lunar eclipse whose **global peak** falls in the edition year (IST): 5 in 2027, 5 in 2028. Each record carries:
- global type (`total` / `annular` / `partial` solar; `penumbral` / `partial` / `total` lunar), global peak instant, greatest-eclipse coordinates, obscuration/phase data;
- `india_visibility_scope` ∈ {`visible_from_india`, `partial_from_india`, `not_visible_from_india`};
- `delhi_visible` and per-city visibility for **10 reference cities** (New Delhi, Mumbai, Kolkata, Chennai, Bengaluru, Guwahati, Ahmedabad, Leh, Port Blair, Kanyakumari) with altitude at peak / maximum altitude; solar visible events also carry local partial-begin, local peak, local partial-end and local area obscuration;
- lunar semidurations (penumbral/partial/total, minutes) to derive global contact times.

**Guardrail:** a globally total or annular solar eclipse is **not** called total/annular from India. In 2027 and 2028 the two solar eclipses that touch India are **partial only** locally:
- **2 Aug 2027** (global total): partial from all 10 reference cities; New Delhi partial 15:53–17:03 IST, local peak 16:29 IST, area obscuration ≈ 0.0819; best reference city Kanyakumari ≈ 0.5285 at 16:59 IST.
- **22 Jul 2028** (global total): visible only from far-south India/Andaman among references (Chennai, Bengaluru, Port Blair, Kanyakumari); New Delhi not visible; best reference Port Blair partial 06:12–07:48 IST, local peak 06:57 IST, area obscuration ≈ 0.1748.

Other eclipse nuances to preserve in content:
- **6 Feb 2027 annular solar** and **26 Jan 2028 annular solar**: not visible from India (local daytime/night geometry; no reference city sees it).
- **21 Feb 2027 penumbral lunar** (peak 04:42 IST): visible from all reference cities (Delhi peak altitude ≈ 28°).
- **18 Jul 2027 penumbral lunar** (peak 21:33 IST): visible from all reference cities but **extremely shallow** (penumbral magnitude 0.0014 in SR-03; penumbral semiduration 12.7 min). Present as a barely perceptible penumbral graze, not a dramatic event.
- **17 Aug 2027 penumbral lunar**: not visible from India (Moon below horizon at peak).
- **12 Jan 2028 partial lunar** (peak 09:43 IST): not visible from India (Moon below horizon).
- **6 Jul 2028 partial lunar** (peak 23:49 IST): visible from all reference cities; umbral magnitude 0.3892.
- **31 Dec 2028 total lunar** (peak 22:22 IST): visible from all reference cities; totality semiduration 36.1 min (≈ 72 min of totality), Delhi peak altitude ≈ 61°, very favourably placed.

### 4.6 Sade Sati and Dhaiya windows
Use the existing definitions in `backend/src/engine/transits.ts`:
- **Sade Sati**: Saturn transiting the **12th, 1st or 2nd sign from the natal Moon sign** (~7.5 years total; ~2.5 years per phase). Phases: **12th = rising (first)**, **1st = peak (second)**, **2nd = setting (third)**.
- **Window boundaries**: start = Saturn's first entry into the 12th-from-Moon sign; end = Saturn's final exit from the 2nd-from-Moon sign. A retrograde excursion outside the trio is **not** a final exit unless Saturn stays outside for more than `FINAL_EXIT_DAYS = 200` days; shorter dips are folded into the running window (e.g. the 2027 Aries→Pisces dip).
- **Dhaiya**: Saturn transiting the **4th or 8th sign from the natal Moon** (`dhaiya_house` 4 or 8 in the engine). Display names: 4th-house Dhaiya (Ardha-ashtama) and 8th-house Dhaiya (Ashtama Shani); Hindi “ढैया” with “अष्टम शनि” for the 8th-house phase (`SATURN_HOUSE_PHASE` in `backend/src/horoscope/rules.ts`). Both use the same ingress-based boundary logic.
- **Known status:** `backend/src/engine/transits.ts` currently returns `verified: false` for Sade Sati. **Owner direction (25 Dec 2026): no Jyotishi review, sign-up, sign-off form, table, gate or function is required for this section.** Leave the existing internal engine flag untouched and never expose it publicly; Gochar Sade Sati/Dhaiya content follows the same bilingual editorial review and publish workflow as every other transit page.

### 4.7 Sign-level Sade Sati / Dhaiya status for 2027–2028 (derived from Saturn sign)
From Saturn's sign alone (no natal chart beyond Moon sign), the 2027–2028 statuses are deterministic; exact phase-switch instants use the Saturn ingress dates in `02-verified-date-set.md`:

| Saturn period (IST) | Sade Sati Moon signs (rising / peak / setting) | Dhaiya Moon signs (4th / 8th) |
|---|---|---|
| 1 Jan 2027 – 3 Jun 2027 (Saturn in Pisces) | **Aries** rising (12th); **Pisces** peak (1st); **Aquarius** setting (2nd) | **Sagittarius** 4th; **Leo** 8th |
| 3 Jun 2027 – 20 Oct 2027 (Saturn in Aries) | **Aries** peak (1st); **Taurus** rising (12th); **Pisces** setting (2nd); **Aquarius** in a temporary gap (Saturn in 3rd from Moon — its running window is folded, not ended) | **Capricorn** 4th; **Virgo** 8th |
| 20 Oct 2027 – 23 Feb 2028 (Saturn back in Pisces; retrograde dip) | **Aries** rising (12th); **Pisces** peak (1st); **Aquarius** setting (2nd); **Taurus** in a temporary gap (its window began 3 Jun 2027 and resumes 23 Feb 2028) | **Sagittarius** 4th; **Leo** 8th |
| 23 Feb 2028 – 31 Dec 2028 and beyond (Saturn in Aries) | **Aries** peak (1st); **Taurus** rising (12th); **Pisces** setting (2nd); **Aquarius** exits Sade Sati on 23 Feb 2028 (final exit from its 2nd-from-Moon sign) | **Capricorn** 4th; **Virgo** 8th |

Notes (verified against `sadeSati()` in the engine on 15 Jan 2027, 15 Apr 2027, 1 Aug 2027, 15 Nov 2027, 1 Mar 2028 and 15 Dec 2028):
- **Aries Moon:** the whole of 2027–2028 is inside the Sade Sati window (rising → peak → rising → peak).
- **Pisces Moon:** continues from before 2027 through 2028 (peak → setting during Jun–Oct 2027 → peak again), its window ending only when Saturn finally leaves Aries for Taurus (outside this date set).
- **Aquarius Moon:** in the setting (third) phase through 2027, with the 3 Jun–20 Oct 2027 Aries pass appearing as a folded gap (`retrograde_gap`), and exits Sade Sati on 23 Feb 2028.
- **Taurus Moon:** window starts 3 Jun 2027 (Saturn enters Aries, 12th from Taurus), pauses during the 20 Oct 2027–23 Feb 2028 dip (`retrograde_gap`), and resumes 23 Feb 2028 with Saturn back in Aries until the window's final exit.
- **Dhaiya:** Sagittarius (4th) and Leo (8th) while Saturn is in Pisces; Capricorn (4th) and Virgo (8th) while Saturn is in Aries. So Sagittarius/Leo hold Dhaiya Jan–Jun 3 2027 and Oct 20 2027–Feb 23 2028; Capricorn/Virgo hold Dhaiya Jun 3–Oct 20 2027 and from Feb 23 2028 onward.
- Other Moon signs (Gemini, Cancer, Libra, Scorpio) have neither Sade Sati nor Dhaiya in 2027–2028.
- Exact window start/end/phase sub-windows must be computed by the shared engine at build time, not hand-typed into pages; the table above is for planning/QA only.

---

## 5. Gochar interpretation rules

### 5.1 Baseline: D17 planetary Gochar layer
The project's approved baseline **D17** applies (see `docs/DECISIONS.md`): the public Moon-sign Gochar reading follows the favourable-house and Vedha table recorded in `backend/src/horoscope/rules.ts`, derived from the classical Gochara rule source `SR-05` (edition/translation note in the register) and summarised below. The transit centre **reuses this exact table** instead of inventing a parallel rule set. Anything the transit centre adds on top (narrative themes, life-area wording) is editorial and must not contradict these classifications.

**Counting rule:** Houses are counted **whole-sign from the reader's natal Moon sign** (Chandra rashi): the Moon sign itself is house 1, the next sign is house 2, and so on. A planet's “house from Moon” on any date is `(planet sign index − natal Moon sign index) mod 12 + 1`. No ascendant, no partial-house cusps, no degree-based house division.

**Favourable houses (`FAVORABLE_HOUSES` in `rules.ts`):**

| Planet | Favourable houses from natal Moon | Hindi name |
|---|---|---|
| Sun | 3, 6, 10, 11 | सूर्य |
| Moon | 1, 3, 6, 7, 10, 11 | चंद्र |
| Mars | 3, 6, 11 | मंगल |
| Mercury | 2, 4, 6, 8, 10, 11 | बुध |
| Jupiter | 2, 5, 7, 9, 11 | गुरु |
| Venus | 1, 2, 3, 4, 5, 8, 9, 11, 12 | शुक्र |
| Saturn | 3, 6, 11 | शनि |
| Rahu | 3, 6, 10, 11 (Sun's favourable houses for the mean nodes) | राहु |
| Ketu | 3, 6, 10, 11 (same convention) | केतु |

**Vedha (obstruction) pairs (`VEDHA_PAIRS` in `rules.ts`) — favourable house → obstruction house:**

| Planet | Pairs (favourable → obstruction) |
|---|---|
| Sun | 3↔9, 6↔12, 10↔4, 11↔5 |
| Moon | 1↔5, 3↔9, 6↔12, 7↔2, 10↔4, 11↔8 |
| Mars | 3↔12, 6↔9, 11↔5 |
| Mercury | 2↔5, 4↔3, 6↔9, 8↔1, 10↔8, 11↔12 |
| Jupiter | 2↔12, 5↔4, 7↔3, 9↔10, 11↔8 |
| Venus | 1↔8, 2↔7, 3↔1, 4↔10, 5↔9, 8↔5, 9↔11, 11↔3, 12↔6 |
| Saturn | 3↔12, 6↔9, 11↔5 |
| Rahu / Ketu | no Vedha pairs in this edition (node Vedha excluded — see below) |

**Vedha exemptions (`NEVER_OBSTRUCT`):** Sun ↔ Saturn and Moon ↔ Mercury **never obstruct each other** (e.g. Saturn in a Sun-favourable obstruction house does not cancel the Sun's good transit; the reverse also holds).

**Decision rules:**
1. A favourable-house transit is **supportive** when its Vedha house is not occupied by the obstructing planet at that time.
2. If the obstruction condition is met by a planet that is not exempt, the favourable result is **blocked** and becomes **neutral** — not malefic. It is never turned into a bad result.
3. A transit in a non-favourable house is **challenging / mixed** for that life area unless the specific house has its own positive theme; editorial wording must be balanced and non-fatalistic (avoid fear framing).
4. **Node Vedha is outside this edition** (nodes have empty Vedha maps). Nodes simply take the Sun's favourable houses.
5. **Rahu/Ketu** are not given separate “benefic/malefic” overrides; their house results follow the same table + editorial themes.

**How the static and dynamic layers combine (recommended presentation):**
- Static planet-in-sign / planet-in-house reading on the generic Moon-sign pages states the inherent house quality from the table above and adds the editorial theme.
- **Vedha is a time-dependent sky condition** (it needs to know where the obstructing planet is transiting on the same date). Where the site makes a **dated** claim or shows a “current status”, compute Vedha live with the shared transit engine using D17's table and exemptions; when a favourable transit is blocked, show the neutral badge/label.
- For generic “what does Jupiter in your 9th house mean in 2027” copy, describe the inherent house quality and add one plain line that another transiting planet in the Vedha house (or a retrograde/exaltation condition) can moderate it; do not hard-code a permanent Vedha claim without a date.
- The public labels should be a 3-step plain-language scale, e.g. **Supportive / Neutral / Challenging** (HI: सहायक / तटस्थ / चुनौतीपूर्ण) or the site's existing rating vocabulary where reused. Do **not** show a numeric score for the transit centre unless D17's Rashiphal scoring is reused later; the transit centre is descriptive, not a score.

### 5.2 Ashtakavarga — excluded from generic public pages
Bindu-based transit amplification (ashtakavarga / bindu Gochar; classical context leads `SR-08`/`SR-09`) requires a **personal natal chart's** BAV/SAV bindus. Generic Moon-sign transit pages have no such bindus. Therefore:
- **Ashtakavarga is excluded** from the 2027–2028 generic public transit content, FA/structure and date set.
- A future personal-chart layer may add bindu-based transit strength for logged-in/customer charts once the engine and consent model exist; it is out of scope for this release.
- Do not state “this transit is strong/weak in your Ashtakavarga” anywhere in generic copy.

### 5.3 Retrograde and combustion treatment
- **Retrograde**: shown as a dated fact (station dates, sign re-entries, direction) and woven into interpretation qualitatively — review, revisit, internalise, delayed/repeated lessons, second passes through the same sign/house. No numeric modifiers, no automatic “bad” label; follow D17 (“Retrogrades and Saturn phases inform interpretation without numeric modifiers”).
- **Combustion**: shown as a dated public window for Mars, Mercury, Jupiter, Venus and Saturn. Interpretive framing (editorial recommendation): the planet's outward expression is described as **“close to the Sun / combust — its usual themes become more internal, reflective or easily overshadowed; a time for steady review rather than forceful launches.”** No numeric modifier and no fatalistic claims. **Moon combustion is internal only.**
- Where a planet is both combust and retrograde (e.g. Venus in 2028, Mercury windows inside retrograde periods), the public page may note both tags; interpretation overlaps qualitatively.

### 5.4 Nakshatra transits
- Public nakshatra ingress dates are listed only for **Jupiter, Saturn, Rahu and Ketu** (the slow-moving bodies), with nakshatra names and padas (EN + HI names from `backend/src/engine/names.ts` / `NAKSHATRAS`).
- For the Sun, Moon, Mars, Mercury and Venus, nakshatra/pada is shown only as **metadata** at sign ingress or station (e.g. “enters Aries in Ashwini pada 1”).
- Editorial meaning for nakshatra transits: use an original, reusable 27-entry nakshatra transit library (EN/HI) for the slow planet's ingress and for the “current nakshatra” block. No nakshatra muhurta/attack claims.
- The **Moon nakshatra** (daily) is out of scope for this yearly module; it belongs to the daily Panchang/horoscope surfaces.

### 5.5 Planet-specific presentation rules
| Planet | In public yearly module? | Notes |
|---|---|---|
| Sun | Yes | 12 sign ingresses (Sankranti months), no stations, no combustion (it is the reference body). Gives the year's month-by-month solar backdrop. |
| Moon | Yes — **monthly-cycle overview**, not 160-row list | Explains the ~2.3-day-per-sign lunar cycle, how to use it with the natal Moon, and its role as the reference for counting houses. Sign ingress data and combustion kept as support/internal only. No standalone Moon public combustion windows. |
| Mars | Yes | Sign ingresses, retrograde station/direct, combustion window (17°). 2027 has Mars retrograde in Leo/Cancer Jan–Apr; 2028 Mars direct all year. |
| Mercury | Yes | Sign ingresses, 3 retrograde cycles (6 stations), combustion windows alternating 14°/12° orbs. Dated practical guidance rather than over-long sign-by-sign predictions. |
| Jupiter | Yes | Slow transit anchor of the year: 3 sign ingresses in 2027 (Leo→Cancer retrograde 25 Jan; Cancer→Leo direct 26 Jun; Leo→Virgo 26 Nov), 4 nakshatra ingresses, 11-day combustion, direct station in Cancer (13 Apr). |
| Venus | Yes | 2027: 15 sign ingresses, no stations, ~10-week combustion (Jul–Sep). 2028: Venus retrograde in Taurus (11 May–23 Jun) with combustion inside it; far fewer sign ingresses. |
| Saturn | Yes | 2027: Pisces→Aries (3 Jun) and back to Pisces (20 Oct retrograde); retrograde 9 Aug–24 Dec; 3 nakshatra ingresses; combustion Mar–Apr. Drives Sade Sati/Dhaiya. |
| Rahu | Yes | Mean node, always retrograde. 2027 in Capricorn until 23 Jun 2028 → Sagittarius; nakshatra ingresses. No station or combustion. |
| Ketu | Yes | Mirror of Rahu (Cancer→Gemini on 23 Jun 2028); nakshatra ingresses. |

### 5.6 Editorial guardrails (for Phase 3 content library)
- Original wording only; no sentence, table, heading, illustration or prediction copied from any other site or book translation. Classical texts govern **rules**, not reusable prose.
- No external names, URLs, links, scripts, embeds, trackers, third-party fonts or images in content or code. All illustrations are original inline SVG drawn by us. The source register and this research workspace are never published.
- **No “verified” wording** in public copy, titles, metadata or structured data (D18). The word “verified” may appear only in internal verification artefacts. Public wording: “dates calculated for IST with the same calculation engine as our Kundli and Transit Chart”.
- Avoid absolute/fear-based predictions: no death, disease, ruin, accident or guaranteed gain claims; no medical, legal, financial, pregnancy or investment advice. Use “may / tends to / a good time to consider…” language.
- Sade Sati, Dhaiya, retrogrades, combustion and eclipses must be framed constructively and non-fatalistically; eclipses carry the local-visibility caveat.
- Bilingual parity: every public string has an EN and HI twin derived from the same data; language switch keeps the same edition, planet/sign page and anchor.
- Accessibility: any timeline/table has a text alternative; colour is not the sole carrier of favourable/neutral/challenging state.

---

## 6. Verification methodology and results

### 6.1 Policy
- **Primary engine** = `SR-01` (production project engine: primary ephemeris + project Lahiri + mean node + `combustionOf` orbs).
- **Independent cross-check** = `SR-02` (independent ephemeris in sidereal Lahiri mode, mean node, speed flag) computed from scratch with separate root-finding code inside the probe; not the project functions.
- **Eclipses** are checked at global peak against `SR-02` **and** `SR-03` (published eclipse canon). Local visibility is a separate geometric check at 10 Indian cities, not a source agreement test.
- **Delta definition:** `delta_seconds = independent source instant − project instant` (signed; positive = independent source is later). The pass test is `|delta_seconds| ≤ tolerance_seconds`. Both signs are stored so a reviewer can see direction, not just magnitude.
- Every event record in `03-verified-transit-dates.json` has `checks[]` with `source_id`, signed `delta_seconds`, `tolerance_seconds`, `pass`, and optional note; `verified` is `checks.every(pass)`. The top-level `verification_summary` rolls up counts.
- No event is published if any of its checks fails or if a required check is missing. The generator must fail closed (block draft/publish and alert admin).

### 6.2 Tolerance table (seconds)
Tolerances account for the documented project ↔ `SR-02` ayanamsha difference (~0.003–0.004°, ≈0.25′ of arc) and the sensitivity of ingress timing to each body's speed. They are **verification tolerances only**, never public accuracy claims.

| Category | Tolerance | Rationale |
|---|---|---|
| Sign ingress — Moon | 600 s (10 min) | Fastest body (~13°/day); 0.25′ ayanamsha ≈ ~28 s; generous cap for boundary rounding. |
| Sign ingress — Sun | 900 s (15 min) | ~1°/day; 0.25′ ≈ ~6 min. |
| Sign ingress — Mercury, Venus | 1,800 s (30 min) | 1–1.5°/day; retrograde slows Mercury/Venus near stations. |
| Sign ingress — Mars | 3,600 s (1 h) | ~0.5°/day direct; much slower near retrograde station (2027 Mars retrograde ingress). |
| Sign ingress — Jupiter | 7,200 s (2 h) | ~5°/month; 0.25′ ≈ ~1.5–3 h depending on speed. |
| Sign ingress — Saturn, Rahu, Ketu | 14,400 s (4 h) | Slowest bodies; 0.25′ ayanamsha ≈ 5–7 h at slow speeds; mean-node model identical in both engines. |
| Nakshatra ingress — Jupiter | 5,400 s (1.5 h) | Same physics, shorter segment. |
| Nakshatra ingress — Saturn | 14,400 s (4 h) | Same. |
| Nakshatra ingress — Rahu/Ketu | 10,800 s (3 h) | Nodes move ~3′/day; ayanamsha difference dominates. |
| Stations (retrograde / direct) | 1,800 s (30 min) | Station found by longitude root/speed sign change; ephemeris differences shift time modestly. |
| Combustion window boundaries (start/end) | 1,800 s (30 min) | Orb boundary crossing; separation changes fastest for Moon/Mercury, slow for outer planets. |
| Eclipse global peak | 180 s (3 min) against **each** of SR-02 and SR-03 | Published canon and ephemeris agree well within 2 min; SR-03 catalog times run ~72–82 s later than SR-01 consistently (rounding/model offset). |

### 6.3 Headline results
**523 events, 579 checks, all pass.** (Counts include Moon support data and internal Moon combustion; public-facing event counts are smaller — see §6.4.)

| Edition | Category | Events | Checks | Checks pass | Max abs delta | Largest delta event |
|---|---|---|---|---|---|---|
| 2027 | Sign ingresses (all 9 bodies; Moon support-only) | 215 | 215 | 215/215 | 3154.2 s (52.6 min) | Saturn Aries→Pisces retrograde, 20 Oct 2027 |
| 2027 | Nakshatra ingresses (Jupiter, Saturn, Rahu, Ketu) | 10 | 10 | 10/10 | 6237.6 s (1 h 44 min) | Ketu Ashlesha→Pushya, 14 Aug 2027 |
| 2027 | Stations | 11 | 11 | 11/11 | 328.6 s (5.5 min) | Saturn retrograde, 9 Aug 2027 |
| 2027 | Public combustion windows | 10 | 20 | 20/20 | 258.1 s (4.3 min) | Saturn window boundaries, Mar–Apr 2027 |
| 2027 | Moon combustion (internal only) | 13 | 26 | 26/26 | 10.1 s | — |
| 2027 | Eclipses | 5 | 10 | 10/10 | SR-02 8.7 s; SR-03 81.9 s | SR-02: 21 Feb 2027; SR-03: 21 Feb 2027 |
| 2028 | Sign ingresses (all 9 bodies; Moon support-only) | 210 | 210 | 210/210 | 7016.7 s (1 h 57 min) | Rahu & Ketu retrograde sign change, 23 Jun 2028 |
| 2028 | Nakshatra ingresses | 10 | 10 | 10/10 | 7480.8 s (2 h 05 min) | Ketu Punarvasu→Ardra, 29 Dec 2028 |
| 2028 | Stations | 11 | 11 | 11/11 | 218.5 s (3.6 min) | Mercury retrograde, 21 May 2028 |
| 2028 | Public combustion windows | 11 | 22 | 22/22 | 225.4 s (3.8 min) | Saturn window start, 3 Apr 2028 |
| 2028 | Moon combustion (internal only) | 12 | 24 | 24/24 | 11.0 s | — |
| 2028 | Eclipses | 5 | 10 | 10/10 | SR-02 13.2 s; SR-03 80.5 s | SR-02: 31 Dec 2028; SR-03: 6 Jul 2028 |

Interpretation of the larger deltas:
- **Saturn 2027-06-03 / 2027-10-20:** project 06:02:53 / 06:19:34 IST, SR-02 05:28:14 / 07:12:08 IST (deltas −2079.7 s and +3154.2 s). Saturn's geocentric speed there is roughly +0.10°/day and −0.08°/day, so the ~0.0030–0.0033° ayanamsha gap alone corresponds to ~44 and ~60 minutes; the observed deltas are ~35 and ~53 minutes (the remaining difference comes from planetary perturbation differences between the two theories/nutation handling). This is well inside the 4 h tolerance and consistent with the spread already present in the project's Saturn ingress fixture (2022–2030).
- **Rahu/Ketu 2028-06-23 (7016.7 s ≈ 1 h 57 min):** mean nodes move ≈ 0.053°/day; the ~0.0043° ayanamsha gap gives ≈ 1 h 57 min, matching the observed delta almost exactly. Both engines use mean nodes, so this is purely an ayanamsha difference.
- **Nakshatra boundary deltas** for nodes (up to ~2 h) follow the same mechanism; Jupiter/Saturn nakshatra deltas are dominated by ayanamsha too.
- **SR-03 eclipse offsets (≤ 81.9 s):** consistently positive (canon later than our engine), well inside the 180 s tolerance; the two independent eclipse checks bracket the primary instant.
- **Ayanamsha sanity check:** project minus `SR-02` ayanamsha is +0.00288° on 1 Jan 2027, +0.00303° on 3 Jun 2027, +0.00334° on 20 Oct 2027, +0.00407° on 1 Jan 2028, +0.00435° on 23 Jun 2028 and +0.00473° on 31 Dec 2028. The sign and growth of the ayanamsha gap match the direction and size of the timing deltas above.

### 6.4 Public event counts (what the reader will actually see)
| Edition | Non-Moon sign ingresses | Slow-planet nakshatra ingresses | Stations | Public combustion windows | Eclipses (visible from India / partial from India / not visible) |
|---|---|---|---|---|---|
| 2027 | 55 (Sun 12, Mars 7, Mercury 16, Venus 15, Jupiter 3, Saturn 2) | 10 (Jupiter 4, Saturn 3, Rahu 2, Ketu 1) | 11 | 10 | 5 (3 / 1 of them partial solar / 2) |
| 2028 | 49 (Sun 12, Mars 8, Mercury 13, Venus 10, Jupiter 3, Saturn 1, Rahu 1, Ketu 1) | 10 (Jupiter 4, Saturn 3, Rahu 1, Ketu 2) | 11 | 11 | 5 (3 / 1 of them partial solar / 2) |

Eclipse visibility split: 2027 — visible lunar 21 Feb, visible lunar 18 Jul (very shallow), partial solar 2 Aug; not visible: annular solar 6 Feb, penumbral lunar 17 Aug. 2028 — visible partial lunar 6 Jul, partial solar 22 Jul (far-south only), total lunar 31 Dec; not visible: partial lunar 12 Jan, annular solar 26 Jan.

### 6.5 Precedent and fixtures already in the repo
- `backend/test/fixtures/saturn-ingress-reference.json` (2022–2030 Saturn ingress reference dates) and `backend/test/sade-sati-reference.test.ts` already encode the project's Saturn ingress tolerance approach (`SR-02` vs reference within 1 h; published tables vs `SR-02` within 5 h) and Sade Sati cycle fixtures. Our 2027–2028 Saturn ingresses are consistent with that precedent: 3 Jun 2027 06:02:53 IST; 20 Oct 2027 06:19:34 IST; 23 Feb 2028 19:58 IST.
- `backend/src/engine/transits.ts` Sade Sati window/phase definitions + `FINAL_EXIT_DAYS = 200` are reused unchanged. Phase 1 did not modify engine code.

### 6.6 Reproducibility
1. The computation probe lives outside the repo in the research workspace (`compute-events.ts`, run with `bun`), importing the production engine via absolute `file:///` path plus the independent `SR-02` library and the `SR-03` eclipse catalogs (package names, versions and catalog identities are in `05-source-register-internal.md`).
2. `transform-final.ts` normalizes boundary degrees, adds stable IDs (`ING-YYYY-NNN`, `NAK-…`, `STA-…`, `CBT-…`, `CBX-…`, `ECL-…`), clipping conveniences, counts and roll-ups, and writes `03-verified-transit-dates.json`.
3. Phase 5 will port the computation into the backend as a deterministic, tested generator with the same event IDs (so old IDs remain stable across re-runs) and the same verification policy. The temp probe is not runtime code and is not deployed.

---

## 7. Why published transit dates differ (original explainer for internal use and public FAQ seed)

Different panchangs, apps and websites publish slightly different dates/times for the same transit. That is expected and is not, by itself, evidence of an error. The main reasons:

1. **Ayanamsha (sidereal zero point):** Lahiri/Chitrapaksha, Raman, Krishnamurti and other sidereal options differ by tenths of a degree; a difference of 0.01° shifts a slow planet's sign entry by hours and a fast planet's by minutes. Even two Lahiri implementations differ slightly due to the ayanamsha model/epoch and nutation handling.
2. **Node model:** mean node vs true (osculating) node. Rahu/Ketu differ by up to ~1.5° between the two models, which can shift a sign or nakshatra change by days. This project uses the **mean node** throughout.
3. **Ephemeris:** different ephemeris theories and numerical models differ by tiny amounts for planets; for the Moon (topocentric vs geocentric, parallax) and near-station bodies these translate into minutes.
4. **Reference frame details:** apparent vs geometric/astrometric positions, nutation/aberration, sidereal time conventions and the exact definition of “ingress” (0°00′00″ boundary crossing vs “planet is listed in the new sign in the daily table”).
5. **Topocentric vs geocentric:** mainly affects the Moon (parallax up to ~1°); all our transit times are **geocentric**.
6. **Time zone and rounding:** UTC vs IST conversion, publishing only a date instead of an instant, rounding to the nearest minute or hour, or an event near midnight IST landing on the previous/next date. This site uses **exact IST instants**.
7. **Combustion definitions:** different classical/regional orbs (and direct vs retrograde variations) or including/excluding the Moon. This site fixes the `kundli.ts` orb table and excludes Moon from public combustion events.
8. **Station definition:** speed zero crossing solved with different numerical cadence/interpolation, and whether the date shown is the station moment or the whole retrograde loop.
9. **Eclipses:** global greatest-eclipse time vs local city maximum, and visibility criteria (geometric horizon vs refraction, sunrise/sunset cutoff). A globally total solar eclipse can be only partial, or invisible, from India. Our eclipse records separate global peak from 10-city local visibility.

**Public-facing version (to be written in Phase 3):** explain that our dates come from the same engine as our Kundli and Transit Chart, use Lahiri ayanamsha and the mean node, are given in IST, and that small differences from other published tables are usually ayanamsha/node/rounding choices. **Do not** name or link any competing site or source; no “verified” wording.

---

## 8. Automation, editorial review and rollover requirements (recommendations for Phase 2/5)

These are Phase 1 recommendations for the architecture phase; no code or schema exists yet.

1. **One generation engine in the backend:** expose reusable TS functions for sign ingress, nakshatra ingress, stations, combustion windows, eclipses, and Sade Sati/Dhaiya windows; reuse the production engine (no second ephemeris in the browser). Generated JSON should be deterministic for a fixed engine version/inputs.
2. **Scheduled generation:** add a Cloudflare Cron trigger (existing `backend/wrangler.jsonc` has `"50 0 * * *"` and `"*/15 * * * *"`; add a dedicated schedule, e.g. monthly/weekly during the window, plus a check near rollover) that:
   - ensures the **next two future editions** exist as draft data (target: on 24 Dec 2026, 2027 published + 2028 pre-generated; extend 2029 by mid-2027);
   - is **idempotent** (unique key on `edition_year + event_id + engine_version`; upsert, no duplicates; re-running produces no change other than timestamps/audit);
   - **logs every run** (start/end, counts, pass/fail, engine version, duration);
   - sends an **email alert** via the existing `SEND_EMAIL` binding to the admin when (a) a new draft is ready for review, (b) any verification check fails, (c) a run errors, or (d) the next-year draft is missing when the rollover window approaches. Existing `ALERT_EMAIL_TO` config precedent is already in the backend.
3. **Storage (proposed for Phase 2):** Supabase tables for (a) transit editions (year, status `draft|in_review|published|archived`, published_at, generated_at, engine_version, rollover_at), (b) computed events (with checks/verification ledger kept **server-side only**), (c) content blocks / translation rows (EN+HI keyed by library key and edition), (d) admin audit log (who/when/what changed, date overrides with reason), (e) generation runs. Do not copy anything before backing up Supabase per owner instruction; no migrations in Phase 1.
4. **Editorial workflow:** generated template draft ? admin review queue ? bilingual editor edits (EN & HI side-by-side, parity check) ? admin approval ? publish. There is **no Jyotishi sign-off step or function** for Sade Sati/Dhaiya or any other Gochar content. Only `published` editions are readable by the public API; drafts/archived states are enforced server-side.
5. **Date overrides:** admin may override a displayed date/time (with mandatory reason); overrides are stored separately from engine output, flagged, shown in the admin audit trail, never silently change the verified ledger. Public pages use override if present. If a future engine re-run conflicts with an override, alert the admin.
6. **Rollover logic:** server decides the default edition using an IST “now” and the configured rollover (recommended **1 December 00:00 IST**). `GET /api/transit/current` returns e.g. `{ edition: 2028, archive: [2027, ...] }`. Menu label is generated from the current/default edition; archived years stay routable. The rollover must be seamless: on 1 Dec 2027, `/gochar/` (and `/hi/gochar/`) show 2028 with a 2027 archive link; no deploy required, no stale menu labels. Default-edition tests cover just-before/just-after rollover IST midnight and year boundary.
7. **Missing-data behaviour:** if the next edition is absent at rollover, keep serving the last published edition, mark the site state degraded and alert admin; never publish an empty/half-generated year.
8. **Caching / performance:** pre-render or cache public edition JSON at build/edge; the public payload must exclude verification checks, source IDs, tolerances and internal Moon data. Keep the JSON small (public 2027 events ≈ 55+10+11+10+5 = 91 rows before prose) and lazy-load sign/planet detail; all pages still work without client JS.
9. **Annual content regeneration:** the year overview, planet summaries and month-by-month sign pages are **template-generated drafts from data + approved EN/HI library**, always flagged `draft` for human editorial review before publishing. Never auto-publish generated prose.
10. **Monitoring & tests:** unit tests for each event definition, boundary tests (event at 29 Feb, 31 Dec 23:59 IST, rollover date, leap year 2028), idempotency test, failed-source blocks publish test, parity test (EN/HI key counts), forbidden-content lint (no URLs/#3rd-party names/“verified” in public strings). Existing SEO release gate (`bun run check:seo`) applies to the frontend phase.

---

## 9. Decisions and traceability

### 9.1 Decisions adopted from existing project records (no new approval needed)
- **D17** (owner-approved): `SR-05` (classical Gochara rule source, ch. 26) favourable houses + Vedha pairs/exemptions for seven planets; Sun's favourable houses for mean nodes; node Vedha outside edition; blocked favourable = neutral; no numeric modifiers for retrograde/Saturn phases; Moon-sign Gochar table as the one source.
- **D18**: no “verified” wording in public/structured data; trailing-slash internal routes; sitemap rules; title/brand policy; trailing-slash/hreflang parity through the existing `/hi` mechanism.
- **D19** (scope note): icons use the project's existing inline icon set; the transit centre's own illustrations must be original inline SVG, no icon library added.
- **Owner brief (this task):** yearly self-updating Gochar section; menu item below “All signs & periods”; 2027 now + 2028 pre-generated; all dates in IST; internal-only sources; own engine; original EN+HI content; no external links/names/APIs/scripts/embeds/images; staged approvals.

### 9.2 Proposed decisions for owner approval (also listed in `README.md`)
| ID | Decision | Recommendation |
|---|---|---|
| D-T01 | Edition = Gregorian calendar year in IST; 2027 + 2028 date sets as delivered | Approve |
| D-T02 | Rollover to next edition on **1 December** IST; previous years archived and routable | Approve |
| D-T03 | Reuse production engine settings (`SR-01` primary engine stack, Lahiri, mean node, whole-sign, `kundli.ts` combustion orbs) as the only source; no new settings | Approve |
| D-T04 | Gochar reading uses D17 table from Moon; public 3-step labels Supportive / Neutral / Challenging; dynamic Vedha where dated claims are made, static guideline on generic pages | Approve wording & approach |
| D-T05 | Ashtakavarga excluded from generic public pages | Approve |
| D-T06 | Combustion: public windows for Mars, Mercury, Jupiter, Venus, Saturn; Moon internal only; qualitative framing, no numeric modifier | Approve |
| D-T07 | Nakshatra ingresses publicly listed only for Jupiter, Saturn, Rahu, Ketu; nakshatra/pada for others shown as ingress/station metadata | Approve |
| D-T08 | Moon planet page is a monthly-cycle overview; the 160/161 Moon sign ingresses are support data, not a public list | Approve (decide if an optional month-by-month Moon sign calendar is wanted) |
| D-T09 | Sade Sati = 12th/1st/2nd from Moon with 200-day dip folding; Dhaiya = 4th/8th from Moon; statuses by Moon sign as ?4.7; no Jyotishi sign-off process or function | Approved 25 Dec 2026 (no Jyotishi sign-off) |
| D-T10 | Eclipse presentation always includes local India visibility and never upgrades a partial local view to total/annular; 18 Jul 2027 noted as barely perceptible | Approve |
| D-T11 | Verification policy: two independent ephemeris sources for every dated event (eclipses also against published canon); event fails closed if any check fails or is missing; tolerances as §6.2 | Approve |
| D-T12 | Workflow: cron generation → draft in Supabase → admin/editor bilingual review → publish; email alert on ready/failure/missing next-year; date override with audit trail | Approve (Phase 2 details) |
| D-T13 | Public copy and data carry no source names/URLs, no verification wording, no external requests; internal `_bmad-output/transit` is never shipped | Confirm |
| D-T14 | Life-area lenses for the 12 Moon-sign pages: Career & Work; Business & Money; Love & Marriage; Family & Home; Health & Energy; Education & Learning; Children & Creativity; Inner Life & Practice (see `04-content-outline-en-hi.md`) | Approve / adjust |
| D-T15 | Menu & section labels: EN “Planetary Transit 2027” / “Planetary Transit Centre (Gochar)”; HI “ग्रह गोचर 2027” / “ग्रह गोचर केंद्र”; placed directly under “All signs & periods” in the Horoscope group | Approve |
| D-T16 | Route namespace `/gochar/` (EN) + `/hi/gochar/` (HI), with `/gochar/<year>/…`; archived years keep their URLs and show an archive banner | Approve in Phase 2 if not now |

### 9.3 Traceability to source register
- Classical rules: **SR-05** (governing favourable-house + Vedha rule source, ch. 26), **SR-06** (Gochara / Aṣṭakavarga context, ch. 75–76), **SR-07** (Gochara context, ch. 104), **SR-08** (house-results/bindu context), **SR-09** (context lead, not directly inspected), **SR-10** (combustion-orb tradition). Identities/editions are in `05-source-register-internal.md`.
- Modern calculation references: **SR-01** (production primary engine), **SR-02** (independent ephemeris cross-check), **SR-03** (published eclipse canon), **SR-11** (mean-node mathematical reference), **SR-04** (existing project Saturn-ingress fixture).
- Discovery-only competitor/blog leads: **C-01…C-08** in the same internal register; never cited as authority, never named publicly, no content copied.

---

*End of `01-rules-and-methodology.md`. Next gate: owner approval → Phase 2 (John/Winston plan & architecture).*
