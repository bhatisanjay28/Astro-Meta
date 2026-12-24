# Planetary Transit Centre (Gochar) — Build Pack (Phases 1–3) & Approval Gates

**Prepared by:** Mary (Analyst) · John/Winston (Architecture) · Paige (Content) · **Date:** 25 December 2026
**Status:** **PHASE 1 COMPLETE · PHASE 2 PLAN COMPLETE · PHASE 3 CONTENT APPROVED · PHASE 4 DESIGN IN PROGRESS.**
**Editions covered by this pack:** **2027** (launch target) and **2028** (pre-generated next edition).
**Stage:** 1–3 of 6 complete in the BMAD workflow — research, rules, verified date set, EN/HI content outline, competitor/structure analysis, risks, internal source register, and architecture/implementation plan, plus original EN/HI content library, page copy and generated annual previews. **No application code, frontend, database, migration, admin UI, cron job or deployment has been changed.** Sade Sati/Dhaiya public copy remains gated pending Jyotishi sign-off.

> **Internal build pack:** everything here sits under `_bmad-output/transit/`. It is **not** public content. Source names, URLs and competitor leads live only in `05-source-register-internal.md`; never ship that file in the frontend/public bundle or public API.

---

## 1. What is in this pack

| File | Owner / type | What it delivers |
|---|---|---|
| `01-rules-and-methodology.md` | Mary (Analyst) | Edition/time conventions; astronomy settings (Lahiri, mean node, combustion orbs, ingress/eclipse definitions); D17 Gochar house/Vedha rules, Ashtakavarga exclusion, retrograde/combustion/nakshatra treatment; Sade Sati & Dhaiya definitions and 2027–2028 sign-level status; verification policy/tolerances; why published dates differ; automation/editorial/rollover requirements; proposed decisions. |
| `02-verified-date-set.md` | Mary (Analyst) | Human-readable verified 2027 & 2028 date set: planet-wise sign ingresses (non-Moon public), slow-planet nakshatra ingresses, stations, public combustion windows, eclipses with India local visibility details; internal Moon support notes; counts and verification deltas. |
| `03-verified-transit-dates.json` | Mary (Analyst) | Machine-readable source of truth: **523 events / 579 checks, all pass**. Stable IDs (`ING-YYYY-NNN`, `NAK-…`, `STA-…`, `CBT-…`, `ECL-…`, internal `CBX-…`), exact UTC + IST instants, local city eclipse visibility, signed deltas, tolerances, pass flags. Internal `internal_only: true` notice. |
| `04-content-outline-en-hi.md` | Mary (Analyst) | Original EN + HI content blueprint: routes/IA, page templates for year overview, 9 planet pages, 12 Moon-sign pages, Sade Sati & Dhaiya, eclipses & sky events, engagement extras, bilingual parity rules, §/word budgets, life-area lenses, reusable library key contract (315 interpretation pairs + 14 template frames + ~90 UI keys), D18 SEO/metadata rules, originality/safety/no-leakage guardrails. |
| `05-source-register-internal.md` | Mary (Analyst) — **NEVER PUBLISH** | Full third-party names/URLs: `SR-01`–`SR-11` (production engine, independent ephemeris, eclipse canon, fixtures, classical and mathematical references) and anonymised competitor/discovery leads `C-01`–`C-08`. Authority hierarchy, D17 precedence and retrieval caveats. |
| `06-competitor-structure-analysis.md` | Mary (Analyst) | Anonymised pattern analysis (10 generic patterns, ideas re-imagined, 14 patterns deliberately avoided, structure benchmark, design principles). No copied wording, tables, layout, images or predictions. |
| `07-risk-register.md` | Mary (Analyst) | 30 risks (`R-T01`–`R-T30`) with likelihood/impact, mitigations, owner/phase and status; top attention list. |
| `08-phase-2-architecture-and-implementation-plan.md` | John/Winston (Architecture) | Phase 2 plan: Supabase schema/migrations + backup gate, deterministic generator port and fail-closed verification ledger, snapshot-based publish workflow, rollover resolution (1 Dec IST), cron/alerts/health, public vs admin API contracts, RBAC capabilities + audit, admin UI plan, frontend routes/components/nav/bilingual/SEO, MWS guide IDs + fallbacks, test strategy and `R-T01`–`R-T30` traceability, implementation sequencing, implementation-level defaults `D-P01`–`D-P12`. |
| `09-content-library-en-hi.json` | Paige (Content) | Original EN/HI reusable library: **315 interpretation pairs + 14 template frames + 132 UI keys = 461 bilingual entries**, placeholder registry, family stats, entry review statuses and the gated Sade Sati/Dhaiya manifest (25 entries). Draft only; Sade Sati/Dhaiya entries not publishable. |
| `10-page-copy-en-hi.json` | Paige (Content) | Year-specific page heroes for 2027/2028 (`year_overview`, `eclipses`) plus evergreen Moon-cycle, eclipse and Sade Sati/Dhaiya page copy (hero, method, scope limits, practical section, 5 FAQs). Sade Sati/Dhaiya block gated pending Jyotishi sign-off. |
| `10-preview-2027.json` | Paige (Content) | Generated 2027 annual preview from `03` + `09` + `10`: year overview, 12 months, 5 slow-planet highlights, 9 planet entries (Moon explainer-only), sample Aries Moon-sign months/life areas, 5 eclipse cards with India local visibility, gated sign-level Sade Sati/Dhaiya status. Draft preview only. |
| `10-preview-2028.json` | Paige (Content) | Generated 2028 annual preview (leap year) in the same structure: 12 months, 6 highlights, 9 planet entries, sample Aries Moon-sign section, 5 eclipse cards, gated Sade Sati/Dhaiya draft. Draft preview only. |
| `12-phase-4-design-specification.md` | Sally (Design) | Phase 4 design spec: visual direction and tokens, navigation design, page layout specs, component inventory, original SVG inventory, responsive/MWS guide IDs and fallbacks, accessibility, print/share/ICS, dark mode/bilingual, admin UI note, handoff. |
| `design/` | Sally (Design) | Phase 4 exploration assets: `12-mockup.html` plus original inline SVG diagrams (`12-diagram-gochar-ring.svg`, `12-diagram-retrograde-loop.svg`, `12-diagram-eclipse-geometry.svg`, `12-diagram-saturn-phases.svg`, `12-share-card-template.svg`) and review screenshots. |
| `README.md` | Mary (Analyst) | This index, headline findings, owner decision record, workflow status, reproduction steps and integrity checks. |

