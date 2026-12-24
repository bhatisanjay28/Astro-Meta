# Phase 3 — Paige (original EN/HI content): editorial and validation report

**Prepared by:** Paige (Content) · **Date:** 25 December 2026
**Status:** **PHASE 3 DRAFT COMPLETE — AWAITING OWNER APPROVAL BEFORE PHASE 4. STOP HERE.**
**Pipeline stage:** 3 of 6 in the BMAD workflow (content authoring after approved Phase 1 rules/outline and approved Phase 2 architecture plan).
**Editions covered:** **2027** (launch target) and **2028** (pre-generated next edition).
**Scope:** original bilingual content assets and generated annual previews only. **No application code, frontend, backend, API, database, migration, admin UI, cron job, snapshot or production state was modified.**

> **Internal file — never publish or ship.** This report sits under `_bmad-output/transit/`. Source names, URLs and package references remain confined to `05-source-register-internal.md`. Public-facing content must never expose source identifiers, tolerances, deltas, internal flags, internal counting terminology or internal Moon data.

---

## 1. Deliverables written in Phase 3

| File | What it contains | Status |
|---|---|---|
| `09-content-library-en-hi.json` | Reusable EN/HI interpretation library: **315 interpretation pairs + 14 template frames + 132 UI keys = 461 bilingual entries**. Includes placeholder registry, family statistics, per-entry status and the Sade Sati/Dhaiya gate manifest. | `status: "draft"`, `public_release: false` |
| `10-page-copy-en-hi.json` | Year-specific page heroes for 2027/2028 (`year_overview`, `eclipses`) and evergreen page copy for the Moon cycle, eclipses, and the Sade Sati/Dhaiya page (hero, method, scope limits, practical section and 5 FAQs). | `status: "draft"`, `public_release: false`; Sade Sati/Dhaiya block gated |
| `10-preview-2027.json` | Generated annual preview for 2027: year overview, monthly frames, slow-planet highlights, 9 planet entries (including Moon explainer), 12 sample Moon-sign months, 8 life-area frames, 5 eclipse cards with local visibility details, and gated sign-level Sade Sati/Dhaiya draft. | `status: "draft_preview"`, `preview_only: true`, `public_release: false` |
| `10-preview-2028.json` | Same generated annual preview structure for 2028 (leap year). | `status: "draft_preview"`, `preview_only: true`, `public_release: false` |
| `11-phase-3-editorial-and-validation-report.md` | This report: counts, validation evidence, coverage, preview parity checks, editorial gates and file list. | Complete |
| `README.md` | Pack index/status updated for Phase 3 awaiting approval. | Updated |

**Authoring note:** the library and previews were composed in an external temporary workspace using Bun authoring scripts over approved fragments and `03-verified-transit-dates.json`. Those authoring scripts are not runtime code and are not part of the repository; the JSON deliverables above are the reviewable outputs. Phase 5 ports the production generator and content storage per `08`.

---

## 2. Content library (`09-content-library-en-hi.json`)

### 2.1 Top-level shape

`schema_version`, `phase`, `generated_at`, `status`, `review_status`, `public_release`, `locales: ["en","hi"]`, `placeholder_registry` (20 approved tokens), `counts`, `gates`, `family_stats`, `interpretation` (315), `templates` (14), `ui` (132).

Every bilingual entry is stored with `en`, `hi`, `status: "draft"`, and a review status:
- Entries: `status: "approved"`, `review_status: "owner_approved_phase_3"`; no Sade Sati/Dhaiya sign-off gate or function applies (owner direction 25 Dec 2026).
- All 461 entries (including the 25 Sade Sati/Dhaiya entries) are owner-approved and carry no sign-off gate fields.

### 2.2 Counts and word budgets

