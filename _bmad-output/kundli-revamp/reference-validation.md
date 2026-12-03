# Kundli reference validation

## Astrodienst Swiss Ephemeris

All 18 synthetic charts passed these comparison thresholds. The cases include India near midnight, two historical Indian offset changes, DST in New York and London, a quarter-hour offset in Kathmandu, high latitudes, and one minute on either side of a sign or nakshatra ingress. The dates and birth details are synthetic.

| Check | Threshold | Result |
|---|---|---|
| UTC instant | Exact to the second | 18/18 |
| Geocentric sidereal longitude | Within one arcminute | 18/18. Largest difference was 0.005269° for the mean nodes. Lagna differed by at most 0.000065°. |
| D1, D9, nakshatra, pada, retrograde and whole-sign house | Exact under the same method | 18/18 |
| Combustion | Exact under the configured fixed-orb rule | 18/18 including Moon. Sun, Rahu and Ketu are inapplicable. |
| Mahadasha, Antardasha and Pratyantardasha | Exact order and counts, boundaries within one day | 18/18. Largest boundary difference was 0.33519 days, about 8 hours 3 minutes. |

The benchmark uses Astrodienst's `swetest` with its Swiss Ephemeris planet and lunar files, standard Lahiri (`-sid1`), mean lunar node, apparent geocentric positions and whole-sign houses. The fixture stores decimal degrees and speed in degrees per day. Ketu is Rahu plus 180°. UTC expectations came from independently resolving the wall clock with Python `zoneinfo` and IANA data. The comparison computes the Dasha timeline independently from the Swiss Moon, using fixed 365.25-day years and the theoretical start of the birth Mahadasha. The 18 cases measure the stated thresholds on these fixtures. Classifications for births even closer to a boundary can differ across methods. [Astrodienst ephemeris downloads and documentation](https://www.astro.com/swisseph/swedownload_e.htm) · [Astrodienst Lahiri variants](https://www.astro.com/ftp/swisseph/doc/swisseph.htm)

Run from the repository root with backend dependencies installed.

```powershell
bun _bmad-output/kundli-revamp/compare-swiss.ts
```

No external service is contacted by the comparator. To regenerate an individual Swiss row with the `swetest` binary and required data files installed locally, use the fixture's UTC date and time, and longitude and latitude in that order.

```powershell
swetest.exe '-b15.05.1990' '-ut09:00:00' '-p0123456m' '-eswe' '-sid1' '-house77.22445,28.63576,W' '-fPls' '-g,' '-head'
```

The original ascendant formula selected the western ecliptic intersection for the Tromsø midnight case, placing Lagna nearly 180° away and moving every whole-sign house. The corrected formula chooses the eastern intersection. The route additionally rejects a missing spring-forward wall time and resolves New York's repeated 01:30 on 2024-11-03 to 05:30 or 06:30 UTC only when the earlier or later occurrence is specified.

## Drik Panchang

Drik returned D1/D9 tables for 15 of the 18 synthetic cases. It declined both Tromsø inputs on latitude grounds and presented a CAPTCHA for Kolkata in 1904. Among the returned charts, all nine graha D1 longitudes were within 0.014° of Vyotish. Lagna differed by up to 0.536°. Lagna D9 differed in three cases, and the first Swiss minute after each chosen ingress produced one graha classification difference.

Several combustion flags also differed. Drik lists traditional direct and retrograde orbs, and its published Asta timing uses an observer-local model. Vyotish applies the stated fixed orb to the shorter geocentric longitude separation. These comparisons document method differences and leave full Drik parity open. [Drik Kundali](https://www.drikpanchang.com/jyotisha/kundali/kundali.html) · [Drik Mercury combustion convention](https://www.drikpanchang.com/planet/asta/budha-asta-date-time.html) · [Drik Venus combustion convention](https://www.drikpanchang.com/planet/asta/shukra-asta-date-time.html)

### Same-input difference check

The saved Drik responses echo the same civil date and time, coordinates, and selected Lahiri/Chitrapaksha option for all 15 usable charts. Five cases changed a chart classification when compared with the Swiss fixture.

| Fixture | Point | Swiss longitude | Drik longitude | Changed output |
|---|---|---:|---:|---|
| Mumbai local day start | Ascendant | 236.599640° | 236.767222° | Pada and D9 Aquarius → Pisces |
| New York before spring shift | Ascendant | 243.338716° | 243.148056° | Pada and D9 Taurus → Aries |
| Ushuaia summer | Ascendant | 163.392417° | 162.856944° | Pada and D9 Taurus → Aries |
| After sidereal Sun ingress | Sun | 0.000653° | 359.989444° | D1 Aries → Pisces, nakshatra/pada and D9 Aries → Pisces |
| After Moon nakshatra ingress | Moon | 200.004663° | 199.994167° | Nakshatra/pada and D9 Aries → Pisces |

The ascendant difference varied systematically with geographic longitude. In a diagnostic calculation, scaling east longitude by the sidereal-to-solar rate factor 1.0027379 reduced the largest ascendant difference from 32.131 to 0.770 arcminutes. This pattern is consistent with applying the rate factor to the geographic longitude term, but it does not establish Drik's implementation. The published USNO formula adds geographic longitude directly to Greenwich sidereal time. Vyotish retains that formula and its Swiss-aligned classifications. The Sun and Moon ingress differences still remain. [USNO sidereal time formula](https://aa.usno.navy.mil/faq/GAST)

## Jagannatha Hora

Jagannatha Hora 8.0 desktop agreed on D1 and D9 signs, nakshatra padas and the at-birth Sun Mahadasha, Jupiter Antardasha and Mercury Pratyantardasha for the synthetic Delhi chart. It was configured with Traditional Lahiri, mean nodes and geocentric apparent positions. Its saved location showed 77°13′17″ E and 28°38′05″ N, within 12 arcseconds of the Swiss fixture coordinates, so this spot check used chart classifications and the geocentric Moon-derived Dasha timestamps. In the Dasha panel, right-click and choose **Definition of year in dasas** → **User defined year**, enter **365.25**, then apply to the current Vimshottari Dasha.

| Birth period | Jagannatha Hora end, UTC | Vyotish end, UTC |
|---|---|---|
| Sun Mahadasha | 1994-01-06 17:43:00 | 1994-01-06 17:26:57 |
| Jupiter Antardasha | 1990-11-13 04:49:00 | 1990-11-13 04:32:57 |
| Mercury Pratyantardasha | 1990-05-31 14:53:48 | 1990-05-31 14:37:45 |

The aligned end times were within 16 minutes 3 seconds. The desktop program's initial true sidereal solar-year setting instead gave end times up to 2.94 days apart from the fixed-year result for that case. Full desktop Dasha parity across 18 cases remains open. [Jagannatha Hora 8.0](https://www.vedicastrologer.org/jh/) · [PyJHora reference implementation](https://github.com/naturalstupid/PyJHora/blob/main/src/jhora/horoscope/dhasa/graha/vimsottari.py)