**Related existing project inputs (unchanged):** `docs/DECISIONS.md` (D17–D19), `backend/src/engine/*`, `backend/src/horoscope/rules.ts`, `backend/test/fixtures/saturn-ingress-reference.json`, `backend/test/sade-sati-reference.test.ts`, `backend/wrangler.jsonc`, `frontend/src/data/navigation.ts`, `frontend/src/lib/i18n.ts`, `frontend/AGENTS.md`.

---

## 2. Headline Phase 1 findings

### 2.1 Event set at a glance (public unless marked internal)
| Metric | 2027 | 2028 |
|---|---|---|
| Public non-Moon sign ingresses | **55** (Sun 12, Mars 7, Mercury 16, Jupiter 3, Venus 15, Saturn 2) | **49** (Sun 12, Mars 8, Mercury 13, Jupiter 3, Venus 10, Saturn 1, Rahu 1, Ketu 1) |
| Slow-planet nakshatra ingresses (Jupiter, Saturn, Rahu, Ketu) | **10** | **10** |
| Stations (retrograde/direct) | **11** (Mercury ×6, Mars ×2, Jupiter ×1, Saturn ×2) | **11** (Mercury ×6, Venus ×2, Jupiter ×2, Saturn ×1) |
| Public combustion windows (Mars, Mercury, Jupiter, Venus, Saturn) | **10** | **11** |
| Eclipses (global peaks in year) | **5** | **5** |
| Eclipses: visible from India / partial solar only / not visible from India | **3 / 1 / 2** | **3 / 1 / 2** |
| Moon sign ingresses (support data, **not public list**) | 160 (internal) | 161 (internal) |
| Moon combustion windows (**internal only**) | 13 | 12 |
| Sign ingresses incl. Moon support (all bodies) | 215 | 210 |
| **Total events in JSON (incl. internal Moon data)** | **264** | **259** |
| **Total verification checks** | **292** | **287** |

