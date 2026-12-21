# Changelog — Vyotish-Astro

All notable changes to the Vyotish-Astro project (meta repository tracks the project as a
whole; per-repo detail lives in each repo's own history).

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Universal section search, scrolled brand and directory polish (21 December 2026)

- Integrated the Stitch **"Vyotish Universal Section Search"** across the home page sections (Free Calculators, Consult Jyotish Scholars, Sacred Vedic Pooja Catalogue) and the `/consultations/`, `/poojan/` and `/calculators/` hubs in EN and HI. New reusable `SectionSearch.astro` + pure `lib/section-search.ts` + localized copy provide instant card filtering, clear/reset, quick-filter chips, localized live counts, empty states and Devanagari-safe token matching. Categories are derived from real API rows: astrologer Vedic Kundli / Marriage / Muhurat / Vastu Shastra / Available Now; puja Graha Shanti / Shiva Aradhana / Vastu & Home / Online Sankalp; calculators Birth Charts (6) / Doshas & Transits (4) / Numerology (6) / Sun, Moon & Fun (7) across 23 unique tools (duplicate featured/more slugs removed; Hindi edition falls back to EN featured blocks when the HI block payload has none).
- Home: calculator header search replaced with “All calculators →” to `/calculators/`; non-working specialization select replaced with “View all astrologers →” to `/consultations/`; astrologer cards are clickable to their profiles (stretched profile link plus visible “View profile →”) while Request Consultation still opens the real booking modal; removed “Live chat and audio calling are coming soon.” from the section note. Removed the illustrative launch-preview note from `/consultations/`; rebuilt the consultations, poojan and calculators hubs to the Stitch card/search layout on D11 tokens/dark mode while preserving OfferStrip, existing data/links and the live booking POST forms.
- Header: the utility-bar brand and a compact sticky-header brand (`data-home-brand`) return to the top of the current home route without reload (clearing section hashes) and navigate home from other routes; the compact brand appears only once the utility bar scrolls out and is icon-only at ≥1280px so the centred 10-tab mega nav is unaffected. Gemstones no longer forces night mode (`lockDark` removed) and follows the site’s normal day/dark default.
- Verification: `bun test scripts` 99 pass (15 new section-search tests); `qa/e2e-section-search.mjs` 165/165 locally and 165/165 on https://vyotish.com after final go-live; `qa/e2e-puja-picker.mjs` passed locally and on production (EN desktop + HI mobile); `qa/e2e-search-profile.mjs` 161/161 on production; `astro check` 0 errors; Biome clean on changed/new files; build with `PUBLIC_VASTU_ENABLED=true`, `check:seo`, `check:icons`, 802-URL build link check and dist sweep (714 HTML pages) passed. Independent BMAD review completed and its High/Medium findings plus actionable Lows applied: Gemstones live-store CTA uses theme-aware tokens, Vedic Kundli classification is specific to kundli/kundali/horoscope/prashna/rashi/nakshatra, Latin search matches whole words/≥3-character prefixes while Devanagari keeps substring matching, canonical 23-tool catalogue `src/lib/calculator-catalog.ts` audited against the tool registry, home search labelled as featured, coarse-pointer chips 44px, named search landmarks, `data-utility-bar` marker, clear-button reset and transliteration/category edge cases. Calculator lede removes `(/api/v1)` in both languages. The home “Sacred Vedic Pooja Catalogue” heading is now a localized link to `/poojan/` with hover underline/colour, and each home sample pooja card links to its own pooja detail page (`/poojan/{slug}/`, localized on HI) with whole-card hover/click and the Book Pooja button still opening the booking modal. No Vastu files changed. Frontend commits `9c9ce1f`, `cbc1dff`, `6fc3bb6`, `6835c91`, `22015c5`; Cloudflare Pages deployment `e69c4b66` succeeded and Frontend CI run `50740946867` passed. [Story and review record](docs/plan/story-section-search-directory-cards.md).

### Top-nav search, astrologer detail view and header polish (21 December 2026)

- Integrated the Stitch **"Vyotish Top Nav Search Bar"** from "Modern Search Bar Design": a pill searchbar in the utility bar (centered at ≥1280px, full-width row below on smaller screens), lazy-loaded build-time index JSON (`/search-index-en.json`, `/search-index-hi.json`, served as static assets with a 1-hour cache rule and excluded from the Worker), category tabs, trending chips, quick jump, highlight, clear, live result count, click-outside/Escape close, Up/Down/Enter keyboard navigation, IME-safe composition handling and a `⌘K`/Ctrl/⌘+K shortcut that does not hijack editable fields. Hindi tokenization preserves Devanagari matras and ranking sends queries to the exact localized route; head-term ranking and quick-jump tie-breaks live in unit-tested `src/lib/search-score.ts`. The inner input focus ring is removed so focus stays on the outer pill like the design.
- Rebuilt `/consultations/[slug]/` and `/hi/consultations/[slug]/` to the Stitch **"Astrologer Detail View"** with D11 tokens and dark mode: profile hero with availability status, experience/languages/calculation-method strip, about + expertise, session types, prepare cards, sticky action panel (rate, no-payment-online note, preferred-time quick-pick toggling/syncing with the booking form, request anchor, all-astrologers link), anchored booking form and fine print. Existing SEO metadata, JSON-LD, breadcrumbs and consultation POST behavior are preserved.
- Carried the earlier header polish into the same release: brand and Talk-to-Astrologer CTA moved into the utility bar, precision line removed, main header limited to the centered 10-tab mega nav (equal 16px gaps), home portal count now derives from `NAV_TABS.length`, and the Vastu dropdown grid/panel alignment left untouched.
- Frontend commit `58f1235` pushed to `main`; Cloudflare Pages production deployment `0008862f` built and deployed successfully at 00:15 IST and Frontend CI run `50664818285` succeeded. Verification: `bun test scripts` 84 pass (7 new search-score tests), `qa/e2e-search-profile.mjs` 161/161 locally and 161/161 on https://vyotish.com, `astro check` 0 errors, Biome clean on changed files, build with and without `PUBLIC_VASTU_ENABLED`, `check:seo`, `check:icons`, 802-URL build link check and dist sweep (714 HTML pages) all passed. Independent BMAD review findings were applied. [Story and review record](docs/plan/story-home-search-and-astrologer-profile.md).

### Panchang cache-warming heartbeat (17 December)

- Restored the daily cache warmer after Worker external-request limits prevented its heartbeat from being written. The backend's Bun-based GitHub Actions workflow warms up to 1,000 population-ordered cities at 05:45 IST and prunes the cache, while the Worker keeps its 06:20 IST watchdog. `/health` and the watchdog share validation of the recorded run. Cache upserts refresh `computed_at` on repeated computations.
- Owner-requested release `521eb60` and `2355124`: both production deployment and warm workflows succeeded. The final run warmed 1,000/1,000 cities in 69 seconds, pruning succeeded, and `/health` returned `stale: false`. Four sampled city cache hits carried timestamps from the final warm run. Backend 1,001 tests, lint and typecheck passed. [Story 3.1c review and release](docs/plan/story-panchang-warm-heartbeat.md).

### Local page suites, dist sweep and not-found script policy (17 December)

- The four calculator, birth date/time and place-picker suites run through `bun qa/run-suites.mjs` on the local frontend and loopback-only backend. Set `QA_BASE=https://vyotish.com` to run against production. The runner reports refused API calls and stops its local servers when it finishes.
- `bun qa/dist-sweep.mjs` recognises quoted public blog image addresses from the project's storage bucket and checks script policy and executable inline-script hashes on every built HTML page. The 404 page now receives the same script policy as other static pages.
- Verification and BMAD review are recorded in [the story](docs/plan/story-qa-suites-local-sweep-not-found-policy.md). All four suites passed locally and on production, the backend passed 987 tests, and the frontend build, unit, type, lint, icon and SEO gates passed. The sweep covered 686 HTML pages and detected all planted policy and storage regressions. A browser confirmed that the new 404 page retains its theme and consent behavior while blocking injected scripts and handlers.
- Released with owner approval. Backend `c75ae4b` deployed as Worker version `276f5323`, and frontend `44d2bae` deployed to vyotish.com through Pages deployment `f737ce0c`. Both CI runs succeeded. The production 404 browser proof passed once the edge served the new page, and all four production E2E suites passed again. Four permanent policy tests followed in frontend `9ca74e8`, bringing the frontend test suite to 77 passing tests. Its Pages deployment `45dd1709` and CI succeeded, and the final live 404 browser proof passed again.

### One main landmark on the home page, five QA harness repairs, zodiac icon tests (17 December)

- **Home page — one `main` landmark.** `/` and `/hi/` had two: the page body in `src/components/pages/HomePage.astro` was a second `<main>` inside the layout's, which axe flags under three best-practice rules (found by the icon check of 16 December). The inner element is now a plain `<div>`. The layout record of both pages — 12,191 values over two widths and both themes — is unchanged apart from the tag, the landmark count and one computed style with no visual effect. Story: [story-home-main-landmark-qa-axe.md](docs/plan/story-home-main-landmark-qa-axe.md).
- **QA harness — the five scripts left on 16 December.** `qa/crawl.mjs`, `qa/e2e-s13-calculators.mjs`, `qa/e2e-s14-calculators.mjs`, `qa/e2e-s16-datetime.mjs` and `qa/e2e-place-picker.mjs` injected axe with `addScriptTag`, which the site's Content Security Policy blocks; the crawler's report therefore held `axe-error` on every page and never an axe result. They now inject it with `page.evaluate`, like the three suites repaired on 16 December. The crawler holds real results (no WCAG A/AA violation on its first eight pages), and the S13 suite runs its contrast step again (six checks, all pass). Three of the suites still stop before that step on a local dev server, for reasons older than this change (URLs without the trailing slash; the backend's CORS policy) — reported to the owner, not part of this entry.
- **Zodiac icon tests**, after the owner confirmed the live result on 17 December 2026: a unit test for the sign list (`bun test scripts`: 73 pass), a build gate (`bun run check:icons` — no zodiac glyph in any tracked text file; every icon in the build has the seven attributes the component writes, is square and at its page family's size, holds nothing but its paths, and draws the right sign; the four hubs and all pair pages are covered, and so is a pair page that draws nothing), a zodiac-glyph pattern in `qa/dist-sweep.mjs` for pages and scripts, and the list generator kept in the frontend repo (`scripts/prepare-zodiac-icons.ts <folder> <tag> <commit>`), which reproduces the committed list byte for byte. Each was shown to fail on planted faults (gate 45 cases, with 5 controls that must stay green; unit test 8; generator 10). `check:icons` joins `check:seo` in the pre-push checklist ([seo-runbook.md](docs/seo-runbook.md), section 1); like it, it is not part of the build and does not run in CI. Independent code review before the commit, in three rounds: approve with changes, approve with changes, approve; every finding was applied and proven on broken input again, except one nit the reviewer marked as needing no action. Nothing a visitor receives changes. Details: [zodiac-icons.md](docs/plan/zodiac-icons.md).
- Released on 17 December 2026 with the owner's consent ("continue and finish all tasks"): frontend `0d01d35` (home page) and `0d4074f` (the tests) pushed to `main` at 08:10 IST; Cloudflare Pages production deployment `75868a4f` (successful) served the home pages with one `<main>` from 08:14 IST, and the frontend CI run for the commit succeeded. Live checks after the release: both home pages hold exactly one `<main>` and axe reports 0 violations with all rules on (21 checks, 0 fail); the release sweep passes on 306 of 306 pages (2,232 icons, 0 glyphs); the eleven-place icon check with axe passes (352 checks, 0 fail).

### One SVG icon set for the zodiac signs (16 December)

- Released on 16 December 2026 with the owner's consent: frontend `cf5d441` pushed to `main` at 23:25 IST; Cloudflare Pages production deployment `0c27120b` (successful) served the new build from 23:28 IST (prerendered pages caught up a few minutes later on the edge cache), and the frontend CI run for that commit succeeded. Independent code review before the commit: approve with changes, all findings applied. Live checks after the release: all 306 pages that draw a sign pass in both languages (2,232 icons, 0 Unicode glyphs left); the horoscope suite passes end to end (72 pages, 0 axe violations); the compatibility and icon suites pass. The permanent tests — unit test for the sign list, dist-sweep pattern, build-output check — follow in a separate commit once the owner has seen the live site (added 17 December: see the entry above).
- The twelve zodiac signs are no longer Unicode glyphs, which every operating system drew differently. They become the **Tabler Icons zodiac outline set (MIT)**, copied into the project and drawn inline by one `ZodiacIcon` component from a single sign list (`src/lib/zodiac-icons.ts`: Mesh = Aries … Meen = Pisces): `currentColor`, one stroke width, no icon library, no extra request. In place on the home sign cards, the horoscope hub, the horoscope reading pages (heading badge and sign picker), the compatibility hub and all 78 pair pages, in English and Hindi. Cost: about 5 KB more HTML on a 12-sign page before compression, about 0.5 KB after gzip. Decision: D19. Story, review and evidence: [zodiac-icons.md](docs/plan/zodiac-icons.md).
- **QA harness repair found by the before-change baseline:** `qa/e2e-contrast.mjs` and `qa/e2e-aria.mjs` injected axe with `addScriptTag`, which the site's Content Security Policy blocks, so both suites failed on unchanged code. They now inject it with `page.evaluate`, like the other suites. The code review found the same line in `qa/e2e-horoscope.mjs`, whose accessibility step had therefore never run on a server that sends the policy; repaired the same way — the suite now passes end to end against the live site (72 pages, 0 axe violations). Five older scripts (`qa/e2e-s13-calculators.mjs`, `qa/e2e-s14-calculators.mjs`, `qa/e2e-s16-datetime.mjs`, `qa/e2e-place-picker.mjs`, `qa/crawl.mjs`) still carried the line and were not touched (repaired 17 December: see the entry above).

### Backend deploy pipeline retries and verifies (16 December)

- The "Deploy Backend" pipeline failed twice on 15 December (`bd6f62a`) with Cloudflare's catch-all error `10013` after the Worker version had already uploaded, and the deployment was completed by hand through the API. Backend `b2d3161` replaces the single `wrangler deploy` call with `scripts/deploy-worker.ts`: up to four attempts, and after each one the deploy counts as done only when the exact version this run uploaded serves 100 % of traffic — so a call that failed after creating the deployment stays green, and a failure before the upload can never pass as a success. The commit's own pipeline run succeeded. Story: [story-backend-deploy-retry.md](docs/plan/story-backend-deploy-retry.md).

### Hindi editorial review (recorded 15 December)

- Rewrote the Hindi edition of the Makar Sankranti article and the seven Hindi Learn lessons. The content-only migration went live on 15 December 2026 at 00:55 IST and Cloudflare Pages rebuilt a minute later; the migration file (`bd6f62a`) and the [plan note](docs/plan/hindi-editorial-review.md) were committed the same evening as the record. The production migration tracker does not list it. Story: [hindi-editorial-review.md](docs/plan/hindi-editorial-review.md).

### SEO overhaul (Epic 15 — S33–S42)

- Released on 15 December 2026: frontend `dff733c` + follow-up `42c8002` on `main`, Cloudflare Pages production deployments `0e3db195` and `740bd975` (both successful, serving vyotish.com). Independent code review before the commit: approve with fixes, all findings applied. Production measurements: [BASELINE.md](qa/seo-2026-12-15/BASELINE.md) → [AFTER.md](qa/seo-2026-12-15/AFTER.md).
- Researched current SEO practice with five parallel research agents, measured the live site as a baseline ([BASELINE.md](qa/seo-2026-12-15/BASELINE.md)), wrote and BMAD-reviewed one Epic with ten enriched stories ([seo-overhaul.md](docs/plan/seo-overhaul.md)), then implemented and released them as one frontend release.
- **Links and index control (S33, S34):** every internal route href ends with a trailing slash (`withLang()` now normalises before its English early return), the mega menu no longer links `noindex` category archives, tag chips are `nofollow`; `/coming-soon/` and the gemstones pages are `noindex`; `robots.txt` states the AI-crawler policy (allowed).
- **Titles, descriptions, trust copy (S35):** titles keep the brand and are cut only on word or clause boundaries, descriptions on sentence or word boundaries — no ellipsis, counted in graphemes; thin titles lengthened; pooja pages describe the pooja instead of its category label; Hindi profile/puja pages fall back to Hindi templates. "Verified scholars", the gemstone certification teaser and the "144 pairings" count were removed as unverifiable.
- **Share cards, icons, manifest (S36):** generated from the existing `favicon.svg` — `favicon.ico`, touch icon, manifest icons and a 1200×630 card per language; every page emits Open Graph and Twitter image tags, `og:locale`, icon links, a web manifest and `max-image-preview:large`.
- **Structured data (S37):** stable `@id`s for Organization, WebSite, WebPage, Article, Service and ProfilePage; `logo`, `contactPoint` and `alternateName` on the Organization; `Service.offers` where a price exists; breadcrumb trail on the 330 city pages; Hindi labels for chrome strings that were still English.
- **Sitemap, feeds, linking depth (S38, S39):** one shared URL list drives the XML sitemap (`lastmod` only on date-keyed pages) and new HTML sitemaps at `/sitemap/` and `/hi/sitemap/`; a Hindi RSS feed and per-language autodiscovery; every blog post and all 78 compatibility pairs linked from their hubs.
- **Content depth (S40):** explanatory "About this calculator" blocks on all 46 calculator pages, an "About this panchang" block on city pages and intros on four hubs, in English and Hindi, with engine facts cited in code comments.
- **Caching and gate (S41, S42):** icons and share cards cached for seven days, the Turnstile loader and manifest for one day; `bun run check:seo` scans the build output for every regression above; owner register, KPIs and a monthly checklist in [seo-runbook.md](docs/seo-runbook.md).

### Website audit fix batch 2 (S31)

- Completed the 2026-12-08 full-site audit ([AUDIT-REPORT.md](qa/audit-2026-12-08/AUDIT-REPORT.md)) and deployed all 22 owner-approved fixes (`AUD-003, 004, 005, 006, 008, 010, 012, 013, 014, 015, 016, 017, 018, 019, 020, 021, 022, 026, 028, 030, 031, 032`); the remaining 24 findings stay deferred per owner instruction. See [story-audit-fix-batch-2.md](docs/plan/story-audit-fix-batch-2.md).
- **Backend (`a978b60`) + DB (`audit_batch2_ops`):** public `Cache-Control` on horoscopes, bounded/cached panchang lat/lng and month queries, edge rate-limiting on DB-backed GET groups, `AbortSignal.timeout` on upstream Supabase fetches, 2000-char enquiry message cap, Turnstile unset warning + `/health` flag, blog search `%`/`\` wildcard sanitization, `horoscopes_public_grid_idx`, population-ordered panchang warm with `panchang_warm_log` + `/health` staleness reporting, watchdog alert resolution/pruning, `astrologers.availability_label_hi`, and 30–60 s in-isolate admin identity caching (971 tests passing).
- **Frontend (`80916b1`):** `BookingForm` in-flight submit lock, prerendered SSR HTML across all 144 compatibility pair pages (`data-zc-ssr="1"`, zero client pair fetch on load), site-wide `BreadcrumbList`/`FAQPage`/`Article` JSON-LD, final footer category slugs, Hindi availability localization, in-subset icon fallback, native `<dialog>` + `showModal()` `BookingModal` with `closedby="any"` + pointer-position fallback, and immutable 1-year font caching with primary face preloads.
- **Media & secrets (`AUD-005`, `AUD-006`):** recompressed blog images to ≤235 KB WebPs (originals archived in private `media-originals`; legacy PNGs removed from public `media`; blog hub image transfer 378 KB EN / 316 KB HI), rotated the Supabase service-role key zero-downtime across Cloudflare Worker `astro-backend` and GitHub Actions (`horoscopes.yml` dispatch `#48051368556` green; old `default` key deleted and verified `401`), and removed `backend/.env` from the Downloads repo tree.

### Calculator audit

- Removed internal research markers and Jyotishi review notices from public calculator results, Matching and Panchang. Kept the public calculation explanations and the internal review records. [Release verification](docs/plan/calculator-audit.md#public-calculator-copy-follow-up--5-december-2026)

- Deployed the approved calculator audit on 5 December 2026. Verified all 46 English and Hindi routes, seven live API cases, and browser calculation flows in both languages. [Production record](docs/plan/calculator-audit.md#production-release--5-december-2026)

- Added Bharat-series plate readings and corrected Sade Sati scanning for short sign changes. The calculator and Kundli now display temporary pauses in grouped windows. Added published Saturn ingress fixtures, expanded the Manglik comparison and sourced the Kartikeya association used for Mars in Ishta Devata.

- Fixed JSON submission and owner birth-date handling for Vehicle Plate, and corrected month-end age, leap-day anniversaries and local-date defaults.
- Added repeated birth-time selection, stronger validation and field-linked errors, bounded name-game folding, and an optional Pythagorean name calculation with master numbers.
- Added bilingual calculation explanations for all 23 tools and regression coverage using recorded astronomy references. See the [inventory](docs/plan/calculator-audit-inventory.md) and [audit and review](docs/plan/calculator-audit.md).

### Horoscope calculation and content audit

- Added IST Moon sign and nakshatra changes for the daily tabs and full-date Chandrashtama detection. Monthly sky events use their calculated civil dates, and testing days show challenging planetary influences.
- Aligned bilingual phrase selection and fallback text, corrected the bīja presentation and long-period lucky attribution, and keyed page caching to the IST date. Updated the method disclosure and removed the unsupported review claim. See the [Horoscope audit and BMAD review](docs/plan/horoscope-audit.md).
- Adopt D17 for the public IST edition. Use Sastri’s Gochar and Vedha conventions, weight intraday Moon placements by duration, and reuse the resulting daily scores across periods. Use the graha invoked by the mantra as the devotional label.

### Kundli zodiac boundaries

- Use the same zodiac boundaries for Kundli signs, nakshatra/pada, D9, birth Panchang, and Vimshottari. Gun Milan reads the same Moon classification. See the [JHora interoperability and release audit](docs/plan/jhora-interoperability.md).

### Kundli Matching scoring audit

- Rebuilt the North Indian Gun Milan score tables and reused the shared Kundli Lahiri Moon placement.
- Published English and Hindi koota breakdowns with separate Nadi, Bhakoot, Gana and Manglik explanations. Compared 25 dated pairs with two independent calculator implementations and verified both production pages. See the [audit and release record](docs/plan/kundli-matching-audit.md).

### Inbox request-management revamp (S29)

- Rebuilt the admin Inbox into a working request-management system: a unified list over
  consultation/puja/message requests (counter tabs, search, status/assignee/priority/type/
  date filters with removable chips, sort, pagination), bulk status/assignee/priority
  operations with per-item results, and a Details/Notes/Activity drawer with full
  untruncated fields, click-to-copy contact chips, attachments section, author-editable
  notes with @mentions, and an audit-derived activity timeline.
- Adopted the owner-briefed 5-status workflow (new → in progress → waiting on client →
  resolved → closed; reopen from resolved/closed for admins) as **config-driven** data in
  `site_settings.inbox.workflow` — admin-editable via Settings, structurally validated,
  with a built-in default fallback. The old verify-before-close gate is retired; stored
  statuses were remapped in migration `20261204120000_inbox_revamp.sql` (additive, no
  rows deleted; cancellation reasons preserved as resolution notes).
- Added backend capabilities: optimistic locking (409 conflict on stale updates), staff
  scoping (booking managers read/act only on unassigned or own rows), priority levels,
  unread/read tracking with counters, per-request activity timeline, in-app notifications
  (assignment/mention/new request) with a sidebar badge, optional email side-channel
  behind `inbox.email_notify` + the SEND_EMAIL binding (off by default), client reply
  endpoint (honest 503 until Email Routing is enabled), auto-assignment hook (off by
  default), and render-ready `request_attachments` storage (public upload is a follow-up).
- Swept the admin app for slash-less internal URLs (edit redirects, login redirects,
  sidebar, dashboard cards) that production's 308 redirects masked but which 404 in dev —
  now canonical everywhere.
- Tests: backend 794 pass; e2e inbox suite 69/69, posts suite 44/44; frontend lint,
  astro check, and build green.

### Email alerts wired (Email Routing live)

- Enabled Cloudflare Email Routing on the vyotish.com zone (status `ready`; MX →
  `route1/2/3.mx.cloudflare.net`, SPF TXT added) and verified `vyotish@gmail.com` as a
  destination address.
- Declared the `SEND_EMAIL` binding on the backend Worker (unrestricted — delivers to
  verified destinations today, any recipient once the sending domain is onboarded) and
  set the `ALERT_EMAIL_TO` secret (vyotish@gmail.com). Watchdog alert emails after an
  unhealed repair run are now deliverable; the honest reply-503 remains only for
  deployments without the binding.

### Privacy & cookie notice accuracy (S28)

- Updated the English and Hindi cookie banner (`src/lib/i18n/chrome.ts`), Privacy Policy
  (`src/lib/i18n/privacy.ts` and Supabase `content_blocks` `legal.privacy`), and layout
  comments to explicitly disclose cookieless Cloudflare Web Analytics while keeping
  cookie-based Google Analytics 4 consent-gated.

### Learn CMS and bilingual articles (S27)

- Migrated the Learn section from static Markdown files to Supabase (`public.learn_articles`)
  with public APIs (`/api/v1/learn/articles`, `/api/v1/learn/articles/:slug`) and a full
  Admin Learn CMS (`/admin/learn`, `/admin/learn/edit`, dashboard stat card, and sidebar link).
- Fixed English ↔ Hindi switching for Learn articles by adding paired `/hi/astrology/learn/<slug>/`
  routes for all 7 existing topics with Hindi titles and topic highlights. Highlight-only Hindi
  pages serve with `noindex` and are excluded from `sitemap.xml` and `hreflang` until Hindi
  body prose is saved in Admin, at which point they auto-index with reciprocal `hreflang`.

### Phase 1 website audit

- Fixed first-submit place resolution, current dasha and Manglik results,
  booking phone validation, mobile targets, and the homepage copyright year.
- Added a single monthly Panchang request, date-qualified moon events and
  transit explanations for new horoscope ratings.
- Added responsive blog media, a subset icon font, sitemap and link checks,
  structured data, response security headers and an Access-gated admin build.
  [BMAD story and deployment notes](docs/plan/story-audit-phase-1.md)

### Muhurat

- The finder uses ten documented event profiles and checks eligible intervals
  against local Panchang transitions and daily exclusions.
- Today uses the selected place's date and adds Dur Muhurta and Varjyam.
  The finder labels overnight endpoints, separates unavailable days from
  non-matching dates, and removes the internal sample notice.

### City Panchang and festival calculations

- Place search opens daily and monthly Panchang for any resolved location.
  Festival cards display names and descriptions without public source
  labels, edition details, or links.
- Search cancels stale requests, the monthly calendar opens in the selected
  date's month and fits narrow screens, and polar dates without sunrise have
  a specific availability message.
- The festival catalog includes 156 dated entries from the IMD edition and its
  supplementary listings. City-local rules cover Karwa Chauth, Smarta Ekadashi,
  Pradosh, Sankashti Chaturthi, Purnima Vrat and Darsha Amavasya.
- The Lahiri correction aligns all 13 solar ingresses tested against IMD within
  one minute. City pages show date coverage, scope and source links.
- Long card values wrap and the festival heading uses public-facing language.
- Karwa Chauth uses a recurring city-local moonrise rule. Panchang calculations
  use correct civil-date boundaries, current cached limb selections, the
  daylight fifteenth for Abhijit, and corrected Adhika-month assignment.

### Homepage Panchang

- The English and Hindi homepages render today's New Delhi Panchang in the
  initial HTML. City and day switches use the selected city's local calendar
  and clock, with loading feedback and a fallback when the API is unavailable.

### Calculators overhaul — Epic 14 (owner directive 2026-11-21: "cross check and fix outputs of all the calculators")

BMAD pipeline (Mary research → Quinn cross-check → Sally output-spec → Bob stories →
Amelia dev → Quinn verify). Full papers: `_bmad-output/calculators/`.

#### Root causes behind the owner's "missing details / wrong alignment" report
- **Missing details:** 20 endpoints returned rich payloads the old page never rendered —
  it dumped raw rows (`grid-result`) with no verdict, chips, tables or interpretation.
- **Wrong alignment:** Astro scoped CSS never matches JS-injected DOM nodes, so every
  result block was unstyled.
- **Wrong values (17 proven bugs):** UTC day-shift solver for evening births (P0),
  tropical Rahu/Ketu (P0), sade-sati window start, raw manglik flags dropped when
  cancelled, mean-node formula, 6 dead pages (mangal-dosha/kaal-sarp wiring, FLAMES
  params, names-kind fields), missing required inputs (plate, gender, optional date).

#### Backend — 2 deploys, CI ✅, live-verified 27/27 (ab93aa0 + d362808)
- engine 1.4.0-alpha1: QB-01 UTC solver, QB-02 sidereal mean nodes, QB-05 raw manglik
  flags kept alongside cancellations, QB-06/07 sade-sati first-entry windows + dhaiya +
  phase_windows, cumulative antardashas, interpretations layer, kaal-sarp planet table,
  KARAKA_SCHEME, honest Unparseable plates.
- 4 new routes: nakshatra / lagna / vimshottari-dasha / mangal-dosha (+ vehicle-plate
  rewrite, name-numerology owner_compatibility). 313 tests green on pushed HEAD d362808.

#### Frontend — 3 commits pushed = D8 deploy (7ba48b4 → 3cf3301; 36 commits went live)
- Shared block renderer (`calculator-renderer.ts` + per-endpoint `calculator-render-map.ts`):
  verdict card (B1) + status chips (B2) + meaning/guidance/basis (B3) + detail cards,
  tables, Lo Shu 3×3, dasha bar/timeline (B4) + honesty rules: `verified:false` →
  P11 flagline, for_fun label, unmapped keys → "More details" fallback (B5).
- All 23 calculator pages rebuilt on it; `is:global` result styles off theme tokens;
  3 new pages (nakshatra / lagna / vimshottari-dasha); registry fixes (dedicated
  mangal-dosha + kaal-sarp routes, names-kind a/b fields, required plate input,
  gender select, optional owner date, sade-sati as-of); hub + sitemap updated.

#### Verification (S14-3)
- 26/26 regressions vs deployed backend **and** vs live vyotish.com post-deploy;
  27/27 live-Worker checks; 14/14 S13 e2e on the new renderer; 11/11 S14 UI checks;
  axe wcag2aa 8/8 (4 pages × light/dark); 92/92 result-bearing shots at
  360/768/1024/1440 → `_bmad-output/calculators/qa/shots-after/`.
- Deferred (documented): gochara overlay for dasha pages, P11 Jyotishi sign-off.

### Engine completeness + full page layer — Epics 1.8–1.10, 2.5, 4.1–4.6, 5.1–5.5, 3.2b/3.4b/2.3b (2026-11-19)

#### Backend — 5 deploys, CI ✅, all live-verified (3f177ac → 34da3c5)
- **1.8 Ashtakoota (3f177ac):** 36-guna/8-koota matching + Manglik (Lagna/Moon/Venus,
  classical cancellations); `verified:false` pending Jyotishi review (P11); self-match
  28/36 identity + recomputation cross-checks tested.
- **1.9 Configurability (f9fc742):** engine config (ayanamsha/month/house/chart style)
  with allowed-value validation; migration **0005** applied via MCP
  (`public.engine_*` site settings — do NOT re-run); **GET /api/v1/settings** (engine
  config + gemstones/contact/WhatsApp); panchang `hindu_month.primary`; kundli
  accepts strict-validated options.
- **1.10 Sade Sati + divisionals (02e6530):** Sade Sati window = first trio entry →
  final exit (retro dips ignored; **external anchor: Aquarius-moon 2020-01-24 →
  2028-02-23 matches published ingresses**), phases 1/2/3; Parashari D3/D7/D9/D10/D12
  (D9 sync-tested); ENGINE_VERSION **1.3.0-alpha1**; kundli response gains
  `divisionals` + `sade_sati` + `manglik` + `kaal_sarp`.
- **4.1 match endpoint:** POST /api/v1/kundli/match (Ashtakoota + Manglik both sides +
  classical combined note); shared birth validation extracted to src/lib/birth.ts.
- **4.4/4.6 tools (9ad9db8):** engine/tools.ts (Jaimini karakas, Ishta Devata base —
  deity table deferred to P11, Kaal Sarp ×12 types, Lo Shu, FLAMES/love/friendship
  for_fun, vehicle/mobile/name numerology, age) + **GET /api/v1/calculators/{…} ×16**.
- **5.2/5.3 (d3d25a4):** GET /astrologers(+/{slug}) + GET /pujas(+/{slug},?category=);
  POST /requests/consultation + /requests/puja (validation, per-IP throttle, slug→id
  resolution, anon inserts via RLS).
- **3.2b/3.4b (6ccd7ce, 34da3c5):** GET /api/v1/festivals?date=; Choghadiya slots in
  muhurat/today auspicious+avoid lists.
- Tests **177/177** green; biome clean; tsc strict clean (one CI lint failure on
  appended-file formatting — fixed in 34da3c5, CI green).

#### Frontend — LOCAL commit 9d20739 (NOT deployed; D8 gate)
- **+2,189/−75 across 26 files** — the full page layer over the API-first backend:
  - **5.1** /horoscope/ hub + **72 static** /horoscope/{sign}/{period} pages (12×6)
    with runtime API text + honest unavailable state.
  - **4.4/4.6** /calculators/ hub (DB-driven Tier 1 grid) + **17 shared-template tool
    pages** (BirthForm + generic result renderer; for_fun + P11 flags surfaced).
  - **4.3** /matching — Ashtakoota table + Manglik verdicts (browser-verified
    self-match 28/36).
  - **4.5** /astrology/learn — content collection + **7 original articles** (12 rashis,
    Navagraha, 27 nakshatras, houses, panchang, doshas, dasha) + /astrology hub.
  - **5.2/5.3** /consultations + /poojan directories (build-time API fetch) + shared
    BookingForm posting live to /requests/*.
  - **5.4** /gemstones wired to /settings (links out when the store URL is set).
  - **2.5** home picker cards → per-sign pages; calculators strip hrefs live (DB
    content_blocks hrefs updated via MCP).
  - **3.2b** city panchang: Today/Tomorrow quick buttons, festivals block, Hindu month
    + Samvat cells; **2.3b** consent-banner stub in Base.
- astro check 0 errors; biome clean; build OK; browser-verified: per-sign pages
  (API text live), sade-sati tool E2E, matching self-match, both directories,
  learn articles, gemstones branch.

#### Status
- **~42 of 50 tracked stories done.** Remaining: E6 (blog/admin), E7 (SEO/security/
  legal/analytics), E8 (QA/launch gates — owner participation), polish 3.1b (cache/
  cron), monthly calendar view, kundli interpretations, 5.2 profile pages.

### Epic 9 complete — API-first data plane live end-to-end (2026-11-19)

#### Backend — deployed 494aeff (CI ✅, verified live)
- **9.1 Supabase migration 0004** (applied once via MCP, vyotish-dev): astrologers/
  pujas extended additively for the design surface (title, availability, sort_order,
  accent, includes jsonb); NEW `faq_items` + `content_blocks` tables with public-read
  RLS (status='published'); D11-verbatim seeds (3 astrologers, 3 pujas, 3 home FAQs,
  5 content blocks) marked `is_sample=true`; generic V1 placeholders soft-retired
  (is_active=false) → exactly 3+3 active.
- **9.2 GET /api/v1/cities** (?lang=&country= — public city list; live: 30 cities
  incl. London/Kathmandu/New York with Hindi names) + **GET /api/v1/content/home**
  (one cacheable bundle: astrologers, poojas with includes, faqs, keyed content
  blocks; honest is_sample flags; 503 w/o creds, 500 on REST failure) — both
  live-verified.
- **9.3 Engine 1.2.0-alpha1:** panchang `active{as_of, limb→{window,next}}` —
  server-side current/next picking with deterministic fallbacks + `nowOverride`
  (D12: the frontend renders picks, never computes). Tests 113/113 green
  (pickActiveLimb boundaries/fallbacks, computePanchang active fields, cities/
  content route mapping/503/validation/500 with mocked Supabase REST).

#### Frontend — LOCAL commit 25bb1b4 (NOT deployed; D8 gate)
- **9.4 thin-client rewiring:** home content arrays, hero trust badges and
  gemstones kicker/title now BUILD-time fetches of /content/home with honest
  empty notes on failure; city select + kundli datalist RUNTIME fetches of /cities;
  panchang [city]/index getStaticPaths generated from /cities (30 pages);
  `src/data/cities.ts` (219 lines) DELETED; rashiphal text removed from
  HomeHoroscope (API-only data, honest unavailable line); HomePanchang renders
  server-picked `active` limbs — client currentLimb/nextLimb pickers deleted.
- astro check 0 errors; biome clean; build OK; browser pass: every home section
  renders from live APIs identically to the D11 mockup (astrologers VS/AD/RM
  initials derived, pooja ₹ formatting, 30-city datalist, Varanasi page props).
- Boundary kept: NAV_TABS + 12-sign identity remain frontend presentation config;
  ALL content/rows are Supabase→API.

### D11 design rebuild live-verified + D12 API-first directive (2026-11-19)

#### Decisions
- **D11 (owner directive):** attached homepage mockup = design source of truth;
  supersedes Sandalwood & Teal on redesigned surfaces.
- **D12 (owner directive):** API-first + Supabase-only data plane → new **Epic 9**
  (backend owns all logic, frontend renders from `/api/v1/*`, no baked data).

#### Backend — deployed 805babc (CI ✅, verified live)
- **1.7 engine:** Hindu month (Amanta+Purnimanta, adhika) + paksha + Vikram/Shaka
  Samvat + Choghadiya (day+night, drikpanchang-verified 14-weekday regression) +
  Hora — all surfaced in `/api/v1/panchang`. Live values match the design sample
  (Kartika • Shukla • Vikram 2083 • Shaka 1948).
- **5.1 partial:** GET `/api/v1/horoscope` (period/lang/signs) + rolling 12×EN/HI
  sample seeds (`is_sample=true`) — verified live.
- **5.5 partial:** POST `/api/v1/newsletter` (validation, source whitelist,
  per-IP throttle → 429, Supabase upsert) — happy path + validation verified live.
- Tests 96/96 green (hindu-calendar, choghadiya/hora regression, routes).

#### Frontend — LOCAL commit e303b6c (NOT deployed; D8 gate)
- Home + chrome (utility bar, header, footer) rebuilt pixel-exact to the D11
  mockup; Tailwind v4 utilities-only with `@theme` design tokens; chrome-reset
  scoped resets; dual theming (class+attribute); Material Symbols per design.
- Live islands: panchang (city/date, limbs, sun/rahu/abhijit, Hindu month &
  Samvat), horoscope (period tabs), kundli form (N/S/E SVG charts — live E2E
  verified), newsletter ×2; honest Phase-1 booking modal (no fake success).
- Fixes: unlayered `icon-display.css` so display utilities beat the Google-hosted
  icon rule; panchang island `sun` ReferenceError + duplicate nextLimb;
  kundli/muhurat page global styles scoped (bare `button` leaked onto chrome).
- Placeholder favicon re-coloured to D11 palette (+a11y title); biome
  tailwindDirectives + preset migration; biome clean; verified light+dark
  across home/kundli/muhurat/panchang pages.

### Infra complete — CI pipeline live + city-mode Panchang (2026-11-19)

- PAT vyotish-zcode-agent: Actions/Secrets/Workflows R/W granted (owner sudo).
- GitHub repo secrets set via API (sealed-box): CLOUDFLARE_API_TOKEN,
  CLOUDFLARE_ACCOUNT_ID, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
- Actions deploy pipeline LIVE: first run 44458377057 completed/success
  (8/8 steps: install→test→lint→typecheck→wrangler deploy). Push = deploy.
- Worker secrets set: SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.
- Panchang city mode LIVE on the API: ?city={slug} DB lookup (30-city seed),
  per-city IANA timezones (London/GMT verified), 404 for unknown slugs.
  Frontend /panchang/[city] pages now resolve their real city slugs.

### Re-theme — "Sandalwood & Teal" (owner brief, colours only)

#### Changed (frontend, local commit 0a84310)
- Palette replaced end-to-end: light (sandalwood #FAF6EE bg, white surfaces,
  teal #1F6F78 primary, terracotta #E58E62 accent) is now the DEFAULT theme;
  dark theme (#0F1B1C/#172627, teal #5CB8C2) provided per brief. Theme toggle
  follows the system setting by default and remembers the user choice.
- All colour centralised in tokens.css (--color-* tokens + legacy aliases);
  zero colour values outside the token file; all gradients/glows removed.
- Usage rules applied: teal primary buttons, terracotta CTAs with dark text,
  white secondary buttons with teal border, teal headings/links (terracotta
  hover), teal footer with white text, active nav = teal bg white text.
- Status chips (auspicious #1E6B3A/#E6F4EA, inauspicious #A32A2A/#FBE9E7 —
  dark variants supplied) always carry a ✓/⚠ icon or label, never colour alone.
- Favicon + wordmark recoloured (wordmark now inlines with CSS-var fills so it
  adapts per theme).

#### Fixed
- Five JS-injected islands (glance cells, Quick Kundli, Panchang detail,
  muhurat results, kundli charts/tables) had silently unstyled results —
  Astro scoped CSS cannot match innerHTML-injected nodes. Style blocks are
  now is:global. Bug existed since Epic 2/3; exposed by the re-theme QA.

#### Verified
- WCAG contrast script: light 12/12 and dark 12/12 pairs pass (4.5:1 text /
  3:1 UI); interactive borders use a stronger token where the decorative
  sandy border fails 3:1. Old-palette hex sweep across src+public: clean.
- Screenshots (light home, teal footer, dark muhurat chips, kundli chart)
  saved to session artifacts for owner review.


### Epic 0 — Foundations & Orchestrator (✅ core stories complete, 2026-11-18/19 overnight run)

#### Added
- docs: PRD digest, DECISIONS.md, plan/epics.md with BMAD epic/story plan, repo catalog.
- docs/plan/epics.md: workstream split (frontend / backend / database), API & data
  contracts v1, Epic 0 acceptance criteria.
- docs/placeholders.md: register of every placeholder/sample item to replace before launch.
- THIRD_PARTY_LICENSES.md: third-party licences and attribution obligations.
- Agent operating rules adopted by owner (commits, review, testing, layer ownership,
  cross-repo ordering) — recorded in agent memory and reflected in DECISIONS.md.
- Tooling: Bun 1.4.4 installed as the sole JS runtime (owner directive; no Node/npm).
- MCP connectivity: GitHub MCP + Supabase MCP verified with scoped PATs; Cloudflare MCP
  OAuth granted; Cloudflare wrangler deploy token created and verified active.
- **Epic 0.4 — Supabase live:** project `vyotish-dev` (ref owgszyhxvyomxyxhoeed,
  ap-southeast-1) created; schema V1 applied — 20 tables, RLS enabled on ALL 20
  (deny-by-default, inline user_roles policies, zero stored functions per D3);
  sample seed (30 cities GeoNames subset, 3 sample astrologers, 3 sample pujas,
  3 sample festivals, 3 sample muhurat rules, public.* site settings).
- **Epic 1.1/1.2 — calculation engine core (backend `src/engine/`):** Lahiri ayanamsha
  (validated vs published tables), astronomy-engine 2.1.19 wrapper, wrap-aware bisection
  finders, Panchang five limbs as start/end windows in the sunrise-based Vedic day,
  Rahu Kaal/Yamaganda/Gulika (unverified tables flagged pending Jyotishi review P11),
  Abhijit/Brahma Muhurta, moonrise/moonset.
- **Epic 1.3 — Kundli core:** nine grahas, Lagna (validated at sunrise across three
  locations), whole-sign houses, Navamsha D9, Vimshottari Dasha.
- **Epic 1.5/1.6 — calculator primitives + engine README:** moon phase, tropical sun
  sign, Rashi/nakshatra, Chaldean numerology; accuracy notes documented. A frame-mixing
  bug (sidereal vs tropical elongation) was caught by the moon-phase tests and fixed.
  **59/59 tests green.**
- **Epic 3.1 (partial) — GET /api/v1/panchang live** on
  https://astro-backend.vyotish.workers.dev (coords mode; city mode activates when the
  Supabase service key is configured as a Worker secret).
- **Epic 0.5 (partial) — GitHub Actions workflows written** in both repos (backend
  deploy-on-push; frontend build-only). Waiting on owner: PAT Workflow/Actions scope
  + repo secrets — see the morning action list.
- Backend CI gates: bun test, Biome lint, tsc strict — all green before every push.

#### Changed
- Astro-Backend: Express + Node scaffold replaced by Hono + Bun + TypeScript on
  Cloudflare Workers (Epic 0.2). `/health` and `/api` preserved; `/api/v1` introduced.
- Astro-Frontend: Vite + React SPA replaced by Astro 5 + TypeScript with the Cloudflare
  adapter (Epic 0.3). Coming-Soon page reproduced 1:1 — **pixel parity verified by
  side-by-side screenshots vs live vyotish.com** (artifacts saved for owner review).
- Design tokens (brand palette) and the swappable dummy Vyotish wordmark SVG introduced.
- Frontend `preview` = Bun static server (adapter lacks astro preview; workerd unstable
  on this workstation).

#### Deployment state (owner-authorised overnight run)
- **LIVE:** backend Worker `astro-backend` on Cloudflare (manual wrangler deploy);
  Supabase `vyotish-dev` database (schema + seed).
- **LOCAL ONLY (owner directive):** Astro-Frontend — committed `ea68a38`, NOT pushed
  (push to main would auto-deploy vyotish.com; awaiting owner build approval, D8).

### Pending (morning action list)
- Owner/I: grant the GitHub PAT `Workflow` + `Actions` scopes (browser, sudo needed),
  set repo secrets (CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY), then push the prepared workflow commits → CI goes live.
- Set `SUPABASE_SERVICE_ROLE_KEY` (+ `SUPABASE_URL`) as Worker secrets (`wrangler
  secret put`) → city mode + panchang_cache go live.
- Epic 0.5 completion: secret-scan pre-commit hooks installed in all three repos.
- Epic 1.3/1.4: Kundli + Muhurat modules; Epic 2: site shell.
