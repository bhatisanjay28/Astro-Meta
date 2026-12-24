# 02 — Verified Gochar Date Set (2027 live, 2028 pre-generated)

**Owner:** Mary (Analyst) · **Status:** DRAFT for owner approval · **Date:** 24 December 2026
**Machine-readable source of truth for this summary:** `03-verified-transit-dates.json` (stable IDs, full checks, local city details, exact IST/UTC instants).
**Source IDs (`SR-xx`)** map to `05-source-register-internal.md`; source names/URLs must never reach public content or code.

> **Internal document.** All times are **IST (UTC+05:30, no DST)**. Edition window = Gregorian year in IST. Verification tolerance/delta details are for internal QA only and must not appear on the website (D18: no “verified” wording publicly).
> **Verification:** 523 events, 579 checks, **all pass** (2027: 264 events; 2028: 259 events). Every dated event was computed with `SR-01` (production engine) and independently cross-checked with `SR-02` (independent ephemeris, Lahiri sidereal mode, mean node); every eclipse was additionally checked at global peak with `SR-03` (published canon). Full policy: `01-rules-and-methodology.md` §6.
> **Reading the tables:** date/time cells show the **HH:MM** portion (or HH:MM:SS for eclipses) of the exact IST instant; full seconds and UTC instants are in `03-verified-transit-dates.json`.

**Verification roll-up (max |delta| in seconds; tolerance in brackets):**

| Category | 2027 events / checks / max | 2028 events / checks / max |
|---|---|---|
| Sign ingresses (all bodies incl. Moon support) | 215 / 215 / 3154.2 s (tol ≤ 14400) | 210 / 210 / 7016.7 s (tol ≤ 14400) |
| Nakshatra ingresses (Jupiter, Saturn, Rahu, Ketu) | 10 / 10 / 6237.6 s (tol ≤ 14400) | 10 / 10 / 7480.8 s (tol ≤ 14400) |
| Stations | 11 / 11 / 328.6 s (tol 1800) | 11 / 11 / 218.5 s (tol 1800) |
| Public combustion windows | 10 / 20 / 258.1 s (tol 1800) | 11 / 22 / 225.4 s (tol 1800) |
| Moon combustion (internal only) | 13 / 26 / 10.1 s (tol 1800) | 12 / 24 / 11.0 s (tol 1800) |
| Eclipses (SR-02 / SR-03) | 5 / 10 / 8.7 s / 81.9 s (tol 180 each) | 5 / 10 / 13.2 s / 80.5 s (tol 180 each) |

**Event counts by visibility:**

| Edition | Non-Moon sign ingresses | Slow nakshatra ingresses | Stations | Public combustion | Eclipses (visible / partial solar from India / not visible) |
|---|---|---|---|---|---|
| 2027 | 55 (Sun 12, Mars 7, Mercury 16, Venus 15, Jupiter 3, Saturn 2) | 10 | 11 | 10 | 5 (3 / 1 / 2) |
| 2028 | 49 (Sun 12, Mars 8, Mercury 13, Venus 10, Jupiter 3, Saturn 1, Rahu 1, Ketu 1) | 10 | 11 | 11 | 5 (3 / 1 / 2) |

Moon support data (not for a public event list): **160** Moon sign ingresses in 2027; **161** in 2028; Moon combustion windows **13** (2027) and **12** (2028) internal only. Rahu/Ketu make **no sign ingress in 2027**; both change sign on **23 June 2028, 23:32 IST** (Rahu Capricorn→Sagittarius, Ketu Cancer→Gemini, retrograde).

---

## 1. Edition 2027 — sign ingresses (public: all non-Moon bodies)

### 1.1 Sun (12 ingresses, all direct)

| ID | Date & time (IST) | From → To | Nakshatra (pāda) |
|---|---|---|---|
| ING-2027-001 | 2027-01-14 21:10 | Sagittarius → Capricorn | Uttara Ashadha (2) |
| ING-2027-002 | 2027-02-13 10:09 | Capricorn → Aquarius | Dhanishta (3) |
| ING-2027-003 | 2027-03-15 07:00 | Aquarius → Pisces | Purva Bhadrapada (4) |
| ING-2027-004 | 2027-04-14 15:28 | Pisces → Aries | Ashwini (1) |
| ING-2027-005 | 2027-05-15 12:19 | Aries → Taurus | Krittika (2) |
| ING-2027-006 | 2027-06-15 18:55 | Taurus → Gemini | Mrigashira (3) |
| ING-2027-007 | 2027-07-17 05:48 | Gemini → Cancer | Punarvasu (4) |
| ING-2027-008 | 2027-08-17 14:13 | Cancer → Leo | Magha (1) |
| ING-2027-009 | 2027-09-17 14:10 | Leo → Virgo | Uttara Phalguni (2) |
| ING-2027-010 | 2027-10-18 02:08 | Virgo → Libra | Chitra (3) |
| ING-2027-011 | 2027-11-17 01:58 | Libra → Scorpio | Vishakha (4) |
| ING-2027-012 | 2027-12-16 16:39 | Scorpio → Sagittarius | Mula (1) |