**Overall verification:** 523 events, 579 checks, **all pass** against the documented tolerances (`01` §6). Primary engine: `SR-01`; independent cross-check: `SR-02`; eclipse global peaks additionally checked against published canon `SR-03`. Internal only: source IDs, checks, deltas and tolerances never appear in public content/data.

### 2.2 Slow-transit anchors
- **2027:** Jupiter starts in Leo, retrogrades into **Cancer on 25 Jan**, stations direct in Cancer **13 Apr**, returns to **Leo 26 Jun**, enters **Virgo 26 Nov**; comb 16 Aug–15 Sep; 4 nakshatra ingresses. Saturn enters **Aries 3 Jun**, stations retrograde **9 Aug** (Aries), returns to **Pisces 20 Oct**, stations direct **24 Dec**; comb 21 Mar–25 Apr; 3 nakshatra ingresses. Rahu stays in **Capricorn** / Ketu in **Cancer** all year (Rahu entered Capricorn 5 Dec 2026, 21:27 IST). Mars retrogrades **10 Jan–1 Apr** in Leo/Cancer. Mercury has 3 retro cycles (9 Feb–3 Mar, 10 Jun–5 Jul, 7 Oct–28 Oct) and 7 public combustion windows, including clipped windows at Jan start and year end.
- **2028 (leap year):** Saturn enters **Aries 23 Feb** and stays there (retrograde 23 Aug; no direct station in 2028); comb 3 Apr–8 May. Jupiter retrogrades back to **Leo 28 Feb**, direct in Leo 14 May, re-enters **Virgo 24 Jul**, enters **Libra 26 Dec**; comb 16 Sep–15 Oct. Venus retrogrades in **Taurus 11 May–23 Jun** with combustion 27 May–6 Jun (8° orb). Mars has no retrograde station; **combust 4 Jan–5 Jun 2028** (17° orb). **Rahu enters Sagittarius / Ketu enters Gemini on 23 Jun 2028, 23:32 IST**. Mercury has 3 retro cycles (24 Jan–14 Feb, 21 May–14 Jun, 19 Sep–11 Oct), all inside single signs.

### 2.3 Eclipse honesty (India-specific)
- **2027:** 6 Feb annular solar — **not visible from India**; 21 Feb penumbral lunar (04:42 IST) — visible, subtle; 18 Jul penumbral lunar (21:33 IST) — visible but **barely perceptible** (tiny graze, semiduration 12.7 min); **2 Aug total solar globally — partial only from India** (New Delhi partial 15:53–17:03 IST, peak 16:29 IST, ≈8.2% area obscuration; best reference Kanyakumari ≈52.9% at 16:59 IST; global peak 15:36 IST); 17 Aug penumbral lunar — not visible from India.
- **2028:** 12 Jan partial lunar — not visible from India; 26 Jan annular solar — not visible from India; 6 Jul partial lunar (23:49 IST) — visible from all reference cities; **22 Jul total solar globally — partial only from far-south India/Andaman among references** (Chennai, Bengaluru, Port Blair, Kanyakumari; **New Delhi not visible**; best Port Blair partial 06:12–07:48 IST, peak 06:57 IST, ≈17.5%); **31 Dec total lunar (22:21 IST)** — visible from all reference cities, totality semiduration 36.1 min (≈72 min), best of the 2028 eclipses for India.