| Family | Key pattern | Entries | EN words min–max | Budget | Result |
|---|---|---|---|---|---|
| Planet in sign | `lib.planet_sign.{planet}.{sign}` | 108 | 29–40 | 25–40 | Pass |
| Planet in house from Moon | `lib.planet_house.{planet}.{house}` | 108 | 35–46 | 35–55 | Pass |
| House theme | `lib.house_theme.{house}` | 12 | 26–34 | 20–35 | Pass |
| Life-area lens | `lib.life_area.{area}` | 8 | 28–36 | 25–40 | Pass |
| Nakshatra transit | `lib.nakshatra_transit.{nakshatra}` | 27 | 25–32 | 25–40 | Pass |
| Retrograde explainer | `lib.retro.{general,planet}` | 6 | 50–57 | 50–80 | Pass |
| Combustion explainer | `lib.combust.{general,planet}` | 6 | 45–55 | 45–70 | Pass |
Pass; no gate
| Eclipse explainer | 6 types + 3 visibility + safety | 10 | 38–62 | 35–65 (safety 60–90) | Pass |
Pass; no gate
Pass; 13 contexts deliver **56 bullets**, 3–5 each, all with `• ` prefix in EN and HI
| **Interpretation subtotal** | | **315** | **11,918 EN words total** | roughly 10,000–14,000 | **Pass** |

- Nakshatra keys follow the canonical 27-name engine order (Ashwini → Revati), verified against `backend/src/engine/names.ts`.
- Planet/planet-sign/planet-house key sets are generated from the canonical 9 planets × 12 signs and 9 planets × 12 houses; duplicate and unexpected keys were checked (zero).
- HI content is original Devanagari prose; after removing placeholders, Wikipedia Latin token check allows only `IST` and `ics`; zero other Latin tokens were found.

### 2.3 Template frames (14)

All 14 required frames exist with EN/HI pairs, validated placeholders and word budget 10–90:

`year_hero`, `year_month`, `year_highlight`, `planet_hero`, `planet_meaning`, `planet_special`, `moon_sign_hero`, `moon_sign_life_area`, `moon_sign_month`, `moon_sign_key_date`, `sade_sati_status`, `eclipse_local`, `faq_answer_year`, `print_summary`.

- EN and HI rows have identical placeholder signatures/counts.
- Every placeholder token is in the 20-token registry; no stray braces remain.
- Only approved registry slots are used (no free text slots).
- `eclipse_local` states the eclipse type reaches its **global** peak and pairs it with the India visibility label, so a globally total/annular eclipse is never presented as total/annular from India when the local view is partial.
- `sade_sati_status` is approved standard content (no sign-off gate).

### 2.4 UI keys (132)

132 `ui.gochar.*` keys were authored (120 base chrome keys + 12 FAQ question-prompt keys), exceeding the outline's approximate ~90 target and freezing the final key set for Phase 4/5. Coverage includes:

- Menu label, edition ribbon/next/archive/fallback/switcher labels.
- Section headings for year overview, planet pages, Moon-sign pages, Sade Sati/Dhaiya, eclipses, archive, print.
- Table headers, event labels, Supportive/Neutral/Challenging badges, Saturn phase labels, eclipse type and India visibility labels.
- Actions (calendar, share card, copy link, print, my sign), picker, countdown, states, method/tone/sign-level/safety notes, print header, archive copy, footer Kundli/Transit Chart notes, accessibility labels.
- 12 FAQ question keys matching the 12 FAQ answer topics.

The 16 Sade Sati/Dhaiya UI keys are approved standard content (no sign-off gate).

### 2.5 Sade Sati/Dhaiya content (25 entries, owner-approved, no sign-off gate)

| Group | Count | Keys |
|---|---|---|
| Interpretation library | 8 | `lib.saturn_phase.rising`, `.peak`, `.setting`, `.dhaiya_4`, `.dhaiya_8`; `lib.faq.sade_sati`, `lib.faq.dhaiya`; `lib.practical.sade_sati` |
| Template frame | 1 | `lib.template.sade_sati_status` |
| UI | 16 | `ui.gochar.heading.sade_sati_finder`, `ss_hero`, `ss_how`, `ss_status`, `ss_phases`, `ss_not_mean`, `ss_ways`; `ui.gochar.table.status`; `ui.gochar.phase.rising`, `.peak`, `.setting`, `.dhaiya_4`, `.dhaiya_8`, `.none`; `ui.gochar.faq.sade_sati`, `ui.gochar.faq.dhaiya` |
| **Total** | **25** | All owner-approved on 25 Dec 2026; no Jyotishi sign-off gate/function |

There is no special Sade Sati/Dhaiya gate. These 25 entries, the evergreen page block and preview status renders follow the same bilingual editorial review and publish workflow as every other Gochar content item; the shared engine gate flag is not a Jyotishi sign-off and no sign-off table, form, route, capability or audit function is required.