### 1.2 Mars (7 ingresses; 1 retrograde)

| ID | Date & time (IST) | From → To | Direction | Nakshatra (pāda) |
|---|---|---|---|---|
| ING-2027-173 | 2027-03-10 00:14 | Leo → Cancer | **retrograde** | Ashlesha (4) |
| ING-2027-174 | 2027-04-26 11:47 | Cancer → Leo | direct | Magha (1) |
| ING-2027-175 | 2027-07-05 04:34 | Leo → Virgo | direct | Uttara Phalguni (2) |
| ING-2027-176 | 2027-08-24 09:51 | Virgo → Libra | direct | Chitra (3) |
| ING-2027-177 | 2027-10-08 01:28 | Libra → Scorpio | direct | Vishakha (4) |
| ING-2027-178 | 2027-11-18 08:45 | Scorpio → Sagittarius | direct | Mula (1) |
| ING-2027-179 | 2027-12-27 13:04 | Sagittarius → Capricorn | direct | Uttara Ashadha (2) |

*For context: Mars is already in Leo at the start of 2027 and retrogrades back into Cancer on 10 Mar 2027; it stations direct in Cancer on 1 Apr 2027 and later re-enters Leo on 26 Apr 2027.*

### 1.3 Mercury (16 ingresses; 3 retrograde)

| ID | Date & time (IST) | From → To | Direction | Nakshatra (pāda) |
|---|---|---|---|---|
| ING-2027-180 | 2027-01-10 00:37 | Sagittarius → Capricorn | direct | Uttara Ashadha (2) |
| ING-2027-181 | 2027-01-28 03:34 | Capricorn → Aquarius | direct | Dhanishta (3) |
| ING-2027-182 | 2027-02-24 04:43 | Aquarius → Capricorn | **retrograde** | Dhanishta (2) |
| ING-2027-183 | 2027-03-12 05:06 | Capricorn → Aquarius | direct | Dhanishta (3) |
| ING-2027-184 | 2027-04-05 16:17 | Aquarius → Pisces | direct | Purva Bhadrapada (4) |
| ING-2027-185 | 2027-04-22 08:12 | Pisces → Aries | direct | Ashwini (1) |
| ING-2027-186 | 2027-05-06 12:36 | Aries → Taurus | direct | Krittika (2) |
| ING-2027-187 | 2027-05-23 18:32 | Taurus → Gemini | direct | Mrigashira (3) |
| ING-2027-188 | 2027-07-30 18:31 | Gemini → Cancer | direct | Punarvasu (4) |
| ING-2027-189 | 2027-08-14 11:52 | Cancer → Leo | direct | Magha (1) |
| ING-2027-190 | 2027-08-31 02:00 | Leo → Virgo | direct | Uttara Phalguni (2) |
| ING-2027-191 | 2027-09-21 18:20 | Virgo → Libra | direct | Chitra (3) |
| ING-2027-192 | 2027-10-21 08:15 | Libra → Virgo | **retrograde** | Chitra (2) |
| ING-2027-193 | 2027-11-05 17:10 | Virgo → Libra | direct | Chitra (3) |
| ING-2027-194 | 2027-11-26 00:29 | Libra → Scorpio | direct | Vishakha (4) |
| ING-2027-195 | 2027-12-15 02:06 | Scorpio → Sagittarius | direct | Mula (1) |

*Mercury's 10 Jun–5 Jul 2027 retrograde loop runs entirely inside Gemini (stations at Gemini 12.12° and 3.22°), so it creates no extra sign ingress. The 23 May Taurus→Gemini and 30 Jul Gemini→Cancer entries enclose an unusually long Gemini stay; no Mercury sign ingress occurs between 23 May and 30 Jul 2027.*

### 1.4 Jupiter (3 sign ingresses; 1 retrograde)

| ID | Date & time (IST) | From → To | Direction | Nakshatra (pāda) |
|---|---|---|---|---|
| ING-2027-196 | 2027-01-25 01:28 | Leo → Cancer | **retrograde** | Ashlesha (4) |
| ING-2027-197 | 2027-06-26 05:15 | Cancer → Leo | direct | Magha (1) |
| ING-2027-198 | 2027-11-26 18:36 | Leo → Virgo | direct | Uttara Phalguni (2) |

