# Zodiac Sign Compatibility audit · 5 December 2026

## BMAD story and acceptance

As a visitor comparing two signs, I want to understand how the score was calculated, what the pairing may find easy or difficult, and where to compare two birth charts.

- Keep the English and Hindi hubs, the existing wheel-order pair URLs, six relationship readings, tips and related links.
- Show one formula-derived editorial score and its main factors. Preserve ordered API compatibility and verify all 144 inputs.
- Audit the existing texts and compare 20 pairs against two published Western references. Record unresolved editorial and language work.
- Follow the [frontend instructions](../../frontend/AGENTS.md) and Modern Web Guidance guides `forms` and `accessibility`. Keep native labeled selects, a keyboard-operable method disclosure and a polite result region with completed updates. Use language metadata for English passages within the Hindi interface.

## Step 0 · Baseline assumptions

The picker accepts Western tropical Sun-sign slugs. It takes no birth date, location or time and does no ephemeris calculation. Sanskrit labels in the UI were sign glosses. “Your sign” and “We compare the charts” blurred the distinction from Kundli. The hub form routes to one of 78 canonical pair pages in each language. All 144 ordered lookups are accepted by the API. Reversed off-diagonal URLs have no static page. The picker canonicalizes either order.

The backend calculates one overall score and six category scores, displayed as points out of 95. The categories are Love, Sexual, Friendship, Communication, Trust and Emotional. There is also a verdict, rating band, sign facts and unscored tips. The category offsets were fixed rules layered over the overall score. Pair prose is versioned static editorial content. The public endpoints perform no text generation. The original content history records the team's writing pipeline and owner sign-off.

[Scoring engine](../../backend/src/engine/sign-compatibility.ts) · [Sign reference tables](../../backend/src/data/sign-compatibility/reference.ts) · [Pair prose](../../backend/src/data/sign-compatibility/pairs.json) · [API](../../backend/src/routes/v1/compatibility.ts) · [Frontend copy](../../frontend/src/lib/i18n/compatibility.ts) · [Renderer](../../frontend/src/scripts/compatibility-render.ts) · [Original decisions](../../_bmad-output/zodiac-compatibility/decisions.md)

## Step 1 · Sources and disagreements

### Western Sun-sign reading

