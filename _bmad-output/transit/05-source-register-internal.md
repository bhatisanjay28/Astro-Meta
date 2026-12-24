# 05 — Internal Source Register (NEVER PUBLISH)

**Owner:** Mary (Analyst) · **Status:** INTERNAL ONLY · **Date:** 24 December 2026
**Companion docs:** `01-rules-and-methodology.md`, `02-verified-date-set.md`, `03-verified-transit-dates.json`

> ## ⛔ INTERNAL USE ONLY
> This is the **only** Phase 1 file that may contain third-party names, URLs, package names and competitor leads. It is a build/research artefact under `_bmad-output/transit/`.
> - **Never** ship this file, its source IDs (`SR-xx`), competitor IDs (`C-xx`), names, URLs, tolerances, signed deltas or verification wording in the public website, public API payloads, content library, `.ics`, OG images, metadata, structured data or client JavaScript.
> - Public copy must contain **no external links/names** of any kind and no “verified” wording (D18).
> - Other Phase 1 docs refer to sources only by `SR-xx`; this file is the decoder.
> - Competitor/lead entries are for **pattern awareness only** — no wording, tables, layouts, predictions, images or code were copied from them.

---

## 1. Authority hierarchy used in Phase 1

| Layer | Sources | Role in this project |
|---|---|---|
| Production calculation engine (primary) | SR-01 | Single source of truth for eclipse/planet positions, ayanamsha, mean nodes, combustion orbs, ingress/station definitions and Sade Sati/Dhaiya logic. Runtime must use this stack, not a second ephemeris. |
| Independent ephemeris (verification only) | SR-02 | Cross-checks every dated event from separate code; never runtime. |
| Published eclipse canon (verification/cross-check) | SR-03 | Cross-checks global eclipse peak and type; also supplies published catalog magnitudes recorded in our data. |
| Project precedent fixtures | SR-04 | Existing Saturn ingress/Sade Sati reference tests; contextual precedent for tolerances, not used to derive 2027–2028 dates. |
| Governing classical rule | SR-05 | Source of the D17 favourable-house/Vedha baseline; D17 tables in `backend/src/horoscope/rules.ts` remain authoritative if editions differ. |
| Supporting classical context | SR-06, SR-07, SR-08, SR-09, SR-10 | Context and discovery; do **not** override D17 by themselves. Ashtakavarga is excluded from generic 2027–2028 pages. |
| Mathematical reference | SR-11 | Mean lunar node formula convention used in the production node model. |
| Competitor/discovery leads | C-01…C-08 | Anonymised pattern awareness only; not authorities; no copied material. |

---

## 2. Verified/research source register

### SR-01 — Production engine stack (primary source of truth)
- **Identity/components:** Astronomy Engine, package `astronomy-engine@2.1.19` (geocentric apparent ecliptic positions, global solar/lunar eclipse search, local solar eclipse search, body vector calculations), wrapped by project modules in `backend/src/engine/` (`bodies.ts`, `kundli.ts`, `ayanamsha.ts`, `nodes.ts`, `transits.ts`, `names.ts`).
- **Project files:** `backend/src/engine/bodies.ts`, `backend/src/engine/kundli.ts` (`SIGNS`, `COMBUSTION_ORBS`, `combustionOf`, whole-sign houses), `backend/src/engine/ayanamsha.ts` (`lahiriAyanamsha`), `backend/src/engine/nodes.ts` (`rahuSiderealLon`, `ketuSiderealLon`), `backend/src/engine/transits.ts` (`sadeSati`, `FINAL_EXIT_DAYS = 200`, `SATURN_HOUSE_PHASE`), `backend/src/horoscope/rules.ts` (D17 tables, `SIGN_HI`, `PLANET_HI`, `MONTH_NAMES`, `MONTH_SHORT`, `RATING_LABEL`).
- **Access:** installed dependency in project; API/docs available from `node_modules/astronomy-engine`; no network call at runtime. Package version captured from installed `node_modules/astronomy-engine/package.json`.
- **Used for:** Primary instants for all 2027–2028 ingresses, nakshatra ingresses, stations, combustion windows, Moon internal support data, eclipse global peaks/types and local India eclipse visibility; ayanamsha checks; house/Sade Sati rule logic.
- **Notes:** No code modified in Phase 1. Engine settings fixed by D17 baseline and existing `kundli.ts`/`nodes.ts`; no new ayanamsha or node formula introduced.