### 2.4 Sade Sati / Dhaiya in 2027–2028 (Moon-sign level; owner direction: no Jyotishi sign-up/sign-off function)
- **2027:** Sade Sati — **Aries** rising → peak (3 Jun–19 Oct) → rising; **Taurus** rising from 3 Jun 2027 with a folded dip 20 Oct 2027–22 Feb 2028; **Pisces** peak → setting (3 Jun–19 Oct) → peak, continuing beyond 2028; **Aquarius** in setting phase all year with the folded 3 Jun–20 Oct 2027 gap, exiting Sade Sati on 23 Feb 2028. Dhaiya — **Sagittarius** 4th and **Leo** 8th while Saturn is in Pisces (Jan 1–Jun 3 2027 and Oct 20 2027–Feb 23 2028); **Capricorn** 4th and **Virgo** 8th while Saturn is in Aries (Jun 3–Oct 20 2027).
- **2028:** From **23 Feb 2028** Saturn settles in Aries — **Aries** peak, **Taurus** rising, **Pisces** setting continue; **Aquarius** exits Sade Sati on 23 Feb 2028; Dhaiya for **Capricorn** (4th) and **Virgo** (8th) from 23 Feb 2028. Other signs have neither in 2027–2028. Exact windows must be computed by the shared engine at build time.
- **Important:** `backend/src/engine/transits.ts` currently returns `verified: false` for Sade Sati. **Owner direction (25 Dec 2026): no Jyotishi sign-up/sign-off function is required for this section.** Leave the existing internal engine flag untouched and never expose it publicly; Gochar Sade Sati/Dhaiya content follows the same bilingual editorial review and publish workflow as every other transit page.

### 2.5 Key recommendations
- Reuse **existing production settings** only: `SR-01` primary engine stack, project Lahiri, mean node, whole-sign houses from Moon, existing combustion orbs; no parallel ephemeris in app.
- Exclude **Moon 160/161 sign ingresses and Moon combustion** from public lists (support/monthly explainer only); exclude **Ashtakavarga** from generic public pages.
- Treat **Vedha dynamically** on dated claims; generic prose explains inherent D17 quality and notes that another transiting planet in the Vedha house can moderate it. Blocked favourable becomes **Neutral** (never malefic). Public badge labels: **Supportive / Neutral / Challenging** — no numeric score.
- Eclipse pages must always lead with **India local visibility** and safety; never call a globally total/annular eclipse total/annular from India when local view is partial.
- Rollover **1 December IST**; previous years remain archives; generate drafts only and require bilingual editorial review + admin publish.
- Route namespace proposal: **`/gochar/`** and **`/gochar/{year}/…`**, Hindi `/hi/gochar/…` using existing mechanical `/hi` twins.

---

## 3. Owner decision record and checklist

**Owner approval recorded:** after Phases 1 and 2, the owner approved **"approve and continue"** — `D-T01`–`D-T16` (including Moon page as monthly-cycle **explainer-only** for launch) and Phase 2 defaults `D-P01`–`D-P12` are the approved baseline. The checklist below is retained as the Phase 1 record; no changes were requested. **Phase 3 content now awaits owner approval before Phase 4.**