- Element groups are fire (Aries, Leo, Sagittarius), earth (Taurus, Virgo, Capricorn), air (Gemini, Libra, Aquarius) and water (Cancer, Scorpio, Pisces). Cafe Astrology emphasizes same-element affinity. Astrology.com also highlights fire–air and earth–water and discusses potential attraction and friction in oppositions. Inferences across both sites support these qualitative starting points. The sources give no broad adoption data for any numerical Sun-sign formula. [Cafe Astrology element method](https://cafeastrology.com/articles/love-in-the-zodiac.html) · [Astrology.com method overview](https://www.astrology.com/amp/article/love-relationship-astrology-a-cosmic-guide-to-compatibility/)
- Cardinal (Aries, Cancer, Libra, Capricorn), fixed (Taurus, Leo, Scorpio, Aquarius) and mutable (Gemini, Virgo, Sagittarius, Pisces) describe initiation, persistence and adaptation as interpretive themes. Polarity alternates around the wheel, with positive fire/air and negative earth/water. Treat the terms as traditional classifications, without inferring gender or relationship quality. Western trines already encode same element, and sextiles and oppositions already encode complementary elements. Further points for modality or polarity would partially count the same geometry twice. The current element modifier already adds weight correlated with aspect. [Ptolemy, Tetrabiblos I.11–13](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/1B%2A.html) · [Astrology.com pair treatment](https://www.astrology.com/love/compatibility/aries-taurus.html)
- Ptolemy gives 60°, 90°, 120° and 180° as major sign relationships and discusses adjacent signs and five-sign gaps under disjunction. Cafe Astrology calls the latter semi-sextile and quincunx and gives them separate color ratings. Traditional domiciles and exaltations come from a different part of astrology. Using the ruler of one sign as if placed in its partner sign is a Vyotish editorial heuristic. A real chart calculation uses the planets' actual positions and the angular distance between them. Cafe Astrology's qualitative labels, Astrology.com's narrative and Ptolemy do not establish numerical weights for this heuristic. [Tetrabiblos I.13, I.16–19](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/1B%2A.html) · [Cafe Astrology color key](https://cafeastrology.com/ariessunsigncompatibility.html) · [Astrodienst on synastry](https://www.astro.com/astrowiki/en/Synastry)
- Traditional and modern rulership conventions differ for Scorpio, Aquarius and Pisces. Astrology.com discusses Mars and Pluto for Scorpio. Vyotish's existing weights use traditional rulers, in line with both the classical Western table and the traditional lords verified in Matching. Modern rulership appears as context. [Tetrabiblos I.17](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/1B%2A.html) · [Astrology.com Aries–Scorpio](https://www.astrology.com/love/compatibility/aries-scorpio.html) · [Matching table](../../backend/src/engine/matching-data.ts)

### Vedic Moon-sign and chart comparison

The labels are inclusive counts between the two sidereal Moon signs, with one direction from each sign. An opposition is 7/7. “1/7” describes the first–seventh axis in house terminology, so the table gives both 1/1 and 7/7 separately.

| Moon-sign relation | Raw Bhakoot in our Matching profile | Traditional context |
|---|---:|---|
| 1/1 | 7 | Same sign. The Moon stars and padas can still differ. |
| 7/7 | 7 | Opposite signs, generally favorable in the Rashi Kuta account. Some compendia additionally distinguish the Cancer–Capricorn and Leo–Aquarius axes by their rulers. |
| 2/12 | 0 | One of the three flagged configurations. Raman distinguishes the two role directions. |
| 3/11 | 7 | A favorable distance in the common Bhakoot table. |
| 4/10 | 7 | A favorable distance in the raw table. Some compendia qualify individual pairs by ruler relationships. |
| 5/9 | 0 | A flagged configuration. Raman gives different readings by direction. |
| 6/8 | 0 | A flagged configuration. Some schools distinguish same-lord or friendly-lord cases and treat one direction differently. |

[Muhurta Chintamani 6.31–33](https://vedicpupil.in/hi/library/books/muhurta-chintamani/chapter-6) · [Shri Lal Bahadur Shastri National Sanskrit University Panchang, p. 88](https://www.slbsrsv.ac.in/sites/default/files/Panchang_2025-26.pdf#page=90) · [B. V. Raman, Muhurtha, Rasi Kuta](https://www.lakshminarayanlenasia.com/articles/muhurta.pdf#page=46) · [Maitreya Rasi](https://saravali.github.io/astrology/koota_rasi.html)

Graha Maitri compares the Moon-sign lords in both directions. A planet's natural classification toward another can differ from the reverse. Vyotish combines the directions into one symmetric result. It uses 5 for the same ruler or mutual friendship, 4 for friend/neutral, 3 for neutral/neutral, 2 for friend/enemy, 1 for neutral/enemy and 0 for mutual enmity. Other tables use 0.5 for neutral/enemy. Natural friendship and chart-dependent friendship are distinct. The Western ruler-dignity adjustment makes no use of the Maitri ladder. [Brihat Parashara Hora Shastra 3, natural and temporal relationships](https://parashara.net/index.php?page=chapter3) · [Maitreya Graha Maitram](https://saravali.github.io/astrology/koota_graha.html) · [Verified Matching profile](kundli-matching-audit.md)

Ashtakoota totals Varna (1), Vashya (2), Tara (3), Yoni (4), Graha Maitri (5), Gana (6), Bhakoot (7) and Nadi (8). Gana and Nadi require the Moon's nakshatra. Relevant relief can require pada, Moon Navamsha and other koota results. Vashya can require the Moon's exact degree. Some factors such as Gana use ordered chart roles. Vyotish Matching keeps Bhakoot's raw points and reports shared-lord relief separately, or reports mutual-friend relief when raw Nadi and both Tara directions are clean. Broader traditions accept other exceptions. The owner previously selected the documented Matching profile. A sign-only page can show the raw Bhakoot distance and the Graha Maitri points if it uses sidereal Moon signs, while the full report needs birth data. [Muhurta Chintamani 6.22–37](https://vedicpupil.in/hi/library/books/muhurta-chintamani/chapter-6) · [Maitreya Gana](https://saravali.github.io/astrology/koota_gana.html) · [Maitreya Nadi](https://saravali.github.io/astrology/koota_nadi.html) · [Vyotish Matching audit](kundli-matching-audit.md)

### How other platforms present compatibility

| Platform | What the public example shows |
|---|---|
| Cafe Astrology | Published Sun-sign geometry color key and written interpretations. Separate Moon, Venus and synastry readings. [Sun-sign guide](https://cafeastrology.com/sunsigncompatibility.html) · [Example and color key](https://cafeastrology.com/ariessunsigncompatibility.html) |
| Astrology.com | Pair narratives with rulers, elements and modalities, plus an overview of the element heuristic. The reviewed pages give prose and no reproducible numerical weights. [Love index](https://www.astrology.com/compatibility/zodiac-signs/love.html) · [Method overview](https://www.astrology.com/amp/article/love-relationship-astrology-a-cosmic-guide-to-compatibility/) |
| GaneshaSpeaks | Pair narratives and percentage-oriented headings in the reviewed example. No reproducible percentage weights were visible. [Sign compatibility](https://www.ganeshaspeaks.com/zodiac-signs/compatibility/) · [Taurus–Aries example](https://www.ganeshaspeaks.com/zodiac-signs/compatibility/taurus-aries/) |
| AstroSage | Birth-data form and a description of eight kootas. Its public directional Bhakoot prose treats some directions differently from the project's symmetric raw profile. The public description alone cannot establish its calculator's internal handling of every exception. [AstroSage Matching](https://www.astrosage.com/freechart/matchmaking.asp) |
| Astro-Seek | Lists partner horoscopes and synastry as chart tools. The detailed calculator page was inaccessible to the research tool, so its weights could not be verified. [Astro-Seek tool index](https://www.astro-seek.com/) |
| Co–Star | Describes compatibility through friends' natal charts and individual placements. The reviewed public material describes the inputs and readings, without a reproducible algorithm. [Advanced readings](https://www.costarastrology.com/advanced-readings) · [FAQ](https://www.costarastrology.com/faq/) |

Within astrology, a whole-chart comparison adds placements and relationships a single luminary sign cannot supply. Real relationship choices depend on observed behavior, safety, values and communication. A longitudinal analysis of Swedish marriage and divorce records found no consistent support for the tested Sun-sign compatibility predictions. This audit can verify calculations, source alignment and presentation. It cannot certify relationship outcomes. [Cafe Astrology Sun-sign guide](https://cafeastrology.com/sunsigncompatibility.html) · [Astrodienst synastry](https://www.astro.com/astrowiki/en/Synastry) · [Helgertz and Scott, Genus, 2020](https://link.springer.com/article/10.1186/s41118-020-00103-5)

## Steps 2–3 · Logic and content findings

- All 144 ordered combinations return a single canonical record. Reverse order changes the echoed request only. All 12 same-sign pairs give 80 and have separate authored readings. Overall results range from 38 to 91 and use five bands. Compare the rendered result, category scores and text field by field in the [full pair audit](zodiac-compatibility-pair-audit.md).
- The old category boosts were deterministic. Love always added four points, sexuality added two or six, and water automatically added two to the emotional score. Communication and trust were adjusted by aspect classes without looking at the category text. Taurus–Leo's trust scored 37 even though the reading gives both partners a strong loyalty theme. Aries–Libra's trust scored 51 while its attraction themes were favorable. The former highlights a mismatch between broad arithmetic and the specificity of the prose. A single score allows each category to explain strengths and tensions directly.
- The old method copy claimed that modality affected the score. It is display-only, as is polarity. The ruler note used the same mutual-detriment wording for mutual falls and for placements across different angles. Cancer–Scorpio is a mutual fall. Libra–Scorpio has two detriments at a 30° sign separation. Gemini–Virgo has shared Mercury and Mercury exalted in Virgo, but the shared-ruler note hid the exaltation.
- The 12 traditional rulers match the verified Matching list in wheel order. Sign distance is interpreted differently. Western Aries–Leo is a trine (91) and the same sign-name distance for two sidereal Moons is a raw 5/9 Bhakoot (0/7). Western Aries–Cancer is a square (38); the Moon-sign 4/10 distance earns 7/7. A Western sign selection cannot establish either person's Moon sign, Gana, Nadi or Bhakoot relief.
- The baseline Hindi page served English verdicts, category descriptions, tips and ruler notes. The first revision translated the interface and labeled the English editorial passages for screen readers. The [Hindi follow-up](#bmad-follow-up--hindi-pair-readings) adds the full Hindi edition.
- The corpus was scanned for exact and near duplicates across all verdicts, categories and individual tips. The pair audit gives the threshold and each original collision. Revisions retain practical, pair-specific advice. Searches for literal guarantees and marriage prohibitions supplement editorial review and can miss implied claims.

## Step 4 · Model decision

The owner selected **Western with one editorial score** on 5 December. Keep the existing overall calculation and describe its weights as Vyotish's choices. This gives returning visitors the same overall results and leaves each relationship category free to discuss its actual theme. The other options were the existing seven-score view, which makes unsupported distinctions between relationship categories, and a separate Vedic Moon-sign preview, which would require clear Moon-sign inputs and would give only a partial Matching result. The source comparison supports retaining a familiar qualitative Western Sun-sign lens and linking directly to the existing Kundli Matching workflow.

## Steps 5–6 · Experience and calculation copy

The pickers ask for the user's and partner's Sun signs. The hub links to the existing Sun Sign calculator. The result shows **Why this score** with the distance's base points, the element adjustment and the ruler adjustment when it changes the score. The relationship cards and tips remain. The score details and Kundli Matching link appear in both languages.

The revised “How we calculate this” section explains that the starting score comes from the distance around the Western tropical zodiac and that elements and traditional rulers adjust it. The expandable note gives the exact base values (80, 54, 78, 45, 88, 48, 62 in distance order), the element adjustments (+3/0/−3), the per-direction dignity adjustments (+3/0/−4), the combined dignity cap (−6 to +5), and the shared-ruler bonus (+1 or +2). Same-sign pairs skip the ruler adjustments. The resulting index is constrained to 35–95 points. Modality and polarity describe the pairing. The scope note explains what the editorial index offers and links to birth-chart comparison. [English and Hindi copy](../../frontend/src/lib/i18n/compatibility.ts)

## Changelog

| Before | Workspace change |
|---|---|
| Generic sign labels and a promise to compare charts | Western tropical Sun-sign context, explicit picker labels and accurate loading copy |
| One overall rating and six numbers derived from category offsets | One public overall rating and the same six reading cards. Legacy category fields remain in the API for existing clients. |
| Modality claimed as part of the formula | One set of bilingual method copy discloses the factors, points and scope |
| Libra and Scorpio metadata both listed October 23 | The approximate Libra range ends on October 22, consistent with the Sun Sign calculator |
| Ruler notes grouped distinct dignities under mutual detriment or hid a scored exaltation | Each relevant ruler placement is named using the dignity the engine evaluates |
| English reading appeared on Hindi pages without language labeling | Hindi controls, score factors, method and full readings. An older API response is explicitly labeled as English. |
| Repeated tips and deterministic claims in sampled fields | Rewrote the three detected near-duplicate tips and softened specific claims about timing, ease and incompatibility |

## Steps 1 and 7 · Twenty reference spot checks

Cafe uses a geometry color band and narrative. The linked Astrology.com examples offer a second published narrative. Differences below concern interpretive emphasis and scale, since both comparators publish prose without a numerical table on these pages. These checks cover all seven sign distances, same sign, opposite sign, shared ruler with different elements and ordinary favorable and challenging combinations.

| Pair | Vyotish | Cafe Astrology's emphasis | Astrology.com's emphasis and comparison |
|---|---:|---|---|
| Aries–Aries | 80 Strong | Same-sign intensity and shared drive. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | Fiercer competition alongside energy. Vyotish keeps the same-sign boost and describes leadership friction. [Pair](https://www.astrology.com/love/compatibility/aries-aries.html) |
| Aries–Taurus | 48 Challenging | Different pace and priorities. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | More emphasis on balancing passion and patience. Vyotish's adjacent-sign base and Mars detriment produce a lower editorial band. [Pair](https://www.astrology.com/love/compatibility/aries-taurus.html) |
| Aries–Gemini | 81 Strong | Independence and shared activity, with debating friction. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | Physical and intellectual rapport with spirited debate. Theme agrees with a fire–air sextile. [Pair](https://www.astrology.com/love/compatibility/aries-gemini.html) |
| Aries–Cancer | 38 Very challenging | Autonomy versus emotional security. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | Attraction and a chance to learn mutual care. Vyotish gives the square, fire–water contrast and Mars fall more numerical emphasis. These signs are 90° apart. [Pair](https://www.astrology.com/love/compatibility/aries-cancer.html) |
| Aries–Leo | 91 Excellent | Fire-sign ease with pride and leadership conflict. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | Admiration and competition. Vyotish adds three points for the Sun's exaltation in Aries. [Pair](https://www.astrology.com/love/compatibility/aries-leo.html) |
| Aries–Virgo | 48 Challenging | Speed versus careful review, with room to learn. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | Similar tension between action and detail. Vyotish's quincunx gives an adjustment-heavy reading. [Pair](https://www.astrology.com/love/compatibility/aries-virgo.html) |
| Aries–Libra | 59 Mixed | Opposite styles of deciding. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | Opposite signs' attraction and complementarity. Vyotish's dual-detriment adjustment offsets the complementary element bonus. [Pair](https://www.astrology.com/love/compatibility/aries-libra.html) |
| Aries–Scorpio | 46 Challenging | Shared intensity with different emotional recovery styles. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | More weight on shared Mars and modern Pluto. Vyotish gives a one-point shared-ruler bonus, with quincunx and fire–water contrast dominating. [Pair](https://www.astrology.com/love/compatibility/aries-scorpio.html) |
| Aries–Sagittarius | 88 Excellent | Adventure, enthusiasm and mutual space. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | Shared exploration and energy. Vyotish lands in the same favorable qualitative territory. [Pair](https://www.astrology.com/love/compatibility/aries-sagittarius.html) |
| Aries–Capricorn | 44 Challenging | Independence versus planning and structure. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | Speed versus careful goals. Vyotish gives Mars and Saturn a net −1, keeping emphasis on the square. [Pair](https://www.astrology.com/love/compatibility/aries-capricorn.html) |
| Aries–Aquarius | 77 Strong | Independence and shared enthusiasm for new ideas. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | Strong friendship and creative collaboration. Vyotish's Saturn-in-Aries fall brings the otherwise favorable sextile down four points. [Pair](https://www.astrology.com/love/compatibility/aries-aquarius.html) |
| Aries–Pisces | 51 Challenging | Gentleness can complement directness, alongside different needs. [Cafe](https://cafeastrology.com/ariessunsigncompatibility.html) | More optimistic about reciprocal support. Vyotish weights adjacent-sign distance and elemental contrast. [Pair](https://www.astrology.com/love/compatibility/aries-pisces.html) |
| Taurus–Gemini | 51 Challenging | A contrast between stability and novelty, and different conversation tempos. [Cafe](https://cafeastrology.com/taurussunsigncompatibility.html) | Both can learn through adjustment. Vyotish starts at 54 for adjacent signs and applies the earth–air reduction. [Pair](https://www.astrology.com/love/compatibility/taurus-gemini.html) |
| Taurus–Cancer | 84 Strong | Warmth, quiet routines and practical care. [Cafe](https://cafeastrology.com/taurussunsigncompatibility.html) | Favorable, with sensitivity and stubbornness to manage. The complementary sextile and lunar exaltation support Vyotish's result. [Pair](https://www.astrology.com/love/compatibility/taurus-cancer.html) |
| Taurus–Leo | 45 Challenging | Commitment and a fixed-sign stalemate. [Cafe](https://cafeastrology.com/taurussunsigncompatibility.html) | Potentially strong affection alongside disputes over control. The overall square emphasizes friction. The old trust score understated the loyalty theme noted in both sources. [Pair](https://www.astrology.com/love/compatibility/taurus-leo.html) |
| Taurus–Virgo | 84 Strong | Very harmonious practical teamwork. [Cafe](https://cafeastrology.com/taurussunsigncompatibility.html) | Similarly favorable, with criticism and stubbornness to manage. Vyotish reduces the trine's 88 by four for Venus in fall. [Pair](https://www.astrology.com/love/compatibility/taurus-virgo.html) |
| Taurus–Libra | 47 Challenging | Shared taste and social-pace differences under a quincunx. [Cafe](https://cafeastrology.com/taurussunsigncompatibility.html) | More favorable emphasis on shared Venus and aesthetics. Vyotish adds two for Venus, with different elements and distance deciding the band. [Pair](https://www.astrology.com/love/compatibility/taurus-libra.html) |
| Taurus–Scorpio | 59 Mixed | Strong draw with emotional and communication differences. [Cafe](https://cafeastrology.com/taurussunsigncompatibility.html) | Both attraction and conflict. Vyotish represents the duality with the opposition band and two detriments. [Pair](https://www.astrology.com/love/compatibility/taurus-scorpio.html) |
| Taurus–Sagittarius | 48 Challenging | Routine and exploration need space to coexist. [Cafe](https://cafeastrology.com/taurussunsigncompatibility.html) | Passion is possible while partners learn each other's needs. Vyotish's prose can acknowledge this within the overall quincunx score. [Pair](https://www.astrology.com/love/compatibility/taurus-sagittarius.html) |
| Taurus–Capricorn | 88 Excellent | Practical alignment with a risk of becoming too serious. [Cafe](https://cafeastrology.com/taurussunsigncompatibility.html) | Sensible partnership with different expressions of ambition and comfort. Vyotish reflects this same-element trine. [Pair](https://www.astrology.com/love/compatibility/taurus-capricorn.html) |

## BMAD review and open items

- The backend tests cover symmetry, all same-sign cases, all 144 complete readings, formula reconstruction, exact duplicate normalized text, ruler terminology and Moon-sign method boundaries. The audit script compares the pinned baseline to all 144 current HTTP responses and checks that the overall values and canonical slugs agree.
- The complete backend suite passed 950 tests. Backend TypeScript, changed-file Biome checks, Astro diagnostics and the local Cloudflare-target build passed. Chromium checked keyboard disclosure, native labels, the 360 px Hindi layout, both Matching links and all 78 sitemap pair URLs per language. Seven axe scans across English light and dark pages and the mobile Hindi result found zero violations.
- The duplicate scan covered 951 pair-specific English fields. It found zero exact duplicates and three near-duplicate tip pairs at baseline. After editing, zero pairs met the 0.35 word-trigram similarity threshold.
- The two external comparators corroborate recurring interpretive themes across 20 pairs. They supply no independent validation of Vyotish's numbers or a specialist review of all 951 prose fields.
- Open for the owner: review the local Hindi edition before production sign-off. The [editorial pass](#hindi-editorial-review) covers the complete catalogue.
- Production rollout awaits the project’s local-build review gate.

## BMAD follow-up · Hindi pair readings

Hindi pages request the Hindi edition of the existing pair endpoint. The translated catalogue uses the same keys and tip order, with the shared engine as the source for scores and astrological facts. English remains the default API edition. Check every ordered lookup for language, completeness, structure and score parity, and review translated fields against their English source.

Apply [the frontend instructions](../../frontend/AGENTS.md) and Modern Web Guidance `accessibility`. Set the result passages' language from the edition actually returned. Preserve the labeled English fallback for older API responses during rollout, and keep the existing polite region for completed results.

The Hindi edition uses versioned copy. All verdicts were written against their English originals. Selected complete readings and flagged category descriptions and tips were also edited against the originals. The remaining fields started with a local IndicTrans2 draft. Review focused on sign-name substitutions, ruler terms, idioms, fragments and changes in the direction of advice. The project serves the resulting text directly. No translation model or service runs in the browser or Worker. [IndicTrans2 model](https://huggingface.co/ai4bharat/indictrans2-en-indic-dist-200M) · [ONNX draft model](https://huggingface.co/naklitechie/indictrans2-en-indic-dist-200M-ONNX-int8)

The Hindi edition has its own `Content-Language` response header. It used `verified: false` during review. The owner approved the updated bilingual release on 5 December 2026, and both editions now return `verified: true` to indicate editorial approval.

### Hindi follow-up verification

- The [bilingual pair audit](zodiac-compatibility-pair-audit.md) exercised 144 ordered lookups per language. All 78 canonical pairs deliver 951 pair-specific fields per edition. Scores, bands, score factors, category keys and tip counts agree across languages. The Hindi scan found two near-duplicate tip pairs before editing and zero exact or near duplicates afterward at the documented threshold.
- The initial pass reviewed all 78 Hindi verdicts and nine full readings against their English counterparts, with additional category and tip edits for flagged issues. Automated checks cover all pairs for nonempty Devanagari prose, canonical sign names in the verdict, matching structure and score parity.
- The backend suite passed 953 tests. Backend TypeScript, changed-file checks, the Astro build and the Cloudflare Worker dry run passed. Chromium verified the Hindi score, verdict, six readings, tips and ruler notes at 360 px, with zero axe violations. It also verified the explicitly labeled English fallback against a simulated older API response.

### Hindi editorial review

Compared the remaining 69 canonical pair readings with the English source and rewrote 774 category descriptions and tips. Together with the earlier reviews, this covers all 951 pair-specific fields. The Hindi uses shorter passages where the English repeats a metaphor. The review preserved the central contrast, which sign each trait describes, the practical action in each tip and relevant traditional astrology terms. It replaced literal errors such as describing a metaphorical “trade” as commerce or reading “lead” as the metal.

The [regenerated bilingual audit](zodiac-compatibility-pair-audit.md) exercised all 144 orders in each language again. The revised Hindi corpus has zero exact duplicates and zero near duplicates at the documented 0.35 threshold. Its highest trigram similarity is 0.238. A sign-name scan found no unexpected named signs in the category prose or tips. The Hindi edition was available in the local preview for owner release review under D8.

All 953 backend tests, TypeScript, the changed-data Biome check and the compatibility browser suite passed. The browser also confirmed that the revised Aries–Gemini copy appears in all six Hindi cards at 360 px.

### Editorial score label

The owner approved naming the result “Vyotish’s editorial score” on the card. Both editions use visible text beside the overall number. The six relationship categories remain qualitative. The existing result structure and language handling follow the frontend instructions and Modern Web Guidance `accessibility`.

The compatibility browser suite verified both score labels, one numerical score, and six qualitative cards. The 360 px Hindi view had zero axe violations. Astro diagnostics and the changed-file Biome check passed.

### Production release · 5 December 2026

- The owner authorized deployment under D8. [Backend commit](https://github.com/bhatisanjay28/Astro-Backend/commit/42d62054ca3e861471f8c52e94d1ec611ef20fb2) passed 953 tests, lint and TypeScript in the [production Worker workflow](https://github.com/bhatisanjay28/Astro-Backend/actions/runs/47508319472). All 288 live API responses matched the release output, including 144 ordered lookups per language and their language headers.
- [Frontend commit](https://github.com/bhatisanjay28/Astro-Frontend/commit/f0cda345be7ead20c2184039375d981beafd5813) passed [CI](https://github.com/bhatisanjay28/Astro-Frontend/actions/runs/47508544700) and [Cloudflare Pages deployment](https://dff752f8.vyotish.pages.dev/compatibility/). The build validated 776 sitemap URLs. Cloudflare invalidated the two compatibility cache prefixes after a Hindi page served the previous release.
- The production browser suite passed in Chromium. It checked the single score and its explanation, six qualitative cards, language parity, links to Kundli Matching, keyboard use and the older API fallback. Axe found zero violations on the sampled English pages in light and dark themes and on the Hindi result at 360 px.
- All 156 public pair pages served the updated page with the expected canonical URL and document language.