### SR-02 — Independent ephemeris (verification only)
- **Identity/components:** Swiss Ephemeris via `swisseph-wasm@1.1.0`, run with `SEFLG_SWIEPH | SEFLG_SPEED | SEFLG_SIDEREAL`, sidereal mode `SE_SIDM_LAHIRI`, mean node mode, geocentric positions.
- **Access:** installed in the temporary research workspace (`C:\Users\sanjay.bhati.OM\AppData\Local\Temp\opencode\transit-research`), not in the app runtime. Version captured from `node_modules/swisseph-wasm/package.json`.
- **Used for:** Independent root-finding of all sign ingresses, slow-planet nakshatra ingresses, stations and combustion boundaries; independent eclipse global-peak check; ayanamsha delta probe (`get_ayanamsa_ut`).
- **Verification observations:** Project minus SR-02 ayanamsha = +0.00288° (1 Jan 2027), +0.00303° (3 Jun 2027), +0.00334° (20 Oct 2027), +0.00407° (1 Jan 2028), +0.00435° (23 Jun 2028), +0.00473° (31 Dec 2028). All 523 events / 579 checks pass within the documented tolerances (`01` §6, `03` JSON). Max signed/absolute deltas are recorded in `03`.
- **Do not:** Do not swap SR-02 into the runtime to “match” another website; project dates must stay consistent with the site's Kundli/Transit Chart.

### SR-03 — Published eclipse canon (eclipse verification)
- **Identity:** NASA GSFC Eclipse Web Site catalogs, solar `SE2001-2100` and lunar `LE2001-2100` (downloaded HTML files `SE2001-2100.html` / `LE2001-2100.html` in the research workspace). Official site root: `https://eclipse.gsfc.nasa.gov/` (catalog IDs used to locate the files; exact downloaded page URLs were not captured in the probe transcript, so re-locate by catalog ID on the official site rather than reusing an unverified path).
- **Used for:** Independent check of each 2027–2028 eclipse global peak time and global type; catalog fields stored in `03-verified-transit-dates.json` under `eclipse_catalog` (`type`, `gamma`, `magnitude` for solar; `penumbral_magnitude`, `umbral_magnitude` for lunar) and penumbral/umbral types. Max SR-03 eclipse delta: 2027 81.9 s (21 Feb); 2028 80.5 s (6 Jul); tolerance 180 s each.
- **Notes:** NASA/GSFC canon times are consistently ~72–82 s later than SR-01, well inside tolerance. These names and deltas are internal QA only — never public.

### SR-04 — Existing project reference fixtures (precedent/context)
- **Files:** `backend/test/fixtures/saturn-ingress-reference.json`, `backend/test/sade-sati-reference.test.ts`.
- **Reference dates in fixture:** Saturn ingress comparison values 2022–2030; one captured source is Drik Panchang Shani transit date-time page (`https://www.drikpanchang.com/planet/transit/shani-transit-date-time.html?time-format=24hour&year=2022`, as noted in fixture); Sade Sati cycle test comments also reference AstroSutra (`https://astrosutra.app/calculators/sade-sati/`, existing repo comment).
- **Used for:** Precedent that published tables and Swiss Ephemeris can differ by tens of minutes to hours for Saturn; existing Sade Sati fixture/lifecycle expectations. Not used to compute 2027–2028 events. Phase 1 did not alter these files.

### SR-05 — Phaladeepika, ch. 26 (Gochara) — governing classical source for D17
- **Identity:** Phaladeepika (Mantreswara), chapter 26 (Gochara / planetary transits), slokas 2–8 for favourable houses and Vedha pairs; translation consulted via Sastri edition leads and secondary archive scans; project D17 baseline is authoritative.
- **Retrieval leads captured during research (accessed/searched 24 Dec 2026):**
  - `https://siva.sh/phaladeepika/26` (chapter 26 web text; sloka numbering/enumeration lead)
  - Wisdomlib Phaladeepika translation, document ID `1621598` (`wisdomlib.org`; exact path not captured in probe transcript — search by title + document ID; secondary lead)
  - `archive.org` scan of Phaladeepika (secondary archive scan; item URL not captured)
  - AskJyotish library lead (`askjyotish.ai`; secondary lead; not directly relied on)