### 1.5 Venus (15 ingresses, all direct in 2027)

| ID | Date & time (IST) | From → To | Nakshatra (pāda) |
|---|---|---|---|
| ING-2027-199 | 2027-01-01 23:23 | Libra → Scorpio | Vishakha (4) |
| ING-2027-200 | 2027-01-29 18:41 | Scorpio → Sagittarius | Mula (1) |
| ING-2027-201 | 2027-02-24 15:16 | Sagittarius → Capricorn | Uttara Ashadha (2) |
| ING-2027-202 | 2027-03-21 18:51 | Capricorn → Aquarius | Dhanishta (3) |
| ING-2027-203 | 2027-04-15 15:20 | Aquarius → Pisces | Purva Bhadrapada (4) |
| ING-2027-204 | 2027-05-10 08:48 | Pisces → Aries | Ashwini (1) |
| ING-2027-205 | 2027-06-04 00:40 | Aries → Taurus | Krittika (2) |
| ING-2027-206 | 2027-06-28 14:38 | Taurus → Gemini | Mrigashira (3) |
| ING-2027-207 | 2027-07-23 01:45 | Gemini → Cancer | Punarvasu (4) |
| ING-2027-208 | 2027-08-16 09:33 | Cancer → Leo | Magha (1) |
| ING-2027-209 | 2027-09-09 14:40 | Leo → Virgo | Uttara Phalguni (2) |
| ING-2027-210 | 2027-10-03 18:24 | Virgo → Libra | Chitra (3) |
| ING-2027-211 | 2027-10-27 21:57 | Libra → Scorpio | Vishakha (4) |
| ING-2027-212 | 2027-11-21 02:07 | Scorpio → Sagittarius | Mula (1) |
| ING-2027-213 | 2027-12-15 08:10 | Sagittarius → Capricorn | Uttara Ashadha (2) |

### 1.6 Saturn (2 ingresses; 1 retrograde)

| ID | Date & time (IST) | From → To | Direction | Nakshatra (pāda) |
|---|---|---|---|---|
| ING-2027-214 | 2027-06-03 06:02 | Pisces → Aries | direct | Ashwini (1) |
| ING-2027-215 | 2027-10-20 06:19 | Aries → Pisces | **retrograde** | Revati (4) |

*Saturn entered Pisces on 29 Mar 2025 and re-enters Aries on 23 Feb 2028 (see 2028 edition). Rahu/Ketu make no sign ingress in 2027 (Rahu in Capricorn, Ketu in Cancer).*

### 1.7 Nakshatra ingresses 2027 (slow bodies only)

| ID | Date & time (IST) | Planet | From → To | Direction |
|---|---|---|---|---|
| NAK-2027-001 | 2027-01-25 01:28 | Jupiter | Magha → Ashlesha | retrograde |
| NAK-2027-005 | 2027-02-08 08:29 | Saturn | Uttara Bhadrapada → Revati | direct |
| NAK-2027-008 | 2027-04-10 16:34 | Rahu | Dhanishta → Shravana | retrograde |
| NAK-2027-006 | 2027-06-03 06:02 | Saturn | Revati → Ashwini | direct |
| NAK-2027-002 | 2027-06-26 05:15 | Jupiter | Ashlesha → Magha | direct |
| NAK-2027-010 | 2027-08-14 11:27 | Ketu | Ashlesha → Pushya | retrograde |
| NAK-2027-003 | 2027-08-31 00:29 | Jupiter | Magha → Purva Phalguni | direct |
| NAK-2027-007 | 2027-10-20 06:19 | Saturn | Ashwini → Revati | retrograde |
| NAK-2027-004 | 2027-11-04 20:42 | Jupiter | Purva Phalguni → Uttara Phalguni | direct |
| NAK-2027-009 | 2027-12-18 06:46 | Rahu | Shravana → Uttara Ashadha | retrograde |

*(Sorted by date; IDs follow planet order. Nakshatra ingress for Jupiter/Saturn on the same date/time as a sign ingress shares the same instant, as expected.)*

### 1.8 Stations 2027 (11)

