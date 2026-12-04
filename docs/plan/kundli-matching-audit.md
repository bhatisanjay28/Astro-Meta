# Gun Milan scoring audit

## BMAD story and acceptance

As a visitor matching two Kundlis, I want the eight scores, the attributes used in both charts, and any traditional exceptions, so I can see how the score was obtained and what needs closer review.

- Keep the existing Kundli and its birth validation, Lahiri Moon and shared naming.
- Show the raw North Indian score plus separate parihara and Manglik details in English and Hindi.
- Verify 15 or more dated fixtures and document all reference differences.
- Apply [frontend instructions](../../frontend/AGENTS.md) and Modern Web Guidance `responsive-table`.

## Research and scoring contract

| Factor | Selected rule and source |
|---|---|
| Varna · 1 | Water, fire, earth and air map in order to Brahmin, Kshatriya, Vaishya and Shudra. The groom's traditional chart classification must rank at least as high as the bride's. This is a Moon-sign label. [Muhurta Chintamani 6.22](https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6) |
| Vashya · 2 | Use the full Maitreya/Saravali table with bride rows and groom columns. Use the five classes and the exact 15° splits for Sagittarius and Capricorn. Saravali's web table omits Sagittarius in its prose list. [Maitreya Vashya](https://saravali.github.io/astrology/koota_vashya.html) · [PyJHora sign classification](https://github.com/naturalstupid/PyJHora/blob/main/src/jhora/horoscope/match/compatibility.py) |
| Tara · 3 | Count inclusively in both directions through 27 stars. Remainders 3, 5 and 7 earn zero, others 1.5 each. Remainder 0 is the ninth Tara. [Muhurta Chintamani 6.24](https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6) · [Maitreya Dina](https://saravali.github.io/astrology/koota_dina.html) |
| Yoni · 4 | Use 27 nakshatras and the 14-animal PyJHora North matrix. The matrix is symmetric. Maitreya's published web table has two directional entries that differ from the symmetric matrix (bride horse/groom deer and bride lion/groom buffalo). Abhijit is outside the 27-star input model. [Muhurta Chintamani 6.25–26](https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6) · [Maitreya Yoni](https://saravali.github.io/astrology/koota_yoni.html) · [PyJHora North](https://github.com/naturalstupid/PyJHora/blob/main/src/jhora/horoscope/match/compatibility.py) |
| Graha Maitri · 5 | Compare both natural relationships between Moon-sign lords. Same or mutually friendly = 5, friend and neutral = 4, neutral and neutral = 3, friend and enemy = 2, neutral and enemy = 1, mutual enemies = 0. [Muhurta Chintamani 6.27–29, 6.37](https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6) · [Maitreya Graha Maitram](https://saravali.github.io/astrology/koota_graha.html) |
| Gana · 6 | Use published nakshatra groups and the directional table with bride rows and groom columns. A zero or one with a mixed Rakshasa pairing is flagged. Check shared-sign/different-star relief or mutual friendship of the Moon sign or Moon Navamsha rulers. Treat a common ruler as equivalent to friendship for this exception. [Maitreya Gana](https://saravali.github.io/astrology/koota_gana.html) · [Muhurta Chintamani 6.33, 6.36](https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6) · [Raman, Marriage](https://www.panchanga.lv/wp-content/uploads/2020/06/Muhurta_Raman.pdf#page=43) |
| Bhakoot · 7 | Count Moon signs inclusively both ways. 2/12, 5/9 and 6/8 earn zero. Shared lord relief, or mutual friendship with clean raw Nadi and Tara as read in 6.32. The verse also describes a strength-based Navamsha exception that needs astrologer review. 6.33 states a broader friendship exception. Keep the more explicit 6.32 conditions for automation. [Muhurta Chintamani 6.31–33](https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6) · [Maitreya Rasi](https://saravali.github.io/astrology/koota_rasi.html) |
| Nadi · 8 | Use 6.34's nine stars per group. Different groups earn 8. For equal groups show the 6.36 exceptions for the same Moon sign with different stars, the same star in different signs, and the same star in different padas. Raman describes some same-star/pada practices with additional qualifications. This profile follows the cited verse. [Muhurta Chintamani 6.34, 6.36](https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6) · [Maitreya Nadi](https://saravali.github.io/astrology/koota_nadi.html) · [Raman, Marriage](https://www.panchanga.lv/wp-content/uploads/2020/06/Muhurta_Raman.pdf#page=43) |

The scoring tables are in [matching-data.ts](../../backend/src/engine/matching-data.ts). Ordered factors total 36. A parihara affects the displayed dosha status. Point restoration is a separate and disputed policy, so this report preserves the raw table score. The sources document variant usage but do not measure which variant is most prevalent. PyJHora's current Tara function awards points for the remainder classes its table and the classical source exclude. Its Vashya array and Graha Maitri point scale also differ. Varna, Vashya and Gana can change when the charts switch roles. Tara, Yoni, Graha Maitri, Bhakoot and Nadi are symmetric.

### Moon, Manglik and broader review

- Astronomy Engine apparent geocentric Moon with Vyotish's Lahiri/Chitra Paksha correction. Matching reads the shared Kundli result's unrounded longitude, sign, nakshatra and pada. Classification at a cusp belongs to the Kundli engine.
- Manglik uses whole-sign houses 1, 2, 4, 7, 8 and 12 from Lagna, Moon and Venus, as in [Drik Panchang](https://www.drikpanchang.com/jyotisha/mangal-dosha/mangal-dosha-calculator.html?lang=en). Raman's Kerala list omits the 1st. Retain the existing own-sign/exaltation convention and show the comparison when both charts have active placements. For matching only, use Raman's expressly described house-sign relief per reference. The same-sign conjunction and broader Leo/Aquarius and Lagna exceptions in his tradition require confirmation of aspect/orb and school policy before adoption. [Raman, Kuja Dosha](https://www.panchanga.lv/wp-content/uploads/2020/06/Muhurta_Raman.pdf#page=45) · [PanchangBodh scoring example](https://panchangbodh.com/samples/marriage-report/v4/vivah-bodh_en.pdf#page=15)
- South Indian Dasha Koota/Porutham commonly combines Dina, Gana, Mahendra, Stri Dirgha, Yoni, Rasi, Rasyadhipati, Vashya, Rajju and Vedha, with local variants. Rajju and Vedha in particular have separate checks. Conversion to an Ashtakoota total would mix methods. [Raman, Marriage](https://www.panchanga.lv/wp-content/uploads/2020/06/Muhurta_Raman.pdf#page=38) · [PyJHora South](https://github.com/naturalstupid/PyJHora/blob/main/src/jhora/horoscope/match/compatibility.py)
- Manglik is reported separately. A qualified astrologer can consider Lagna, the 7th house and its lord, Venus, Jupiter, the full Navamsha and the timing of Dashas and Dasha Sandhi. These need synthesis across two charts and have no point weights in the chosen profile. A Moon Navamsha ruler comparison is used only for the Gana exception.
- Use descriptive score bands below 18, 18 to below 25, 25 to below 33 and 33 to 36. Bands describe the score; clinical, financial or relationship predictions are outside this report. [Published alternative bands and example](https://askmykundli.com/kundli-matching)

## Baseline audit

| Rule | Previous behavior | Severity | Correction |
|---|---|---|---|
| Moon and boundaries | Shared Kundli Moon, but redundant planet calculation in route and incorrect Vashya assignments. | Wrong score around group boundaries | Read shared Moon once per chart and split at exact 15° only where applicable. |
| Varna | Correct group order and direction, bare attributes. | Wording | Explain the traditional rank comparison. |
| Vashya | Split Aries, Taurus, Leo, Scorpio, and used a symmetric food shortcut. Capricorn's second group was Human. | Wrong score | Explicit ordered signs and 5×5 table. |
| Tara | Scores correctly in both directions. Hindi results lacked explanations. | Wording | Preserve inclusive rule and expose both directional classes and counts. |
| Yoni | Correct animal mapping. Collapsed all intermediate relationships to 2. | Wrong score | Use the full matrix. |
| Graha Maitri | Exact natural groups, older score ladder. | Method difference | Use both directions and the documented Maitreya scale. |
| Gana | Correct groups, symmetric shortcuts and no relief. | Wrong score / missing rule | Directional matrix plus sign, Moon D9 and shared sign/star checks. |
| Bhakoot | Restored all 7 points for same or mutually friendly rulers, without checking Tara or Nadi. | Wrong score / missing rule | Preserve base 0, evaluate the narrow exception and disclose the reason. |
| Nadi | Correct groups after Kundli revamp, with no relief. | Missing rule | Evaluate sourced 6.36 exceptions and keep raw points. |
| Manglik | Raw three-reference checks, own sign/exaltation only, pair balancing wording. | Missing rule / wording | Add sourced per-reference exceptions only to matching and show both active flags and pairing status. |
| App output | Raw total and English detail in both languages. | Wording | Localized table and statuses, descriptive bands and full-review note. |


## Reference checks on dated fixtures

The [expected results and reference outputs](../../backend/test/fixtures/matching-reference.json) contain 25 synthetic pairs in New Delhi (28.6139° N, 77.209° E, Asia/Kolkata). Timestamps are UTC. Order within each score is Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, Nadi.

- PyJHora North uses the upstream compatibility functions and star counters at [commit 6fca147](https://github.com/naturalstupid/PyJHora/blob/6fca1477ce868459d95fe8227e0c0e55803ea134/src/jhora/horoscope/match/compatibility.py), with fresh [Swiss Ephemeris Lahiri](https://www.astro.com/ftp/swisseph/doc/swisseph.htm) Moon positions from each UTC timestamp. All 25 pairs agree on both Moon signs, nakshatras and padas. Vashya uses its alternate matrix and an approximate pada-based sign split. Its Varna array yields the opposite directional outcome on some fixtures. Its executable Tara method awards instead of excluding remainders 3, 5 and 7. That method conflicts with its own table and the text. Maitri uses its lower 0.5 neutral/enemy result. These are upstream rule differences, with a source conflict in Tara and Varna.
- [Sheela Goklani's browser calculator](https://www.astrosheelagoklani.com/kundli-matching) uses its own Moon code and its published Drik-derived score matrices. The audit ran its public browser modules against each timestamp locally. It agrees on both Moon identities in 23 pairs. At the Swati–Vishakha and Libra–Scorpio cusp minutes it places the bride's Moon on the preceding side. Those differences flow into the affected kootas. Swiss Ephemeris agrees with Vyotish at both cusps. Its other differences come from the Vashya and Yoni matrices, the row/column convention for Gana, and the neutral/enemy Maitri scale. These are observations of this calculator and do not establish Drik Panchang parity.
- Reference scores below are direct executable results. Both comparisons cover the eight raw points. Chintamani parihara and per-reference Manglik statuses are covered by the automated fixture assertions and source review. The comparator outputs do not establish independent parity for those supplemental rules.

| Synthetic pair | Vyotish | PyJHora | Sheela Goklani | PyJHora differences | Sheela Goklani differences |
|---|---|---|---|---|---|
| nadi-exact-same-star-pada | 28 (1, 2, 3, 4, 5, 6, 7, 0) | 25 (1, 2, 0, 4, 5, 6, 7, 0) | 28 (1, 2, 3, 4, 5, 6, 7, 0) | Tara | All equal |
| nadi-same-star-different-padas | 28 (1, 2, 3, 4, 5, 6, 7, 0) | 25 (1, 2, 0, 4, 5, 6, 7, 0) | 28 (1, 2, 3, 4, 5, 6, 7, 0) | Tara | All equal |
| nadi-same-sign-different-stars | 20 (1, 2, 3, 1, 5, 1, 7, 0) | 17 (1, 2, 0, 1, 5, 1, 7, 0) | 19 (1, 2, 3, 1, 5, 0, 7, 0) | Tara | Gana |
| gana-active | 9 (0, 1, 3, 1, 3, 1, 0, 0) | 5 (0, 0, 0, 1, 3, 1, 0, 0) | 8 (0, 1, 3, 1, 3, 0, 0, 0) | Vashya, Tara | Gana |
| gana-moon-d9-relief | 16.5 (0, 1, 1.5, 2, 3, 1, 0, 8) | 15.5 (0, 0, 1.5, 2, 3, 1, 0, 8) | 16.5 (0, 1, 1.5, 3, 3, 0, 0, 8) | Vashya | Yoni, Gana |
| vashya-different-by-role | 24.5 (0, 0, 1.5, 2, 1, 5, 7, 8) | 26 (0, 2, 1.5, 2, 0.5, 5, 7, 8) | 26 (0, 1, 1.5, 2, 0.5, 6, 7, 8) | Vashya, Maitri | Vashya, Maitri, Gana |
| vashya-different-by-role-swapped | 27.5 (1, 1, 1.5, 2, 1, 6, 7, 8) | 28 (1, 2, 1.5, 2, 0.5, 6, 7, 8) | 26 (1, 1, 1.5, 2, 0.5, 5, 7, 8) | Vashya, Maitri | Maitri, Gana |
| bhakoot-friendly-clean | 21 (1, 2, 3, 1, 5, 1, 0, 8) | 18 (1, 2, 0, 1, 5, 1, 0, 8) | 20 (1, 2, 3, 1, 5, 0, 0, 8) | Tara | Gana |
| gana-different-by-role | 25 (1, 2, 3, 1, 5, 5, 0, 8) | 22 (1, 2, 0, 1, 5, 5, 0, 8) | 26 (1, 2, 3, 1, 5, 6, 0, 8) | Tara | Gana |
| gana-different-by-role-swapped | 26 (1, 2, 3, 1, 5, 6, 0, 8) | 23 (1, 2, 0, 1, 5, 6, 0, 8) | 25 (1, 2, 3, 1, 5, 5, 0, 8) | Tara | Gana |
| bhakoot-68-present | 19 (0, 1, 3, 1, 1, 5, 0, 8) | 14.5 (0, 0, 0, 1, 0.5, 5, 0, 8) | 19 (0, 0.5, 3, 1, 0.5, 6, 0, 8) | Vashya, Tara, Maitri | Vashya, Maitri, Gana |
| yoni-intermediate-3 | 19.5 (0, 1, 1.5, 3, 1, 5, 0, 8) | 18 (0, 0, 1.5, 3, 0.5, 5, 0, 8) | 19.5 (0, 0.5, 1.5, 3, 0.5, 6, 0, 8) | Vashya, Maitri | Vashya, Maitri, Gana |
| bhakoot-68-cancelled | 10.5 (0, 0, 1.5, 3, 5, 1, 0, 0) | 12 (1, 0.5, 1.5, 3, 5, 1, 0, 0) | 10.5 (0, 1, 1.5, 3, 5, 0, 0, 0) | Varna, Vashya | Vashya, Gana |
| nadi-same-star-different-signs | 17 (0, 1, 3, 4, 3, 6, 0, 0) | 13 (0, 0, 0, 4, 3, 6, 0, 0) | 17 (0, 1, 3, 4, 3, 6, 0, 0) | Vashya, Tara | All equal |
| bhakoot-59-present | 24.5 (1, 2, 1.5, 1, 5, 6, 0, 8) | 24.5 (1, 2, 1.5, 1, 5, 6, 0, 8) | 25.5 (1, 2, 1.5, 2, 5, 6, 0, 8) | All equal | Yoni |
| very-low-score | 4.5 (0, 1, 1.5, 1, 1, 0, 0, 0) | 3 (0, 0, 1.5, 1, 0.5, 0, 0, 0) | 4.5 (0, 0.5, 1.5, 1, 0.5, 1, 0, 0) | Vashya, Maitri | Vashya, Maitri, Gana |
| bhakoot-212-same-lord | 18.5 (1, 1, 1.5, 2, 5, 0, 0, 8) | 17 (0, 0.5, 1.5, 2, 5, 0, 0, 8) | 18.5 (1, 1, 1.5, 2, 5, 0, 0, 8) | Varna, Vashya | All equal |
| bhakoot-68-friendly-but-nadi-present | 14.5 (1, 0, 1.5, 1, 5, 6, 0, 0) | 16.5 (1, 2, 1.5, 1, 5, 6, 0, 0) | 15.5 (1, 1, 1.5, 1, 5, 6, 0, 0) | Vashya | Vashya |
| maximum-36 | 36 (1, 2, 3, 4, 5, 6, 7, 8) | 33 (1, 2, 0, 4, 5, 6, 7, 8) | 35 (1, 2, 3, 4, 5, 5, 7, 8) | Tara | Gana |
| nakshatra-ingress-minute | 20 (1, 2, 3, 1, 5, 1, 7, 0) | 17 (1, 2, 0, 1, 5, 1, 7, 0) | 28 (1, 2, 3, 4, 5, 6, 7, 0) | Tara | Yoni, Gana, bride Moon |
| makara-to-kumbha-ingress-minute | 28 (1, 2, 3, 4, 5, 6, 7, 0) | 25 (1, 2, 0, 4, 5, 6, 7, 0) | 28 (1, 2, 3, 4, 5, 6, 7, 0) | Tara | All equal |
| rashi-ingress-minute | 17 (0, 1, 3, 4, 3, 6, 0, 0) | 13 (0, 0, 0, 4, 3, 6, 0, 0) | 28 (1, 2, 3, 4, 5, 6, 7, 0) | Vashya, Tara | Varna, Vashya, Maitri, Bhakoot, bride Moon |
| makara-vashya-split-minute | 26.5 (1, 0.5, 3, 4, 5, 6, 7, 0) | 25 (1, 2, 0, 4, 5, 6, 7, 0) | 28 (1, 2, 3, 4, 5, 6, 7, 0) | Vashya, Tara | Vashya |
| manglik-some-references-relieved | 17 (1, 1, 3, 2, 4, 6, 0, 0) | 15 (1, 2, 0, 2, 4, 6, 0, 0) | 18 (1, 1, 3, 3, 4, 6, 0, 0) | Vashya, Tara | Yoni |
| manglik-all-references-relieved | 26 (0, 0.5, 1.5, 2, 1, 6, 7, 8) | 26 (0, 1, 1.5, 2, 0.5, 6, 7, 8) | 24 (0, 1, 1.5, 1, 0.5, 5, 7, 8) | Vashya, Maitri | Vashya, Yoni, Maitri, Gana |

## Changelog for content and astrology

- The results now show the natal Moon profile for each chart, both partners’ attributes for each factor, and an explanation of the points in English or Hindi.
- The Vashya and Yoni shortcuts are replaced with full score tables. Gana uses the published bride–groom order and Graha Maitri shows both rulers’ natural relationships.
- Bhakoot, Nadi and Gana show whether a documented exception applies. The raw score remains comparable across reports. Manglik lists Mars houses from Lagna, Moon and Venus and explains chart-specific exceptions or pair balancing.
- Score bands describe the result of a traditional method. The page directs users to a full chart review for relationship interpretation.

## Editorial review needed

Confirm whether the astrology team prefers restoring any Bhakoot or Nadi points after relief, a different reading of same-star/different-pada relief, or a named broader Manglik cancellation school. These conventions can change published totals or classifications. The cited raw-score profile and limited, traceable exception rules are the workspace implementation. P11 specialist review remains open.

## BMAD review

- Verified all 25 dated score snapshots and exact shared-cusp classification. Added checks for swapped chart roles, 36/36, a 4.5/36 low score, all three Bhakoot patterns, Nadi variations, Gana Moon Navamsha relief and partial versus complete Manglik house-sign relief.
- Reviewed the route contract, the no-store header and the unchanged Kundli entrance points. Hindi display uses the existing Kundli sign, planet and nakshatra names with matching-specific text.
- Backend suite passed 820 tests. TypeScript and changed-file Biome checks passed. Astro check reported zero errors and warnings, with existing hints. The Chromium browser pass covered English and Hindi matching, a keyboard-scrollable table at 360 px, and the original Kundli generation regressions.
- Workspace review complete. Production deployment and specialist verification are separate release gates.

## Release readiness

- Wrangler packaged the backend successfully in dry-run mode. The Astro production-mode build and Cloudflare output finalizer completed using the local preview API.
- The browser regression passed, including the mobile Hindi result's axe WCAG checks. The local browser preview was also exercised directly with the New Delhi fixture and the real matching endpoint in English and Hindi. Both returned 28/36, showed the same-nakshatra/different-pada Nadi cancellation and sent an uncached POST.
- The new frontend expects the enriched matching response. Once D8 approval is recorded, release the backend first, verify the response and no-store header, then publish the frontend and repeat the two production browser checks.

## Production release · 4 December 2026

- The owner approved the raw-score profile and the separate dosha status. [Backend revision](https://github.com/bhatisanjay28/Astro-Backend/commit/da9d5012770b0cd1e89cb560e57dfec20660b989) deployed first through [GitHub Actions](https://github.com/bhatisanjay28/Astro-Backend/actions/runs/47270243718). The matching endpoint returned 28/36, 36/36 and 4.5/36 for the representative fixtures with the expected dosha codes, production CORS and a no-store response.
- [Frontend revision](https://github.com/bhatisanjay28/Astro-Frontend/commit/fb2deb11c6fb2f8c646991b280d314814307286c) passed [CI](https://github.com/bhatisanjay28/Astro-Frontend/actions/runs/47270351989) and Cloudflare Pages deployment. Chromium verified both live pages using New Delhi autocomplete and the same-star, different-pada fixture. Both showed 28/36 and the Nadi cancellation in the page language, with eight table rows, keyboard focus on the mobile scroll region, and a clean URL.