- **Research finding:** Secondary archive scan lists Rahu/Ketu favourable houses as 3, 6, 11, 10 with Vedha 12, 9, 5, and shows a possible inconsistency around the Sun–Venus exemption. Project D17 (owner-approved) explicitly resolves this: nodes take the Sun's favourable houses (3, 6, 11, 10) with **node Vedha excluded** (empty Vedha pairs), and exemptions are **Sun↔Saturn, Moon↔Mercury** only. Do not silently edit D17 tables from a secondary edition.
- **Used for:** D17 favourable houses and Vedha pairs/exemptions in `backend/src/horoscope/rules.ts` (`FAVORABLE_HOUSES`, `VEDHA_PAIRS`, `NEVER_OBSTRUCT`); public labels and neutral-blocked rule in `01` §5.1.
- **Rights note:** Rules are applied in our own words; no translation text is stored or reused.

### SR-06 — Brihat Parashara Hora Shastra (BPHS), ch. 75–76 (Gochara / Ashtakavarga context)
- **Identity:** BPHS chapters 75–76 on Gochara and Ashtakavarga; web edition consulted via Bharatephemeris lead (bharatephemeris.com; exact deep URL not captured in probe).
- **Used for:** Background/structural understanding of transit chapters and bindu-based Ashtakavarga; not used to alter D17 house/Vedha table. Supports decision D-T05: Ashtakavarga excluded from generic public pages because it requires personal natal bindus.
- **Status:** Contextual authority; not a Phase 1 rule override.