| ID | Date & time (IST) | Planet | Station | Position (sign, degree) | Nakshatra (pāda) |
|---|---|---|---|---|---|
| STA-2027-007 | 2027-01-10 18:26 | Mars | **retrograde** | Leo 16.19° | Purva Phalguni (1) |
| STA-2027-001 | 2027-02-09 23:05 | Mercury | **retrograde** | Aquarius 11.74° | Shatabhisha (2) |
| STA-2027-002 | 2027-03-03 18:05 | Mercury | direct | Capricorn 26.68° | Dhanishta (2) |
| STA-2027-008 | 2027-04-01 19:44 | Mars | direct | Cancer 26.69° | Ashlesha (4) |
| STA-2027-009 | 2027-04-13 08:09 | Jupiter | direct | Cancer 22.75° | Ashlesha (2) |
| STA-2027-003 | 2027-06-10 23:48 | Mercury | **retrograde** | Gemini 12.12° | Ardra (2) |
| STA-2027-004 | 2027-07-05 01:11 | Mercury | direct | Gemini 3.22° | Mrigashira (3) |
| STA-2027-010 | 2027-08-09 22:48 | Saturn | **retrograde** | Aries 3.63° | Ashwini (2) |
| STA-2027-005 | 2027-10-07 20:09 | Mercury | **retrograde** | Libra 10.68° | Swati (2) |
| STA-2027-006 | 2027-10-28 19:40 | Mercury | direct | Virgo 25.06° | Chitra (1) |
| STA-2027-011 | 2027-12-24 08:59 | Saturn | direct | Pisces 26.77° | Revati (4) |

*Station set: Mercury ×6 (3 retrograde + 3 direct), Mars ×2, Jupiter ×1 (Jupiter was already retrograde at the start of 2027 from a December 2026 station before this edition), Saturn ×2. No Venus station in 2027 (Venus direct all year); no Rahu/Ketu stations (always retrograde); Sun/Moon never station.*

### 1.9 Public combustion windows 2027 (10 windows; Moon excluded)

| ID | Planet | In-edition window (IST) | Actual span if clipped | Orb (start→end) |
|---|---|---|---|---|
| CBT-2027-001 | Mercury | 2027-01-01 00:00 → 2027-01-23 18:51 | began 2026-12-07 00:56 (before edition) | 14° → 14° |
| CBT-2027-002 | Mercury | 2027-02-12 13:36 → 2027-02-24 19:27 | — | 12° → 12° (retrograde) |
| CBT-2027-003 | Saturn | 2027-03-21 13:42 → 2027-04-25 12:35 | — | 15° → 15° |
| CBT-2027-004 | Mercury | 2027-04-15 12:19 → 2027-05-11 12:43 | — | 14° → 14° |
| CBT-2027-005 | Mercury | 2027-06-15 05:32 → 2027-07-02 02:30 | — | 12° → 12° (retrograde) |
| CBT-2027-006 | Venus | 2027-07-06 20:39 → 2027-09-17 22:48 | — | 10° → 10° |
| CBT-2027-007 | Mercury | 2027-07-29 14:57 → 2027-08-26 19:46 | — | 14° → 14° |
| CBT-2027-008 | Jupiter | 2027-08-16 19:42 → 2027-09-15 03:13 | — | 11° → 11° |
| CBT-2027-009 | Mercury | 2027-10-14 03:28 → 2027-10-25 23:15 | — | 12° → 12° (retrograde) |
| CBT-2027-010 | Mercury | 2027-11-17 04:45 → 2028-01-01 00:00 (clipped) | actually ends 2028-01-05 11:05 (after edition) | 14° → 14° |

*Internal only (never public): 13 Moon combustion windows in 2027 (orb 12°). There is no Mars combustion window in 2027 (Mars stays outside its 17° orb all year); the Sun is the reference body and has no combustion entry; Rahu/Ketu have no combustion definition. The two clipped Mercury windows belong to the edition at the boundary: the first ends in Jan 2027, the last enters from Nov 2027 and completes on 5 Jan 2028.*

### 1.10 Eclipses 2027 (5)

| ID | Peak (IST) | Eclipse (global type) | Visible from India? | Local details (reference cities) |
|---|---|---|---|---|
| ECL-2027-001 | 2027-02-06 21:29:33 | Solar — **annular** | **Not visible** from India | No reference city sees it; global peak over the South Atlantic/South America region. |
| ECL-2027-002 | 2027-02-21 04:42:44 | Lunar — **penumbral** | **Visible** from all 10 reference cities | Delhi max altitude 53.3° (27.9° at peak); best reference altitude Mumbai 32.4° at peak. Penumbral semiduration 120.9 min. Shallow penumbral shading; umbral magnitude −0.0569. |
| ECL-2027-003 | 2027-07-18 21:32:54 | Lunar — **penumbral** | **Visible** from all 10 reference cities, but **barely perceptible** | Extremely shallow graze: penumbral magnitude 0.0014, penumbral semiduration only 12.7 min. Delhi altitude at peak 22.9°. Best reference Port Blair (45.4°). |
| ECL-2027-004 | 2027-08-02 15:36:34 | Solar — **total globally** | **Partial only** from India (all 10 reference cities) | New Delhi: partial 15:53:39–17:02:46, local peak 16:29:03, area obscuration ≈ 0.0819, peak altitude 34°. Best reference Kanyakumari: partial 16:01:45–17:52:12, local peak 16:59:35, area obscuration ≈ 0.5285, peak altitude 23°. **Never describe as a total solar eclipse visible from India.** |
| ECL-2027-005 | 2027-08-17 12:43:44 | Lunar — **penumbral** | **Not visible** from India | Moon below the horizon at peak (Delhi altitude −73.2°; max −56.3°); penumbral magnitude 0.5456. |