| ID | Proposal | Recommended | Owner decision |
|---|---|---|---|
| **D-T01** | Edition = Gregorian calendar year in IST (`[1 Jan 00:00, 1 Jan 00:00)`); deliver 2027 + pre-generated 2028 date sets | Approve | Approved |
| **D-T02** | Default/menu edition rolls over on **1 December** IST each year; previous years remain archived/routable | Approve | Approved |
| **D-T03** | Reuse production engine settings only (`SR-01` primary engine stack, Lahiri ayanamsha, mean node, whole-sign houses, `kundli.ts` combustion orbs) | Approve | Approved |
| **D-T04** | Gochar reading uses D17 table from Moon; 3-step public labels Supportive / Neutral / Challenging; dated Vedha evaluated live with D17 pairs/exemptions; blocked favourable = Neutral; no numeric transit score | Approve | Approved |
| **D-T05** | Ashtakavarga excluded from generic public Moon-sign/transit pages (requires personal natal bindus) | Approve | Approved |
| **D-T06** | Public combustion windows for Mars, Mercury, Jupiter, Venus, Saturn; Moon combustion internal only; qualitative framing, no numeric modifier | Approve | Approved |
| **D-T07** | Public nakshatra ingress dates only for Jupiter, Saturn, Rahu, Ketu; nakshatra/pada for other planets shown only as metadata at ingress/station | Approve | Approved |
| **D-T08** | Moon planet page = monthly-cycle overview + 12-house-from-Moon guide; 160/161 Moon sign ingresses are support data, not a public list (optional month lookup if wanted) | Approve | Approved |
| **D-T09** | Sade Sati = Saturn in 12th/1st/2nd from Moon (rising/peak/setting; 200-day final-exit dip-folding); Dhaiya = 4th/8th; 2027–28 statuses as §2.4; no Jyotishi sign-off process or function | Approved 25 Dec 2026 | Approved |
| **D-T10** | Eclipses always show India local visibility + safety; never upgrade a locally partial eclipse to total/annular; 18 Jul 2027 marked barely perceptible | Approve | Approved |
| **D-T11** | Verification policy: every dated event checked by two independent ephemeris sources (eclipses also against published canon); fail closed if a check fails/missing; tolerances internal only | Approve | Approved |
| **D-T12** | Workflow: cron generation → draft in Supabase → bilingual admin/editor review → publish; e-mail alert on ready/failure/missing next-year; admin date override with audit trail | Approve | Approved |
| **D-T13** | Public copy/data carries no source names/URLs/`SR-xx`, no “verified” wording, no external links/scripts/embeds/images/APIs; internal folder never shipped | Confirm | Approved |
| **D-T14** | 8 life-area lenses for the 12 Moon-sign pages: Career & Work; Business & Money; Love & Marriage; Family & Home; Health & Energy; Education & Learning; Children & Creativity; Inner Life & Practice | Approve / adjust | Approved |
| **D-T15** | Labels: EN “Planetary Transit 2027” / “Planetary Transit Centre (Gochar)”; HI “ग्रह गोचर 2027” / “ग्रह गोचर केंद्र”; menu item directly below “All signs & periods” in Horoscope menu | Approve | Approved |
| **D-T16** | Routes: `/gochar/` (current default), `/gochar/{year}/…` with planet/sign/Sade Sati/eclipse pages; Hindi `/hi/gochar/…` via existing `/hi` twin mechanism; archive years keep URLs | Approve | Approved |

**Additional confirmation (resolved):** owner-approved baseline keeps the Moon page **explainer-only for launch** (optional month lookup deferred).

---

## 4. What happens after approval (staged workflow)

