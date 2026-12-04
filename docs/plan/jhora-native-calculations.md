# Jagannatha Hora 8.0 native calculation audit

## Scope and method

The target is the 32-bit Windows executable from the official [Jagannatha Hora 8.0 distribution](https://www.vedicastrologer.org/jh/), SHA-256 `3ddbe5fb0458ad1f0ad91b002c7efb8bba9f08891d3f46190aba97d570b17908`. The review compares chart calculations under an aligned Traditional Lahiri, apparent geocentric, mean-node profile. The [desktop audit](jhora-interoperability.md) records the six synthetic JHora exports and the independently verified Swiss and Drik references.

Native inspection uses [REA 7.0.0](https://github.com/morluto/rea) and its [Ghidra provider](https://rea.tools/guides/native/) with Ghidra 12.2 and JDK 25. Virtual addresses refer to the preferred image base `0x00400000`. Ghidra's routine and variable names are generated. The evidence supports the paths inspected below and the separately measured chart outcomes.

## What the decompilation establishes

The full-image Ghidra analysis reached REA's 330-second startup deadline. The successful run used a targeted PE view containing unmodified ranges from the original executable at their original virtual addresses. Its reduced PE headers omit the original import table and unrelated sections. Each call below was linked back to the original binary using the instruction's IAT slot and the original REA PE import report. Ghidra's reconstructed C can misidentify x86 stack arguments in this reduced view, so the call sites were checked against REA's instruction listing.

| Calculation | JHora native evidence | Vyotish implementation |
|---|---|---|
| Time scale and planetary positions | At `0x49BB00`, JHora adds Swiss `swe_deltat` to the supplied Julian date, selects a body ID and invokes `swe_calc` at `0x49BC36` through IAT slot `0x5467E0`. The routine conditionally sets flag `0x10000` for a Swiss sidereal calculation. It then subtracts a configured longitude offset and wraps the result. A second `swe_calc` call at `0x49BCA4` adds `0x800`, the Swiss equatorial output flag. | IANA rules resolve the birth time to UTC. Astronomy Engine computes apparent geocentric positions. Vyotish applies its Lahiri correction to tropical longitude in TypeScript. [Kundli engine](../../backend/src/engine/kundli.ts) |
| Ayanamsha | The dispatcher at `0x49A3A0` switches on a configured mode and calls `swe_set_sid_mode` through `0x5467A4`. The wrapper at `0x49A370` calls `swe_get_ayanamsa` through `0x5467C0` on the standard branch, then adds the configured offset. The desktop UI offers several distinct Lahiri-related options. | The production configuration uses one documented Lahiri offset tied to the 1956 epoch, IAU P03 precession and nutation. [Ayanamsha](../../backend/src/engine/ayanamsha.ts) |
| Nodes and retrograde motion | The routines at `0x49AAA0` and `0x49BB00` choose Swiss body ID `10` or `11` under the node setting. The chart path forms the opposite node by adding 180°. `0x49AAA0` sets a motion flag from the sign of longitude speed. | Mean Rahu is computed by the Meeus-based mean-node polynomial and Ketu is 180° opposite. Retrograde motion for the five planets is determined by the sign of a centered longitude difference. [Nodes](../../backend/src/engine/nodes.ts) · [Planetary motion](../../backend/src/engine/kundli.ts) |
| Lagna and houses | The chart branch in `0x49AAA0` selects a Swiss house-system letter and calls `swe_houses` at `0x49B6AC` through IAT slot `0x5467D4`. It converts the returned angular values to sidereal values and can store all 12 corrected cusps. | Vyotish computes the eastern ecliptic–horizon intersection directly and classifies whole-sign houses from it. [Lagna](../../backend/src/engine/ascendant.ts) · [Whole-sign houses](../../backend/src/engine/kundli.ts) |
| Vimshottari selection | The Vimshottari initializer at `0x40BEB0` uses a 13°20′ nakshatra span and a nine-lord cycle. It loads per-Dasha settings and delegates subperiod order. The separate longitude sub-lord routine at `0x4A2CE0` nests subsegments using each lord's weight divided by 120 and uses strict upper-bound comparisons. | The birth Moon's nakshatra selects the lord. The remaining fraction determines the balance at birth. Maha, Antar and Pratyantar use the same weighted cycle and 365.25-day years. [Vimshottari](../../backend/src/engine/dasha.ts) |

Swiss flag and body ID labels come from the [Swiss Ephemeris programming interface](https://www.astro.com/swisseph/swephprg.htm) and the original binary's named import table. An observed import or configuration option alone does not establish which branch executes for a particular chart.

### Calculation flags and subdivisions

- The flag builder at `0x4B9390` starts with `0x102` (Swiss file ephemeris plus speed). The topocentric branch calls the coordinate setter and includes `0x8000`. Other per-chart switches add `0x10` (geometric/true position), `0x40` (no nutation), `0x400` (no aberration), or `0x200` (no gravitational deflection). The normal Vyotish report uses a documented apparent geocentric profile.
- The order helper at `0x4B3720`, called from Vimshottari initialization, uses a modulo cycle and has branches for reverse and offset orders. This is native confirmation of additional JHora choices beyond the standard forward sequence. The year mode and numeric length are loaded into the chart state by the initializer. The six desktop exports used the 365.25-day option. The existing Delhi comparison separately covers one timestamped Pratyantardasha.
- The angular routine at `0x4A2CE0` uses the parent width multiplied by a lord weight divided by 120, advances through at most nine children, and descends through five angular levels. This is a longitude sub-lord calculation. The Vyotish report's three nested periods are chronological, with the same weighting principle.
- The reference at `0x40D3E8` lies in the Kalachakra Dasha routine at `0x40C540`. Both a native label and the 3°20′ computation distinguish this Moon-Navamsha Dasha from natal D9 placement. Two inspected house-related routines, `0x4A30C0` and `0x4965F0`, use a 3°20′ segment and a 1°40′ half-segment when constructing reference points in a house branch. This establishes the subdivision width in those paths. Desktop D9 outputs provide the evidence for natal D9 placement parity in the six fixtures. Vyotish computes D9 by mapping each consecutive 3°20′ zodiac segment to a sign. [Divisional charts](../../backend/src/engine/divisionals.ts)

## Comparison outcome

| Evidence | Result |
|---|---|
| Six JHora exports | All graha and Lagna longitudes within 18.2 arcseconds. D1, D9, nakshatra/pada and motion agreed apart from the documented solar cusp case. |
| Vimshottari | Maha and Antar lord order matched. UTC start dates were within one calendar day with a 365.25-day year. |
| Solar ingress | At 2020-04-13 14:53 UTC the Sun differs by about 0.89 arcseconds between Vyotish and JHora and straddles 0°. The Swiss reference agrees with Vyotish on the Pisces classification. The native trace identifies multiple relevant switches and corrections, with insufficient evidence to attribute this particular 0.89″ to a single operation. |
| Independent checks | All 18 saved Swiss comparison cases passed. The [existing Drik comparison](../../_bmad-output/kundli-revamp/reference-validation.md#drik-panchang) remains part of the reference record. |

The structural differences are identifiable without treating them as defects. JHora exposes multiple ephemeris and calculation settings, house systems, and year definitions. Vyotish has an explicit production profile under D5. The cusp fix covered in the earlier audit remains the confirmed Vyotish defect. This narrower native audit found no further defect requiring a calculation change.

## Evidence scope and reproducibility

The original byte-range scan and REA import report identify the exact Swiss call sites. The targeted REA runs decompiled the functions listed above using instruction bytes copied at the same virtual addresses. The first view includes ranges beginning at RVAs `0x7000`, `0x9A000`, `0xA2000`, and `0x146000`. The expanded view additionally includes the Dasha, flag and midpoint routines in the areas beginning at `0x96000`, `0x9D000`, `0xB3000`, `0xB9000`, and `0x151000`. Any out-of-view call remains an address or is independently identified by its original IAT binding. Neither projected image executes during the audit.

This is function-level pseudocode and cross-reference evidence for JHora's natal core, with additional evidence for the listed subdivisions. It does not resolve the entire application's module set, proprietary source, all Dasha calendar models, or the implementations of all JHora divisional alternatives. The existing `bun qa/audit-jhora.ts` command replays the desktop fixtures independently of the native tooling.