*Eclipse verification:* every global peak passed SR-02 (here and 2028) and SR-03 (published canon). SR-03 catalog types: 2027 Feb 6 = A (annular), Feb 21 = N (penumbral), Jul 18 = Ne (penumbral), Aug 2 = T (total), Aug 17 = N. Max deltas 2027: SR-02 8.7 s; SR-03 81.9 s.
*Local visibility caveat for public copy:* city-level values are geometric (altitude > 0°, no refraction, city-centre point); users elsewhere in India may see slightly different timings/obscuration; eclipse viewing must always follow safe-viewing guidance (never look at the Sun without certified filters). Since 2 Aug 2027 is only a partial eclipse over India, do not publish totality timings or totality path claims for Indian cities.

---

## 2. Edition 2028 (pre-generated, archived as future edition until rollover)

*2028 is a leap year (29 February 2028 exists). The 2028 edition window is the full IST year [2028-01-01 00:00, 2029-01-01 00:00).*

### 2.1 Sun (12 ingresses, all direct)

| ID | Date & time (IST) | From → To | Nakshatra (pāda) |
|---|---|---|---|
| ING-2028-001 | 2028-01-15 03:23 | Sagittarius → Capricorn | Uttara Ashadha (2) |
| ING-2028-002 | 2028-02-13 16:22 | Capricorn → Aquarius | Dhanishta (3) |
| ING-2028-003 | 2028-03-14 13:14 | Aquarius → Pisces | Purva Bhadrapada (4) |
| ING-2028-004 | 2028-04-13 21:44 | Pisces → Aries | Ashwini (1) |
| ING-2028-005 | 2028-05-14 18:36 | Aries → Taurus | Krittika (2) |
| ING-2028-006 | 2028-06-15 01:13 | Taurus → Gemini | Mrigashira (3) |
| ING-2028-007 | 2028-07-16 12:06 | Gemini → Cancer | Punarvasu (4) |
| ING-2028-008 | 2028-08-16 20:28 | Cancer → Leo | Magha (1) |
| ING-2028-009 | 2028-09-16 20:21 | Leo → Virgo | Uttara Phalguni (2) |
| ING-2028-010 | 2028-10-17 08:15 | Virgo → Libra | Chitra (3) |
| ING-2028-011 | 2028-11-16 08:01 | Libra → Scorpio | Vishakha (4) |
| ING-2028-012 | 2028-12-15 22:41 | Scorpio → Sagittarius | Mula (1) |

### 2.2 Mars (8 ingresses, all direct)

| ID | Date & time (IST) | From → To | Direction | Nakshatra (pāda) |
|---|---|---|---|---|
| ING-2028-174 | 2028-02-03 15:43 | Capricorn → Aquarius | direct | Dhanishta (3) |
| ING-2028-175 | 2028-03-12 16:37 | Aquarius → Pisces | direct | Purva Bhadrapada (4) |
| ING-2028-176 | 2028-04-20 13:26 | Pisces → Aries | direct | Ashwini (1) |
| ING-2028-177 | 2028-05-31 00:23 | Aries → Taurus | direct | Krittika (2) |
| ING-2028-178 | 2028-07-12 15:15 | Taurus → Gemini | direct | Mrigashira (3) |
| ING-2028-179 | 2028-08-26 20:17 | Gemini → Cancer | direct | Punarvasu (4) |
| ING-2028-180 | 2028-10-14 10:22 | Cancer → Leo | direct | Magha (1) |
| ING-2028-181 | 2028-12-08 22:21 | Leo → Virgo | direct | Uttara Phalguni (2) |

*Mars is in Capricorn at the start of 2028 (entered 27 Dec 2027) and has no retrograde station in 2028.*

### 2.3 Mercury (13 ingresses, all direct — the three retrograde loops stay inside one sign each)