1. **Phase 1 — Mary (Analyst) — COMPLETE, APPROVED:** rules/methodology, verified 2027–2028 date set, outline, competitor analysis, risk register, source register; owner approved with "approve and continue".
2. **Phase 2 — John/Winston (plan/architecture) — COMPLETE, APPROVED:** delivered in `08-phase-2-architecture-and-implementation-plan.md` — data model and Supabase tables (editions, events, internal support, verification ledger, content library, edition copy, snapshots, overrides, signoffs, runs, alerts), public vs internal API shapes, reusable generator + fail-closed verification module, Cloudflare Cron reuse/extension and `SEND_EMAIL` alerts, 1 Dec IST rollover resolution and fallback, admin review/publish/override workflow with RBAC capabilities + audit trail, frontend route/component/nav plan, Modern Web Guidance guide IDs/fallbacks, migration/backup plan, and test strategy. Defaults `D-P01`–`D-P12` approved as baseline.
3. **Phase 3 — Paige (original EN/HI content) — COMPLETE, OWNER-APPROVED 25 Dec 2026:** delivered `09-content-library-en-hi.json` (315 pairs + 14 frames + 132 UI keys), `10-page-copy-en-hi.json`, generated previews `10-preview-2027.json` / `10-preview-2028.json`, and `11-phase-3-editorial-and-validation-report.md`. All validation and leak scans passed with 0 issues. Owner direction 25 Dec 2026: no Jyotishi sign-up/sign-off function; Sade Sati/Dhaiya content follows the same bilingual editorial review and publish workflow as every other Gochar page. **Phase 3 approval gate cleared; Phase 4 design in progress.**
4. **Phase 4 — Sally/Stitch (design, after relevant MWS guides already identified in `08` §5.4 are loaded + Phase 3 approval):** original inline SVG diagrams, responsive page specs (year, planet, Moon sign, Sade Sati, eclipse, print/share/ICS UX), accessibility and visual direction. **Owner approval gate.**
5. **Phase 5 — Amelia/Barry (implementation):** backend generator/API/cron/alerts/admin; Supabase migrations after verified backup; frontend pages, navigation item, rollover, bilingual parity, `.ics`/share/print; tests and SEO check. **Owner approval gate.**
6. **Phase 6 — Quinn (QA):** verify date parity with `03` and engine, rollover/leap/idempotency, EN/HI parity, no-external/no-source leakage, D18 SEO, accessibility, performance, production smoke test.

**Current stop point:** Phase 3 content is drafted, validated and awaiting owner approval. No code, database, migration, admin UI or production state was modified in Phase 3. Please review and approve (or request edits to) the Phase 3 pack before Phase 4 design begins.

---

## 5. Phase 3 content pack at a glance

- **Interpretation library:** **315 EN/HI pairs** — planet-sign 108, planet-house-from-Moon 108, house themes 12, life-area lenses 8, nakshatra transits 27, retrograde 6, combustion 6, Saturn phases 5, eclipses 10, FAQs 12, practical suggestion contexts 13 (56 bullet lines total). All family word budgets passed; EN total **11,918 words**.
- **Template frames:** **14** with validated EN/HI placeholder parity; all 14 rendered at least once in both annual previews.
- **UI keys:** **132** original `ui.gochar.*` labels/notes including 12 FAQ question prompts; EN/HI parity checked.
- **Total library entries:** **461** (315 + 14 + 132) in `09-content-library-en-hi.json`.
- **Page copy:** 4 year-edition heroes + grounded evergreen Moon, eclipse and Sade Sati/Dhaiya drafts in `10-page-copy-en-hi.json`.
- **Previews:** 2027/2028 fact counts match `03`: public sign ingresses **55 / 49**, nakshatra ingresses **10 / 10**, stations **11 / 11**, public combustion windows **10 / 11**, eclipses **5 / 5** with **3 visible / 1 partial-only solar / 2 not visible from India** in each year. All 14 template frames render in each year; sample context is Moon sign **Aries** for sign-dependent frames.
- **Eclipse honesty:** 2 Aug 2027 and 22 Jul 2028 are shown as **Partial only from India** with global-vs-local wording, city details and solar safety; 18 Jul 2027 is marked **barely perceptible**; 31 Dec 2028 lunar eclipse carries the ~72-minute totality note.
- **Sade Sati/Dhaiya (owner-approved, no sign-off gate):** **25 entries** (8 library + 1 template + 16 UI) plus the evergreen Sade Sati/Dhaiya page block and preview status renders are owner-approved standard content. No Jyotishi sign-off table, form, route, capability or gate exists; publication still follows the normal generated-draft, bilingual editorial review, verification ledger, snapshot and admin publish gates.
- **Scans:** forbidden-term, source-name/domain/URL, internal-event-ID, forbidden-key, UTC/ISO-timestamp, brace/angle-bracket and HI-only-Latin-token checks all returned **0 issues** for `09`, `10`, and both previews. Full evidence is in `11-phase-3-editorial-and-validation-report.md`.
- **No repo code or database change:** Phase 3 outputs are JSON/Markdown files under `_bmad-output/transit/` only.