### SR-07 — Brihat Samhita, ch. 104 (Varahamihira) — Gochara context
- **Identity:** Brihat Samhita ch. 104 (Gochara), including v.4 (Sun's favourable houses 6/3/10) and the statement that all planets are good in the 11th; web edition lead consulted during research (no stable URL captured in probe).
- **Used for:** Contextual corroboration of classical Gochara themes; not used to modify D17 static tables. No text reused.
- **Status:** Contextual classical source.

### SR-08 — Saravali (context; edition numbering varies)
- **Identity:** Saravali ch. 34 (worldly house results; chapter numbering varies by edition; secondary citations refer to Saravali 53.9–10 for bindu-based transit amplification).
- **Retrieval leads:** `https://indike.org/pramana/in.astro.hora.yavana.saravali` (GRETIL/Indike e-text lead); LivePanditJi Saravali 54-chapter pages (`livepanditji.com`, discovery lead; exact path not captured).
- **Used for:** Background on bindu/Ashtakavarga-based transit amplification and classical chapter structure; **not** used to generate public claims because generic pages lack natal bindus. No wording reused.

### SR-09 — Muhurta Chintamani, ch. 4 (Gochara Prakarana) — discovery lead only
- **Identity:** Muhurta Chintamani ch. 4 Gochara Prakarana, identified via Astrocentral Gochar article (`astrocentral` lead; exact URL not captured) during search.
- **Status:** **Not directly inspected in full.** Discovery/context only; no rule, verse, table or wording from it is used in Phase 1 or planned public copy. Flagged as unverified lead in risk register (`R-T16` maybe).

### SR-10 — Surya Siddhanta — combustion-orb tradition
- **Identity:** Surya Siddhanta (traditional astronomical text) — combustion-orb tradition underlying the project's existing `COMBUSTION_ORBS` values in `backend/src/engine/kundli.ts`; web lead via Jatakaveda Surya Siddhanta page (`jatakaveda.com`, discovery lead; exact path not captured).
- **Used for:** Provenance/context for the already-approved orb limits (Sun 15°, Moon 12°, Mars 17°, Mercury 14°/12°, Jupiter 11°, Venus 10°/8°, Saturn 15°); run with direct/retrograde variants as codified in `kundli.ts` / D17. Not used to alter values in Phase 1.
- **Status:** Traditional provenance; D17/orb table in repo remains authoritative.

### SR-11 — Jean Meeus, *Astronomical Algorithms* (mathematical reference)
- **Identity:** Jean Meeus, *Astronomical Algorithms*, 2nd ed., ch. 47.7 (mean lunar node); book reference used by the production node implementation (`backend/src/engine/nodes.ts`).
- **Used for:** Documentation of the mean ascending lunar node convention; project already implements it. No code change in Phase 1. No URL needed.

---

## 3. Competitor / discovery leads (anonymised elsewhere; never publish)

> These are **not** evidence for astrology rules or dates. Only structure/pattern awareness; all public wording, tables, layouts and illustrations must be original. Names/URLs below stay in this file. Other docs call them `C-01…C-08`.

| ID | Lead (internal) | URL captured during research | Type/observed use | What we take / reject |
|---|---|---|---|---|
| C-01 | Soulyatri Gochar 2027 page | `https://soulyatri.com/gochar/2027` | Yearly Gochar landing page lead | **Idea only:** year + movement overview entry points; we design our own original modules, navigation, wording and visuals. No copy/layout reuse. |
| C-02 | LotusAstro Planetary Transits 2027 | `https://lotusastro.com/forecasts/planetary-transits-2027` | Yearly transit forecast page lead | **Idea only:** long-form year forecast exists; our centre uses dated data + Moon-sign lens + D17 guardrails. No copy/layout reuse. |
| C-03 | Drik Panchang Shani transit date-time page | `https://www.drikpanchang.com/planet/transit/shani-transit-date-time.html?time-format=24hour&year=2022` | Existing fixture source (SR-04); category benchmark | Used only as an existing project fixture precedent; not a source for 2027–2028 values; no copying. |
| C-04 | AstroSutra Sade Sati calculator | `https://astrosutra.app/calculators/sade-sati/` (existing test comment) | Existing repo test comment; Sade Sati cycle UX lead | Pattern awareness only; our Sade Sati page uses project engine + D17 definitions and original copy. |
| C-05 | Astrocentral Gochar article | `astrocentral` (exact URL not captured) | Discovery lead (cited Muhurta Chintamani) | Not an authority; no copy; led to SR-09 discovery only. |
| C-06 | LivePanditJi Saravali chapter pages | `livepanditji.com` (exact URL not captured) | Classical text host lead | Text discovery only; no wording reused. |
| C-07 | Jatakaveda Surya Siddhanta page | `jatakaveda.com` (exact URL not captured) | Classical text host lead | Text discovery only; no wording reused. |
| C-08 | AskJyotish library + Wisdomlib Phaladeepika translation | `askjyotish.ai` / Wisdomlib doc `1621598` (paths not captured) | Translation/secondary lead | Verification of D17 rule leads only; D17 tables and archive/primary edition take precedence; no wording reused. |

**Research status note:** C-01 and C-02 were inspected only as structure leads in search results/public pages; C-03/C-04 are existing repo fixture references; C-05–C-08 were discovery/text-host leads. No full-page snapshots or copied snippets are stored in the repo. A Phase 3 clean-room check must not consult these pages.

---

## 4. Source selection notes and open verification items

1. **D17 precedence:** Where classical editions differ (e.g., secondary Phaladeepika scan's node Vedha caveat), follow the owner-approved D17 tables in `backend/src/horoscope/rules.ts` and document the difference here instead of silently modifying rules.
2. **Unverified lead:** SR-09 (Muhurta Chintamani) was not directly inspected; do not cite or rely on it in public or later content without a proper primary/edition check.
3. **URL completeness:** Some source URLs were not captured in the Phase 1 probe transcript (marked “not captured”). They are internal access notes only. Before any future external-facing source note or permission review, re-locate them properly; never put them in public content.
4. **No third-party text/assets:** No source text, translation, table, image, logo, font or code was copied into the repo. All documents here are our own summaries and rules. Only the project's own code/fixtures and computed data are in the deliverable.
5. **Leakage check:** A final Phase 1 lint confirms names/URLs from this register do not appear in `04-content-outline-en-hi.md` public-copy guidance or in any existing frontend/backend source from Phase 1 work. (Internal docs `01`/`02` reference source IDs only after cleanup; see `README.md` audit.)
6. **Attribution/licensing (future):** The runtime already depends on the production astronomy package per repo lockfile; Phase 1 adds no new runtime dependency, no CDN and no client-side library. Phase 2 must confirm any new dependency/licence before adding it; no external request may leave the browser/server.

---

*End of `05-source-register-internal.md` — internal only; never publish or bundle into public assets.*