| ID | Date & time (IST) | From → To | Nakshatra (pāda) |
|---|---|---|---|
| ING-2028-182 | 2028-01-02 20:55 | Sagittarius → Capricorn | Uttara Ashadha (2) |
| ING-2028-183 | 2028-03-09 10:07 | Capricorn → Aquarius | Dhanishta (3) |
| ING-2028-184 | 2028-03-28 13:50 | Aquarius → Pisces | Purva Bhadrapada (4) |
| ING-2028-185 | 2028-04-12 23:49 | Pisces → Aries | Ashwini (1) |
| ING-2028-186 | 2028-04-27 20:19 | Aries → Taurus | Krittika (2) |
| ING-2028-187 | 2028-07-05 17:02 | Taurus → Gemini | Mrigashira (3) |
| ING-2028-188 | 2028-07-21 14:38 | Gemini → Cancer | Punarvasu (4) |
| ING-2028-189 | 2028-08-05 07:40 | Cancer → Leo | Magha (1) |
| ING-2028-190 | 2028-08-23 13:23 | Leo → Virgo | Uttara Phalguni (2) |
| ING-2028-191 | 2028-10-30 08:29 | Virgo → Libra | Chitra (3) |
| ING-2028-192 | 2028-11-17 18:44 | Libra → Scorpio | Vishakha (4) |
| ING-2028-193 | 2028-12-06 22:03 | Scorpio → Sagittarius | Mula (1) |
| ING-2028-194 | 2028-12-26 22:13 | Sagittarius → Capricorn | Uttara Ashadha (2) |

### 2.4 Jupiter (3 sign ingresses; 1 retrograde)

| ID | Date & time (IST) | From → To | Direction | Nakshatra (pāda) |
|---|---|---|---|---|
| ING-2028-195 | 2028-02-28 19:30 | Virgo → Leo | **retrograde** | Uttara Phalguni (1) |
| ING-2028-196 | 2028-07-24 15:30 | Leo → Virgo | direct | Uttara Phalguni (2) |
| ING-2028-197 | 2028-12-26 13:37 | Virgo → Libra | direct | Chitra (3) |

### 2.5 Venus (10 ingresses, all direct; retrograde loop stays in Taurus)

| ID | Date & time (IST) | From → To | Nakshatra (pāda) |
|---|---|---|---|
| ING-2028-198 | 2028-01-08 19:16 | Capricorn → Aquarius | Dhanishta (3) |
| ING-2028-199 | 2028-02-02 18:23 | Aquarius → Pisces | Purva Bhadrapada (4) |
| ING-2028-200 | 2028-02-28 20:14 | Pisces → Aries | Ashwini (1) |
| ING-2028-201 | 2028-03-28 18:21 | Aries → Taurus | Krittika (2) |
| ING-2028-202 | 2028-08-01 12:32 | Taurus → Gemini | Mrigashira (3) |
| ING-2028-203 | 2028-08-31 21:33 | Gemini → Cancer | Punarvasu (4) |
| ING-2028-204 | 2028-09-27 17:13 | Cancer → Leo | Magha (1) |
| ING-2028-205 | 2028-10-23 01:30 | Leo → Virgo | Uttara Phalguni (2) |
| ING-2028-206 | 2028-11-16 15:04 | Virgo → Libra | Chitra (3) |
| ING-2028-207 | 2028-12-10 18:57 | Libra → Scorpio | Vishakha (4) |

*Venus enters Taurus on 28 Mar 2028 and leaves on 1 Aug 2028 because of its retrograde loop in Taurus (station retrograde 11 May at Taurus 25.43°, direct 23 Jun at Taurus 8.92°). No Venus retrograde sign ingress occurs.*

### 2.6 Saturn, Rahu, Ketu (3 ingresses)

| ID | Date & time (IST) | Planet | From → To | Direction | Nakshatra (pāda) |
|---|---|---|---|---|---|
| ING-2028-208 | 2028-02-23 19:58 | Saturn | Pisces → Aries | direct | Ashwini (1) |
| ING-2028-209 | 2028-06-23 23:32 | Rahu | Capricorn → Sagittarius | **retrograde** | Uttara Ashadha (1) |
| ING-2028-210 | 2028-06-23 23:32 | Ketu | Cancer → Gemini | **retrograde** | Punarvasu (3) |

*Saturn stays in Aries from 23 Feb 2028 through the end of 2028 (it stations retrograde 23 Aug 2028 at Aries 17.05° and remains in Aries; its next direct station is in 2029, outside this data set). Rahu/Ketu spend 1 Jan–23 Jun 2028 in Capricorn/Cancer, then the rest of 2028 in Sagittarius/Gemini.*

### 2.7 Nakshatra ingresses 2028 (slow bodies only)