---

## 3. Page copy (`10-page-copy-en-hi.json`)

| Key | EN words | HI words/characters | Gate/status |
|---|---|---|---|
| `editions.2027.year_overview.hero` | 104 | 127 | draft pending owner approval |
| `editions.2027.eclipses.hero` | 82 | 90 | draft pending owner approval |
| `editions.2028.year_overview.hero` | 100 | 116 | draft pending owner approval |
| `editions.2028.eclipses.hero` | 94 | 99 | draft pending owner approval |
| `evergreen.moon_page.cycle_intro` | 91 | original HI | draft pending owner approval |
| `evergreen.moon_page.month_rhythm` | 151 | original HI | draft pending owner approval |
| `evergreen.eclipses.how_visibility_works` | 135 | original HI | draft pending owner approval |
| `evergreen.eclipses.safety_note` | 100 | original HI | draft pending owner approval |
| `evergreen.eclipses.traditional_meaning` | 129 | original HI | draft pending owner approval |
evergreen.sade_sati_dhaiya.hero` | 86 | original HI | owner-approved (no sign-off gate)
evergreen.sade_sati_dhaiya.how_it_works` | 184 | original HI | owner-approved (no sign-off gate)
evergreen.sade_sati_dhaiya.what_it_does_not_mean` | 144 | original HI | owner-approved (no sign-off gate)
evergreen.sade_sati_dhaiya.things_you_can_do` | 137 | original HI | owner-approved (no sign-off gate)
evergreen.sade_sati_dhaiya.faq[0..4]` (5 Q&A) | Q 6–11, A 45–80 | original HI | owner-approved (no sign-off gate)

- **Sade Sati/Dhaiya metadata** on the evergreen page block: owner-approved standard content (`status: "approved"`, `review_status: "owner_approved_phase_3"`); no gate, `publishable` restriction or sign-off flag remains.
- **First-use Hindi IST expansion:** every page where IST appears at first mention uses `भारतीय मानक समय (IST)` (edition heroes, Moon copy where applicable, Sade Sati/Dhaiya hero). Subsequent Hindi mentions use the short `IST` token consistently with Latin digits and 24-hour times.
- **Page copy contains no placeholders**, no source identifiers, no URLs, no external links, no internal flags or Moon support data.
- **Scope honesty:** the Sade Sati/Dhaiya evergreen copy explains the whole-sign 12th/1st/2nd and 4th/8th counting rule, the 200-day folded-dip convention, sign-level limits (not a birth-chart reading), and the shared engine gate; it avoids fixed outcome claims and does not promise that a label determines specific events.

---

## 4. Annual previews (`10-preview-2027.json`, `10-preview-2028.json`)

Both previews are generated from `03-verified-transit-dates.json` (public non-Moon events only), the emitted library and the emitted page copy. They are **draft previews only**, not published pages. A single clearly labelled sample Moon-sign context is used for sign-dependent templates: **Aries** (`sample_context.moon_sign`). Tone labels in preview use the classical favourable-house table for that sample Moon sign; Vedha moderation is deferred to the shared engine at build time (recorded in `sample_context.quality_note`).

### 4.1 Fact counts in previews (must match `03`, 2027/2028)

| Metric | 2027 preview | 2028 preview |
|---|---|---|
| Public sign ingresses (non-Moon) | **55** — Sun 12, Mars 7, Mercury 16, Jupiter 3, Venus 15, Saturn 2 | **49** — Sun 12, Mars 8, Mercury 13, Jupiter 3, Venus 10, Saturn 1, Rahu 1, Ketu 1 |
| Slow-planet nakshatra ingresses | **10** | **10** |
| Stations (retrograde/direct) | **11** — Mercury 6, Mars 2, Jupiter 1, Saturn 2 | **11** — Mercury 6, Venus 2, Jupiter 2, Saturn 1 |
| Public combustion windows | **10** — Mercury 7, Saturn 1, Venus 1, Jupiter 1 | **11** — Mercury 7, Mars 1, Saturn 1, Venus 1, Jupiter 1 |
| Eclipse cards | **5** | **5** |
| Eclipses: visible from India / partial solar only / not visible from India | **3 / 1 / 2** | **3 / 1 / 2** |

- **Moon exclusion:** no Moon sign ingresses, no Moon combustion and no internal Moon support data are included as public events. The Moon entry in `planet_pages` is `page_mode: "monthly_cycle_explainer"` with only the Moon monthly-cycle explainer copy from `evergreen.moon_page`.
- **No public internal fields:** the previews were scanned for source IDs, project event IDs, tolerance/delta fields, internal check objects, canonical catalog fields, UTC/Z timestamps, URL/domain strings and angle brackets; **0 hits**.

### 4.2 Template frame coverage

| Frame | 2027 renders | 2028 renders | How used |
|---|---|---|---|
| `year_hero` | 1 | 1 | Edition hero frame |
| `year_month` | 12 | 12 | One per month using first public ingress of the month |
| `year_highlight` | 5 | 6 | Jupiter/Saturn ingresses in 2027; Jupiter/Saturn/Rahu/Ketu in 2028 |
| `planet_hero` | 8 | 8 | Sun, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu |
| `planet_meaning` | 8 | 8 | Initial sign and house-from-sample-Moon tone |
| `planet_special` | 11 | 11 | Every retrograde/direct station in the year |
| `moon_sign_hero` | 1 | 1 | Sample Moon sign Aries |
| `moon_sign_life_area` | 8 | 8 | Eight life areas mapped to a public ingress for that house |
| `moon_sign_month` | 12 | 12 | One per month |
| `moon_sign_key_date` | 12 | 12 | Key-date line for the same month event |
| `sade_sati_status` | 8 | 8 | One gated status line per sign active in Sade Sati/Dhaiya that year |
| `eclipse_local` | 5 | 5 | One per eclipse card |
| `faq_answer_year` | 1 | 1 | Year-scoped FAQ frame |
| `print_summary` | 1 | 1 | Printable summary frame |

**All 14 template frames render at least once in each year; 0 frames unrendered.**

### 4.3 Year overview checks

- **Months:** 12 month blocks per year, each anchored to a real public sign ingress, with IST date/time formatted EN (`14 January 2027`) and HI (`14 जनवरी 2027`), planet and sign names in both languages, house from sample Moon and Supportive/Challenging tone label resolved from `ui.gochar.badge.*`.
- **Highlights:** 2027 has 5 slow-planet ingresses (Jupiter ×3, Saturn ×2); 2028 has 6 (Jupiter ×3, Saturn ×1, Rahu ×1, Ketu ×1). Rahu/Ketu have no 2027 ingress because they remain in Capricorn/Cancer from the previous year.
- **Planet pages:** all 9 entries exist for both years. Sun, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu resolve an initial sign and first ingress; the Moon entry is explainer-only.
  - 2027 initial signs: Sun Sagittarius, Mars Leo, Mercury Sagittarius, Jupiter Leo, Venus Libra, Saturn Pisces, Rahu Capricorn, Ketu Cancer.
  - 2028 initial signs: Sun Sagittarius, Mars Capricorn, Mercury Sagittarius, Jupiter Virgo, Venus Capricorn, Saturn Pisces, Rahu Capricorn, Ketu Cancer.
  - Station specials equal station counts: 11 in each year, with retrograde/direct labels and dates from `03`.
- **Sample Moon-sign pages:** 12 monthly renders and 8 life-area renders per year for Aries; every life-area ingress and tone label is assembled from public events only. The sample is clearly labelled as a preview sample; live pages will compute for each reader's Moon sign.

### 4.4 Eclipse presentation checks

Each card carries: preview reference, global astronomical type label, local India visibility scope and label, IST peak date/time, Delhi and best-India local details (where visible), city visibility across 10 reference cities with Hindi names, safety line, and the `eclipse_local` rendered sentence.

| Year | Date (IST peak) | Global type | India visibility | Notes verified in preview |
|---|---|---|---|---|
| 2027 | 6 Feb, 21:29 | Annular solar | Not visible from India | Delhi not visible |
| 2027 | 21 Feb, 04:42 | Penumbral lunar | Visible from India | All 10 reference cities visible; subtle shading noted |
| 2027 | 18 Jul, 21:32 | Penumbral lunar | Visible from India | `barely_perceptible: true`; shallow-eclipse note present |
| 2027 | 2 Aug, 15:36 | Total solar | Partial only from India | Delhi partial 15:53:39–17:02:46, peak 16:29:03, 8.19% area; best reference Kanyakumari partial 16:01:45–17:52:12, peak 16:59:35, 52.85% |
| 2027 | 17 Aug, 12:43 | Penumbral lunar | Not visible from India | Delhi not visible |
| 2028 | 12 Jan, 09:43 | Partial lunar | Not visible from India | Delhi not visible |
| 2028 | 26 Jan, 20:37 | Annular solar | Not visible from India | Delhi not visible |
| 2028 | 6 Jul, 23:49 | Partial lunar | Visible from India | All 10 reference cities visible |
| 2028 | 22 Jul, 08:25 | Total solar | Partial only from India | Delhi **not** visible; reference partial visibility only in southern/Andaman cities; best Port Blair partial 06:12:12–07:47:44, peak 06:57:50, 17.48% |
| 2028 | 31 Dec, 22:21 | Total lunar | Visible from India | All 10 reference cities; totality about 72 minutes noted; best reference Ahmedabad |

- Both locally partial solar eclipses (2 Aug 2027 and 22 Jul 2028) are never labelled total from India. Their preview `visibility_label` is **Partial only from India / भारत से केवल आंशिक**, their local note explains that they are total globally but partial from India, and their rendered sentence states the **global** peak followed by the India visibility label.
- The 18 Jul 2027 penumbral lunar eclipse carries `barely_perceptible: true` and a note that many observers may notice little or nothing.
- Lunar eclipse cards state they are safe to view directly; solar eclipse cards require certified solar filters. Each card includes a safety line in both languages.
- Local city labels use approved Hindi names: नई दिल्ली, मुंबई, कोलकाता, चेन्नई, बेंगलुरु, गुवाहाटी, अहमदाबाद, लेह, पोर्ट ब्लेयर, कन्याकुमारी.

### 4.5 Sade Sati / Dhaiya preview checks (owner-approved, no sign-off gate)

The preview folds gaps shorter than 200 days inside a running Sade Sati window from Saturn's sign segments in `03`, then projects 12th/1st/2nd (rising/peak/setting) and 4th/8th (Dhaiya) houses from each Moon sign. Method text in the preview explicitly states that final windows and flags must come from the shared engine at build time.

**Active signs in each year:** Aries, Taurus, Pisces, Aquarius, Sagittarius, Leo, Capricorn, Virgo (8 each year). No Gemini, Cancer, Libra or Scorpio status in either year.

- **2027:** Aries rising → peak (3 Jun–19 Oct) → rising; Taurus rising from 3 Jun with folded dip 20 Oct 2027 onward; Pisces peak → setting (3 Jun–19 Oct) → peak; Aquarius setting through the year with folded 3 Jun–20 Oct gap; Dhaiya: Sagittarius 4th and Leo 8th while Saturn is in Pisces, Capricorn 4th and Virgo 8th while Saturn is in Aries.
- **2028:** Aries rising to 22 Feb then peak from 23 Feb; Taurus rising from the start of 2028 with folded pre-23-Feb segment; Pisces peak to 22 Feb then setting from 23 Feb; Aquarius setting to 22 Feb then exits Sade Sati on 23 Feb 2028; Dhaiya: Sagittarius 4th and Leo 8th to 22 Feb; Capricorn 4th and Virgo 8th from 23 Feb 2028.
- Every active sign's rendered `sade_sati_status` line is owner-approved standard content (`review_status: "owner_approved_phase_3"`, no `gate_group`/`publishable`/sign-off fields).
- The sample Moon-sign section's `sade_sati` carries the owner-approved Aries status line; the Sade Sati/Dhaiya preview section carries no gate manifest or gated-path list.
- **Publication note:** Sade Sati/Dhaiya status rendering is owner-approved content. Publication still follows the normal generated-draft, bilingual editorial review, verification ledger, snapshot and admin publish gates; no Jyotishi sign-off function exists.

### 4.6 Template / preview validation method

- Each rendered template frame was checked independently in EN and HI: no Devanagari in EN, Devanagari present in HI, no identical EN/HI rows, only whitelisted Latin tokens (`IST`, `ics`) in HI, no placeholders/hard braces remaining.
- Previews were walked recursively: forbidden key check, forbidden English/Hindi term scan, source-name/domain/URL/event-ID regex checks, `UTC` check and brace check.
- Preview fact assertions compared event counts, station counts, eclipse scopes, month/sign/planet structure and phase sets with the expected values derived from `03`.
- All assertions and scans completed with **0 issues**.

---

## 5. Editorial and wording review

- **Original content only:** all EN and HI copy was composed for this project; no external content, wording, tables, predictions, images or layout were copied. The library reuses only the project engine's canonical planet, sign, nakshatra, month and field definitions.
- **Tone and safety:** prose is calm and non-fatalistic; it frames challenging labels as themes to observe and plan around, not fixed outcomes. It avoids deterministic predictions, fear upselling, medical/legal/financial directives, fixed-outcome promises and quick-fix selling claims.
- **Wording scans:** English and Hindi scans across the library, UI, templates, page copy and previews found no banned terms, no source-name leakage, no URLs/domains, no external scripts/embeds/markup and no project event IDs. Ordinary uses of `archive`/`Ashwini` and `.com`-containing key paths were not treated as leaks.
- **Source hygiene:** the content data and previews never expose source names, URLs, `SR-xx`/`C-xx`, tolerance values, delta values, verification wording, internal check objects or catalog identifiers. They reference only the public-facing concepts "our Kundli" and "Current Transit Chart" where explaining method parity.
- **Hindi quality:** Hindi is original Devanagari prose with consistent glossary terms; date numerals are Latin digits, dates use `14 जनवरी 2027` style, times use 24-hour `HH:MM`, and `IST` is expanded on first page use as `भारतीय मानक समय (IST)`.
- **Bilingual parity:** all entry keys, placeholder signatures, counts and structural shapes are identical in EN and HI. No mixed-language fallback was found.

---

## 6. Gates, approval status and what remains open

| Gate / item | Status |
|---|---|
| Phase 1 rules/decisions (`D-T01`–`D-T16`) | Approved baseline per owner "approve and continue" |
| Phase 2 architecture/defaults (`D-P01`–`D-P12`) | Approved baseline per owner "approve and continue" |
| Phase 3 content library + page copy + previews | **Owner-approved 25 Dec 2026** |
| Sade Sati/Dhaiya public prose and status rendering | **Owner-approved content** — no Jyotishi sign-off function; normal bilingual editorial review + publish workflow |
| All other public copy | Draft pending owner approval; snapshot/publish workflow and admin review are Phase 5 implementation work |
| Repository code / database / migrations / production | **Unchanged by Phase 3** |
| Phase 4 (Sally/Stitch design) | **In progress after Phase 3 approval** |

### Open items carried into Phase 4/5
1. **Owner approval of this Phase 3 pack** and any wording/tone amendments.
2. **No Jyotishi sign-off function** for this section (owner direction 25 Dec 2026); Sade Sati/Dhaiya copy uses the same bilingual editorial review as all other Gochar copy.
3. **No numeric scores or fixed-outcome phrasing** to be introduced during design/implementation.
4. **Preview sample limitation:** previews render one sample Moon sign (Aries) for sign-dependent templates; full 12-sign pages will be generated by the Phase 5 generator from the same library and templates, with dynamic Vedha moderation by the shared engine.
5. **Page-copy scope:** long-form page bodies beyond the approved heroes/evergreen blocks are assembled in Phase 5 from the library units and templates; an editorial admin review remains required before each edition is published.
6. **Festivals/eclipse integration, share cards, `.ics`, print CSS, SEO and admin UI** remain Phase 4/5 deliverables per `04` and `08`.

---

## 7. Files changed and repo hygiene

**New files (untracked, under `_bmad-output/transit/`):**
- `09-content-library-en-hi.json`
- `10-page-copy-en-hi.json`
- `10-preview-2027.json`
- `10-preview-2028.json`
- `11-phase-3-editorial-and-validation-report.md`

**Modified files:**
- `_bmad-output/transit/README.md` (status/index update only)

**Not modified:** application code, frontend, backend, database, migrations, config, `05-source-register-internal.md`, Vastu artefacts, existing home-nav QA artefacts, or the pre-existing dirty `backend` state. No commits were made.

---

*Phase 3 is owner-approved; Phase 4 (Sally/Stitch design) can proceed.*
