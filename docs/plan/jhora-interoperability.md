# Jagannatha Hora interoperability audit

## BMAD story and acceptance

As a Kundli user, I want the same birth instant and sidereal longitude to produce consistent chart, nakshatra, and Vimshottari classifications, including on a cusp.

- Use REA as a pinned local audit tool in Astro-Meta. Record the binary fingerprint and calculation imports it observes.
- Compare the JHora 8.0 Windows application's synthetic chart exports against the Vyotish report and the existing Swiss Ephemeris reference. Align ayanamsha, apparent versus geometric positions, lunar nodes, and the Vimshottari year before comparing.
- Preserve the existing Drik Panchang and Swiss fixtures and keep the current production ephemeris under D5.
- Correct confirmed defects with tests and report where configurable methods legitimately differ. Apply D8 to any production rollout.

## Investigation

- The isolated desktop application is Jagannatha Hora 8.0, available from [P. V. R. Narasimha Rao](https://www.vedicastrologer.org/jh/). The inspected executable has SHA-256 `3DDBE5FB0458AD1F0AD91B002C7EFB8BBA9F08891D3F46190ABA97D570B17908`.
- [REA](https://github.com/morluto/rea) 7.0.0 identified JHora's imports from `swedll32.dll`. These include `swe_calc`, `swe_get_ayanamsa`, `swe_set_sid_mode`, `swe_houses`, and `swe_rise_trans`. Imports identify the linked calculator; they cannot establish the flags passed by every feature. Native decompilation is outside the observed evidence.
- The aligned desktop profile uses Traditional Lahiri, apparent geocentric positions, mean nodes, zero added ayanamsha offset and a user-defined 365.25-day Vimshottari year. `UserSelectedAyanamsa=0` is Traditional Lahiri; the desktop's separately listed True Lahiri mode and author-recommended profile can produce different results. [JHora settings findings](https://github.com/normalmystic/JHoraKit/blob/f63826b501eabe69c6b08c5365875e1e2f74c24a/JHoraInternals.md)
- Vyotish had separate floating-point division paths for nakshatra/pada, D9 and Vimshottari. A pre-change sweep of all 108 exact pada boundaries found 53 inconsistencies. At 13°20′ the Kundli and Vimshottari logic could still be in Ashwini although D9 had advanced. At the last representable longitude before 360°, Kundli wrapped to Aries while D9 was still Pisces.

## Desktop results

Six synthetic exports cover a standard Delhi chart, Tromsø under the midnight Sun, and consecutive UTC minutes around one solar sign ingress and one lunar nakshatra ingress. The recorded [JHora 8.0 fixtures](../../qa/fixtures/jhora-8.0.json) contain only the comparison fields from those exports. Desktop Vimshottari exports are date-granularity for Mahadasha and Antardasha. They do not provide a complete timestamped Pratyantardasha series.

| Check | Result |
|---|---|
| Nine graha longitudes | Maximum absolute separation 18.17 arcseconds across six cases |
| Lagna longitude | Maximum 18.07 arcseconds; high-latitude chart stayed on the same eastern intersection |
| D1, nakshatra, pada and D9 | Agreed for all tested positions except the Sun at the minute before sidereal Aries ingress |
| Planetary motion | All five retrograde flags matched across the six charts |
| Vimshottari | All tested Maha and Antar orders matched, with UTC start dates at most one calendar day apart |

At 2020-04-13 14:53 UTC JHora exported the Sun at 0.000036° (Aries). Vyotish returned 359.999789° and the existing Swiss reference returned 359.999973° (Pisces). A difference of under one arcsecond between JHora and Vyotish therefore changes D1, nakshatra/pada and D9. Both applications place the Sun in Aries at 14:54. The existing Drik comparison remains in the [Kundli reference validation](../../_bmad-output/kundli-revamp/reference-validation.md). The aligned test documents this near-cusp difference rather than shifting Vyotish's longitudes to reproduce one observed desktop output.

## Reproduce

Run from Astro-Meta with backend dependencies installed:

```powershell
bun qa/audit-jhora.ts
bun qa/audit-jhora.ts --binary 'C:\path\to\jhora.exe'
bun _bmad-output/kundli-revamp/compare-swiss.ts
```

The first command compares stored desktop outputs offline. The second additionally runs the pinned REA CLI against the recorded executable build through a supported Node version. It checks the fingerprint and Swiss import names without launching JHora or adding REA to the production Worker. The numerical comparisons use a one-arcminute D1/Lagna tolerance and a one-calendar-day Vimshottari tolerance. The only accepted classification discrepancy is the observed Sun ingress above. The Swiss replay independently checks all three Vimshottari levels.

## BMAD review

One wrap-safe zodiac partition now drives Kundli signs and padas, divisional charts, the birth Panchang nakshatra and Vimshottari. The same Moon classification feeds Gun Milan. Regression tests cover all 108 exact pada boundaries, the adjacent representable values on both sides, and the Pisces–Aries wrap. No frontend component or Drik Panchang fixture was edited. The existing Swiss comparator passes all 18 cases and the existing Gun Milan fixture suite passes all 25 dated examples.

The six desktop exports cover the chart and Vimshottari fields listed above. Other JHora modules, alternate ayanamshas, true nodes and configurable Dasha variants are outside this baseline. The approved boundary fix was released separately from the matching scoring changes.

For the REA/Ghidra call paths, flags and function-level comparison, see the [native calculation audit](jhora-native-calculations.md).

## Production release

The approved backend update deployed through [GitHub Actions](https://github.com/bhatisanjay28/Astro-Backend/actions/runs/47310295803) from [revision c38e700](https://github.com/bhatisanjay28/Astro-Backend/commit/c38e7005ef15e25d2a384bb3547afbc72eeb7af0). Lint, type checks, the Worker dry run, all 822 backend tests and the 18-case Swiss replay passed before rollout.

Production matched the reference on both sides of the solar and lunar ingresses. For the lunar pair, Gun Milan returned the expected 20/36 and the lunar classifications matched the full Kundli reports for both births. Both endpoints returned no-store response headers. The existing Drik Panchang benchmark and the approved Gun Milan point tables remain part of the release baseline.