---

## 6. Reproducing and checking the Phase 1 date set

The verification probe lives **outside the repo** in the research workspace (`C:\Users\sanjay.bhati.OM\AppData\Local\Temp\opencode\transit-research`) and is not runtime code.

1. From the research workspace: `bun run compute-events.ts` (uses the `SR-01` primary engine library, the `SR-02` independent ephemeris library, project engine modules via `file:///…/backend/src/engine/index.ts`, and the downloaded `SR-03` eclipse catalogs; package names, versions and catalog identities are in `05-source-register-internal.md`) → writes `transit-dates-raw.json`.
2. `bun run transform-final.ts` → normalizes boundary degrees, assigns stable IDs, adds clipped combustion fields/counts/roll-up checks, writes `_bmad-output/transit/03-verified-transit-dates.json`.
3. Inspect: `03-verified-transit-dates.json` top-level `verification_summary` and per-year `checks_summary`; `02-verified-date-set.md` is the human-readable table of the same data. `events-listing.txt` in the research workspace is a compact plain-text listing used for cross-checking.
4. **Port note for Phase 5:** the probe is not portable runtime code; Phase 5 ports the same definitions and event IDs into a deterministic backend generator with the same verification policy and fail-closed gate. Do not add a second ephemeris to the browser/backend.

**Phase 1 sanity checks run:** JSON parses; required keys/counts present; every public event row in `02` traced to JSON IDs; 523 events / 579 checks; all checks pass. Source names/URLs are confined to `05-source-register-internal.md`; other docs reference `SR-xx`/`C-xx`.

---

## 7. Notes, caveats and files touched

- **No code, frontend, backend, database, migration or config file was changed in Phases 1–3.** Only new files under `_bmad-output/transit/` (Phase 1 pack, `08` Phase 2 plan, `09`/`10` content files, annual previews and `11` Phase 3 report) and this README status update were made (untracked; not committed, awaiting owner approval). Pre-existing modified/untracked workspace files (including Vastu/home-nav artefacts and `backend` dirty state) were left untouched.
- **Phase 3 authoring tools:** library/preview assembly and validation ran in a temporary workspace outside the repository; those scripts are not runtime code or deliverables. Re-run validation of the emitted files requires the temporary authoring scripts or the Phase 5 parity tests once implemented.
- **Unverified/lead caveats:** `SR-09` was not directly inspected; some source URLs were not captured in the probe transcript and are marked “not captured” in `05`. These are internal-only leads and are not used to generate public claims.
- **External spot-check caveat:** the earlier attempt to fetch a live published comparison page (existing fixture lead `C-03`) was unavailable/gated; the existing repo's Saturn-ingress fixture (`SR-04`) remains as the precedent check. The 2027–2028 set itself is verified by two independent ephemeris sources (SR-01 + SR-02) and eclipse canon (SR-03).
- **Sade Sati flag:** engine output still carries `verified: false` internally; leave it untouched and never expose it publicly. No Jyotishi sign-up/sign-off function is implemented for this section (owner direction 25 Dec 2026).
- **Scratch files:** the research workspace and temp probe scripts are outside the repository; they are not deliverables and can be deleted after Phase 5 porting if not needed.

---

*Phase 3 is owner-approved and Phase 4 (Sally/Stitch design) is in progress. Sade Sati/Dhaiya public copy uses normal bilingual editorial review and publish workflow; no Jyotishi sign-off function exists.*