| ID | Date & time (IST) | Planet | From → To | Direction |
|---|---|---|---|---|
| NAK-2028-005 | 2028-02-23 19:58 | Saturn | Revati → Ashwini | direct |
| NAK-2028-001 | 2028-03-25 22:27 | Jupiter | Uttara Phalguni → Purva Phalguni | retrograde |
| NAK-2028-009 | 2028-04-22 02:06 | Ketu | Pushya → Punarvasu | retrograde |
| NAK-2028-006 | 2028-06-16 01:45 | Saturn | Ashwini → Bharani | direct |
| NAK-2028-002 | 2028-07-02 06:59 | Jupiter | Purva Phalguni → Uttara Phalguni | direct |
| NAK-2028-008 | 2028-08-25 21:06 | Rahu | Uttara Ashadha → Purva Ashadha | retrograde |
| NAK-2028-003 | 2028-09-13 22:00 | Jupiter | Uttara Phalguni → Hasta | direct |
| NAK-2028-007 | 2028-11-02 19:15 | Saturn | Bharani → Ashwini | retrograde |
| NAK-2028-004 | 2028-11-16 04:22 | Jupiter | Hasta → Chitra | direct |
| NAK-2028-010 | 2028-12-29 16:24 | Ketu | Punarvasu → Ardra | retrograde |

*(Nakshatra note: at the 23 Jun 2028 sign change both nodes lie inside nakshatras that straddle the sign boundary — Rahu in Uttara Ashadha and Ketu in Punarvasu — so no nakshatra ingress occurs on that date. Rahu's next nakshatra ingress is 25 Aug 2028; Ketu's are 22 Apr 2028 and 29 Dec 2028.)*

### 2.8 Stations 2028 (11)

| ID | Date & time (IST) | Planet | Station | Position (sign, degree) | Nakshatra (pāda) |
|---|---|---|---|---|---|
| STA-2028-009 | 2028-01-12 13:47 | Jupiter | **retrograde** | Virgo 3.26° | Uttara Phalguni (2) |
| STA-2028-001 | 2028-01-24 16:33 | Mercury | **retrograde** | Capricorn 25.45° | Dhanishta (1) |
| STA-2028-002 | 2028-02-14 18:08 | Mercury | direct | Capricorn 9.73° | Uttara Ashadha (4) |
| STA-2028-007 | 2028-05-11 04:29 | Venus | **retrograde** | Taurus 25.43° | Mrigashira (1) |
| STA-2028-010 | 2028-05-14 01:58 | Jupiter | direct | Leo 23.28° | Purva Phalguni (3) |
| STA-2028-003 | 2028-05-21 14:08 | Mercury | **retrograde** | Taurus 22.06° | Rohini (4) |
| STA-2028-004 | 2028-06-14 11:37 | Mercury | direct | Taurus 13.50° | Rohini (2) |
| STA-2028-008 | 2028-06-23 03:45 | Venus | direct | Taurus 8.92° | Krittika (4) |
| STA-2028-011 | 2028-08-23 03:43 | Saturn | **retrograde** | Aries 17.05° | Bharani (2) |
| STA-2028-005 | 2028-09-19 22:00 | Mercury | **retrograde** | Virgo 24.33° | Chitra (1) |
| STA-2028-006 | 2028-10-11 16:00 | Mercury | direct | Virgo 9.22° | Uttara Phalguni (4) |

*Station set 2028: Mercury ×6 (3 retrograde + 3 direct), Venus ×2 (1 retrograde + 1 direct), Jupiter ×2 (1 retrograde + 1 direct), Saturn ×1 (retrograde). No Mars station in 2028. No Saturn direct station within 2028.*

### 2.9 Public combustion windows 2028 (11 windows; Moon excluded)

| ID | Planet | In-edition window (IST) | Actual span if clipped | Orb (start→end) |
|---|---|---|---|---|
| CBT-2028-001 | Mercury | 2028-01-01 00:00 → 2028-01-05 11:05 | began 2027-11-17 04:45 (before edition) | 14° → 14° |
| CBT-2028-002 | Mars | 2028-01-04 18:17 → 2028-06-05 20:18 | — | 17° → 17° |
| CBT-2028-003 | Mercury | 2028-01-27 13:43 → 2028-02-08 05:44 | — | 12° → 12° (retrograde) |
| CBT-2028-004 | Mercury | 2028-03-28 11:39 → 2028-04-25 02:04 | — | 14° → 14° |
| CBT-2028-005 | Saturn | 2028-04-03 04:11 → 2028-05-08 11:34 | — | 15° → 15° |
| CBT-2028-006 | Mercury | 2028-05-24 19:32 → 2028-06-10 20:09 | — | 12° → 12° (retrograde) |
| CBT-2028-007 | Venus | 2028-05-27 13:12 → 2028-06-06 17:51 | — | 8° → 8° (retrograde) |
| CBT-2028-008 | Mercury | 2028-07-13 06:03 → 2028-08-08 16:06 | — | 14° → 14° |
| CBT-2028-009 | Jupiter | 2028-09-16 08:35 → 2028-10-15 00:46 | — | 11° → 11° |
| CBT-2028-010 | Mercury | 2028-09-26 17:06 → 2028-10-09 01:58 | — | 12° → 12° (retrograde) |
| CBT-2028-011 | Mercury | 2028-10-28 15:52 → 2028-12-16 00:02 | — | 14° → 14° |

*Internal only (never public): 12 Moon combustion windows in 2028 (orb 12°). 2028 has a long Mars combustion window (4 Jan–5 Jun 2028) because Mars is near solar conjunction; interpretively frame it as low outward visibility / reflective period without fatalism.*

### 2.10 Eclipses 2028 (5)

| ID | Peak (IST) | Eclipse (global type) | Visible from India? | Local details (reference cities) |
|---|---|---|---|---|
| ECL-2028-001 | 2028-01-12 09:43:00 | Lunar — **partial** | **Not visible** from India | Moon below horizon (Delhi altitude at peak −25.2°, max −4°); very small partial umbral eclipse (umbral magnitude 0.0662; partial semiduration 29.1 min; penumbral 125.7 min). |
| ECL-2028-002 | 2028-01-26 20:37:42 | Solar — **annular** | **Not visible** from India | No reference city sees it; global peak in the South Atlantic/South America region. |
| ECL-2028-003 | 2028-07-06 23:49:38 | Lunar — **partial** | **Visible** from all 10 reference cities | Delhi altitude at peak 36.6° (max 37.5°); best reference Kanyakumari 56.9° at peak (max 58.2°). Partial (umbral) semiduration 71.3 min; penumbral 155.7 min; umbral magnitude 0.3892; about one-third of the Moon's disc area in umbra at peak (obscuration 0.3323). |
| ECL-2028-004 | 2028-07-22 08:25:24 | Solar — **total globally** | **Partial only**, from far-south India/Andaman among reference cities (Chennai, Bengaluru, Port Blair, Kanyakumari) | **Not visible from New Delhi.** Best reference Port Blair: partial 06:12:12–07:47:44, local peak 06:57:50, area obscuration ≈ 0.1748, peak altitude 25.5° (rising Sun over the Bay of Bengal/Andaman Sea). **Never describe as a total solar eclipse visible from India.** |
| ECL-2028-005 | 2028-12-31 22:21:54 | Lunar — **total** | **Visible** from all 10 reference cities | Delhi altitude at peak 61.5° (max 84.4°); best reference Ahmedabad 57.1° at peak (max 89.9°). Totality semiduration 36.1 min (≈ 72 min total), partial 104.7 min, penumbral 168.4 min; umbral magnitude 1.2463. This is the headline eclipse of 2028 for India. |

*Eclipse verification:* all 5 passed SR-02 (max delta 13.2 s) and SR-03 (max delta 80.5 s); SR-03 catalog types: 2028 Jan 12 = P (partial lunar), Jan 26 = A (annular), Jul 6 = P (partial lunar), Jul 22 = T (total solar), Dec 31 = T (total lunar).
*Local visibility caveat for public copy:* geometric city-centre horizon (altitude > 0°, no refraction); timings vary slightly across India; the 22 Jul 2028 solar partial is confined to far-southern India/Andaman — most of India (including Delhi and the entire north) sees nothing, so public copy must say “visible only from southernmost India and the Andaman & Nicobar Islands region” and direct readers to safe solar viewing rules.

---

## 3. Editorial quick-reference for date-driven copy

- **Slow-transit anchors 2027:** Jupiter enters Cancer (retrograde) 25 Jan, stations direct in Cancer 13 Apr, returns to Leo 26 Jun, enters Virgo 26 Nov; Saturn enters Aries 3 Jun, stations retrograde in Aries 9 Aug, returns to Pisces 20 Oct, stations direct in Pisces 24 Dec; Rahu stays in Capricorn / Ketu in Cancer all year.
- **Slow-transit anchors 2028:** Saturn enters Aries 23 Feb and stays there; Jupiter retrogrades back into Leo 28 Feb, returns to Virgo 24 Jul, enters Libra 26 Dec; Rahu enters Sagittarius / Ketu enters Gemini 23 Jun; Venus retrograde in Taurus 11 May–23 Jun; Mars combust 4 Jan–5 Jun.
- **Do not** hand-copy dates into prose or templates. Pages must read from the generated edition data; any admin override is stored and audited separately. If this summary and `03-verified-transit-dates.json` ever disagree, the JSON wins.

*End of `02-verified-date-set.md`.*
