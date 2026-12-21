# Universal section search, sticky brand and directory polish (owner directive, 21 Dec 2026)

## Request

1. Scrolled top navigation: clicking the brand should return to the home page top; keep mega-menu functionality and make brand reachable while scrolled.
2. Gemstones must open in the normal day theme by default, like other pages.
3. Remove “Live chat and audio calling are coming soon.” from the home “Consult Jyotish Scholars” note.
4. Remove “Launch preview: profiles shown are illustrative while the directory is being finalised.” from `/consultations/`.
5. Add a “View all astrologers” link on home “Consult Jyotish Scholars” to `/consultations/`.
6. Remove the non-working specialization dropdown from home “Consult Jyotish Scholars”.
7. Home astrologer cards must be clickable to the astrologer profile while keeping “Request Consultation” working.
8. Replace the non-working home calculator search in the header with an “All calculators” link to `/calculators/`.
9. Add working section search in home Consultations, Poojan, Free Calculators, and on `/consultations/`, `/poojan/`, `/calculators/`.
10. Integrate the owner’s Stitch **“Vyotish Universal Section Search”** across those four page references, keeping existing content/data/actions and not touching Vastu core work.
11. Follow-up from owner during this change: remove `(/api/v1)` from “Every tool is computed by the Vyotish backend engine (/api/v1)” on `/calculators/` (EN + HI).
12. Follow-ups from owner after go-live: link the home “Sacred Vedic Pooja Catalogue” heading to `/poojan/`, and make each sample pooja card on home hover/click through to its own pooja detail page, matching the astrologer card behaviour.

## Design source

Owner-provided Stitch HTML references:

- `vyotish_section_search_desktop.html` — home sections
- `vyotish_consultations_consultations_desktop.html` — Consultations directory
- `vyotish_poojan_poojan_desktop.html` — Poojan catalogue
- `vyotish_all_calculators_calculators_desktop.html` — Free calculators hub

Mapped onto the existing D11 tokens, type scale, fonts and Material Symbols subset; no new fonts, icon library or dependency. No static mock data was copied over the real API-served rows.

## Modern Web Guidance (frontend/AGENTS.md)

Retrieved with `modern-web-guidance@1.0.3`:

- `forms` and `accessibility` — labelled search inputs, native button chips with `aria-pressed`, live result status, visible focus treatment, keyboard reachable controls, 44px action targets.
- `search-hidden-content` — filterable cards are hidden with `hidden`; empty state and reset button remain available to assistive tech while visible results stay in the DOM.
- `state-aware-sticky-headers` — compact brand is revealed only once the utility bar scrolls out and the header is stuck; no layout-affecting change while stuck, and native links remain the fallback.
- `dark-mode` — Gemstones follows the same saved/system theme path as every other page; the forced `lockDark` treatment was removed.
- `card` — clickable content cards use one stretched profile link with independent actions elevated above the overlay (`Request Consultation` stays operable).
- `css-layout`, `responsive-design` — flex/grid layouts wrap on 360–1920px without horizontal overflow; transitions respect `prefers-reduced-motion`.

## Implementation

- **Universal section search**: new `src/components/SectionSearch.astro`, `src/lib/section-search.ts` and `src/lib/i18n/section-search.ts`.
  - Progressive enhancement: cards remain visible and links work without JS; the module script filters `[data-section-item]` inside its own search root by text/keywords + category chip, updates the localized count and toggles the empty state/reset.
  - Search input, clear button, quick-filter chips, named search landmark, hidden live status, localized empty state and reset button follow the Stitch reference with D11 light/dark tokens. Filter chips are 44px tall on coarse pointers.
  - Latin queries match whole words or ≥3-character word prefixes (so short queries like `om`/`lo` cannot match inside unrelated words); Devanagari tokens keep substring matching for compound/inflected forms. Concatenated transliterations (`sadesati`, `kaalsarp`, `loshu`, `mangaldosha`) are included in card keywords.
  - Categories are derived from real data, not mock rows:
    - Astrologers: Vedic Kundli (specific to kundli/kundali/horoscope/prashna/rashi/nakshatra, not generic “Jyotish/Astrology” wording) / Marriage / Muhurat / Vastu Shastra / Available Now.
    - Pujas: Graha Shanti / Shiva Aradhana / Vastu & Home / Online Sankalp; underscore category slugs are normalized before matching.
    - Calculators: canonical 23-tool catalogue `src/lib/calculator-catalog.ts` (audited against `calculators/[tool].astro` in unit tests); Birth Charts (6) / Doshas & Transits (4) / Numerology (6) / Sun, Moon & Fun (7). API featured rows are optional presentation overrides — even if those blocks are unavailable all 23 tools remain in the full list. Duplicate featured/more slugs are removed.
  - Devanagari-safe token matching preserves matras; Hindi queries work on both language editions.
  - Calculator lede on `/calculators/` and `/hi/calculators/` now reads “backend engine” without the `(/api/v1)` path.
- **Home** (`src/components/pages/HomePage.astro`, `src/lib/i18n/home.ts`):
  - Search panels added to Free Calculators, Consult Jyotish Scholars and Sacred Vedic Pooja Catalogue.
  - Calculator header search replaced by “All calculators →” to `/calculators/`; specialization `<select>` replaced by “View all astrologers →” to `/consultations/`.
  - Astrologer cards gained a visible “View profile →” action and stretched-link card click; the existing Request Consultation button stays above the overlay and opens the real booking modal.
  - The “Sacred Vedic Pooja Catalogue” heading links to `/poojan/` with hover underline/colour (localized `/hi/poojan/`).
  - Each sample pooja card uses the same stretched-link pattern: its title links to `/poojan/{slug}/` with hover underline/colour, the whole card shows a hover border and pointer cursor, and the Book Pooja button sits above the overlay and still opens the booking modal. Labels `poojaDetails` added to the HOME dictionary (EN + HI).
  - Removed the live-chat/audio-calling sentence from the section note (EN + HI).
- **Consultations directory** (`src/pages/consultations/index.astro`, hubs copy):
  - Rebuilt to the Stitch card/header layout on D11 tokens; count “Showing X of Y scholars”; search + specialization chips; profile CTA stretches the card; existing OfferStrip and live booking POST form preserved.
  - Removed the launch-preview illustrative note and its dictionary field.
- **Poojan catalogue** (`src/pages/poojan/index.astro`):
  - Rebuilt to the Stitch card layout; count “Showing X of Y pujas”; search + category/mode chips; existing details links, durations, categories, modes, includes, muhurat notes, prices, OfferStrip and booking POST form preserved.
- **Calculators hub** (`src/pages/calculators/index.astro`):
  - Search + category chips with design counts; featured (8) + more (15) = 23 unique tools; existing HubIntro, headings, empty state, note links and Hindi labels preserved.
  - Hindi edition falls back to the EN featured calculator blocks when the HI block payload has none, so both editions show all 23.
- **Sticky brand** (`src/components/Header.astro`, `UtilityBar.astro`):
  - Utility-bar brand and new compact header brand share `data-home-brand`; on the current home route they clear any hash and scroll to top, while from other routes they navigate home normally.
  - Compact brand is `hidden` while the utility bar is visible and revealed once the header is stuck; icon-only at ≥1280px so the centred 10-tab mega menu is untouched.
- **Gemstones** (`src/pages/gemstones.astro`): removed `lockDark`; page follows the normal saved/system light-dark default. The live-store `.cta` uses the theme-aware `var(--color-primary)` / `var(--color-on-primary)` pair so it stays legible in both day and night themes.
- **Utility bar marker** (`src/components/UtilityBar.astro`): `data-utility-bar` is the explicit anchor for the sticky-brand stuck check.

## Verification (local, clean worktree at `ad6b5a4` + this change)

- `bun run check` — 0 errors / 0 warnings (7 pre-existing hints).
- `bunx biome check` on all changed/new files — clean.
- `bun test scripts` — **99 pass** (84 existing + 15 in `scripts/section-search.test.ts` covering tokens, short-Latin false positives, Devanagari matras, transliteration aliases, canonical catalogue vs registry, astrologer/pooja classification, status templates and owner-copy/theme guards).
- `PUBLIC_VASTU_ENABLED=true bun run build` — success.
- `bun run check:seo` — passed (0 failures).
- `bun run check:icons` — passed.
- `bun scripts/check-links.ts --build` — passed (802 sitemap URLs).
- `qa/dist-sweep.mjs` — clean (767 files, 714 HTML pages).
- `qa/e2e-section-search.mjs` local — **165/165 checks pass**; **165/165 on https://vyotish.com after final go-live** (`22015c5`):
  - Home EN/HI: 3 section search panels, named search landmarks, featured-calculator label/placeholder, “Sacred Vedic Pooja Catalogue” heading links to `/poojan/` with hover underline/color (localized `/hi/poojan/` on HI), all filter/clear/reset/empty-state/chip/count behaviors, All calculators/View all astrologers links, removed select/live-chat copy, card click opens profile, Request Consultation opens modal, pooja cards expose localized `/poojan/{slug}/` links, whole pooja card hover hits the detail anchor with pointer cursor, title hover underlines, card click opens pooja detail, Book Pooja still opens the booking modal, sticky brand hidden at top, appears on scroll, scrolls home top/clears hash, clears mega nav at 1280/1440/1920, mobile brand clear of menu, HI brand stays on `/hi/`.
  - Consultations EN/HI: preview note absent, localized counts/search/chips/empty/reset, Vedic Kundli chip excludes non-Kundli Vastu specialist, booking form and profile links, HI search.
  - Poojan EN/HI: localized counts/chips/search/empty/reset, details links, booking form.
  - Calculators EN/HI: 23 unique cards (canonical catalogue), exact chip counts, search EN/HI, group hiding, empty/reset, localized links/counts, lede omits `(/api/v1)` in EN + HI.
  - Gemstones EN/HI light default; gemstones CTA theme-token contrast ≥ 4.5 in day theme.
  - Coarse-pointer filter chips are ≥ 44px targets.
  - Responsive 360/768/1280/1440 on all four routes: no overflow, search panels fit.
  - axe WCAG A/AA clean on home/consultations/poojan/calculators EN + HI, dark home + all three hubs.
- `qa/e2e-puja-picker.mjs` local against built static dist — passed EN desktop + HI mobile (existing `.poo article.card .name` / `a.profile` hooks preserved).
- Screenshots captured locally for visual review in `_bmad-output/home-nav/qa-section-search/`.

## Independent BMAD review

Independent review completed after implementation (no Vastu files in scope). Findings applied before release:

- **High — Gemstones live-store CTA contrast after removing `lockDark`**: `.cta` now uses `var(--color-primary)` / `var(--color-on-primary)` (theme-aware light/dark pair); unit guard added (`scripts/section-search.test.ts`) and browser test checks the active theme token contrast (day ≥ 4.5).
- **Medium — `vedic-kundli` near-match-all**: removed generic `jyotish|astrolog` from classification and added `kundali`; Rakesh (Vastu/corporate) is no longer under Vedic Kundli; regression tests added for generic “Vedic Astrologer” and QA tests the chip now yields the two Kundli-focused scholars.
- **Medium — short Latin substring false positives**: matching now uses whole words or ≥3-char prefixes for Latin tokens while retaining Devanagari substring matching; `om`/`lo`/`age`/`marr` regression tests added.
- **Medium — calculator hub depended partly on API featured rows for 23 tools**: added canonical `src/lib/calculator-catalog.ts`; API rows are optional presentation overrides; all 23 tools render even when featured blocks are unavailable; unit test audits the catalogue against the `[tool].astro` registry. Also removed hardcoded “23” from shared search copy.
- **Medium — home search label claimed all 23**: added `homeAriaLabel`/placeholder specific to featured calculators and QA assertions.
- **Medium — chips below 44px touch target**: coarse-pointer media query raises chips to 44px; QA verifies at 360px touch context.
- **Medium — multiple unnamed search landmarks on home**: each search form gets a localized `aria-label` from `formLabels`.
- **Low — utility-bar selector brittleness**: added `data-utility-bar` and query it instead of `aside`.
- **Low — clear button browser border**: clear button appearance/border/background reset added in component CSS.
- **Low — keyword/category edges**: concatenated transliterations added; puja category underscores normalized before classification and `shiv` spelling supported; tests added.
- **Low accepted/deferred**: home follows the Stitch home reference (no visible count there; hidden live status still announces), and no-JS search remains a non-filtering form with usable cards/links (normal utility-bar brand still works) — documented as progressive-enhancement fallback rather than hard failure.

## Release

- Frontend commits `9c9ce1f` (main change), `cbc1dff` (preserve legacy directory `.card`/`.profile` hooks for existing QA), `6fc3bb6` (trim card-name whitespace for the existing puja-picker QA), `6835c91` (link the home “Sacred Vedic Pooja Catalogue” heading to `/poojan/` with hover underline/colour) and `22015c5` (link home sample pooja cards to their pooja detail pages with whole-card hover/click) pushed to `main`.
- Cloudflare Pages production deployments: `d78e9561` from `6fc3bb6` succeeded at 2026-12-21T05:12:44Z; `3828512e` from `6835c91` succeeded at 2026-12-21T05:56:20Z; final `e69c4b66` from `22015c5` built at 2026-12-21T06:13:31Z and deployed at 2026-12-21T06:13:49Z (serving `https://vyotish.com`).
- Production verification after final go-live (`22015c5`):
  - `QA_BASE=https://vyotish.com bun qa/e2e-section-search.mjs` — **165/165 checks pass**, including the three home pooja detail links (`/poojan/navagraha-shanti/`, `/poojan/maha-rudrabhishek/`, `/poojan/griha-pravesh-vastu/`), whole-card hover hit test (`A` + pointer cursor), title hover underline, card click navigates to `/poojan/navagraha-shanti/`, Book Pooja opens the booking modal and HI detail link is `/hi/poojan/navagraha-shanti/`.
  - `BOOKING_PREVIEW_URL=https://vyotish.com bun qa/e2e-puja-picker.mjs` — passed hub and detail booking in EN desktop and HI mobile.
  - `QA_BASE=https://vyotish.com bun qa/e2e-search-profile.mjs` — **161/161 passed**.
  - Live HTML spot check: `/` 200 and the pooja cards render the `section-search-card-link` anchors.
  - GitHub Actions Frontend CI: run `50740946867` for `22015c5` **success**; runs `50738726638` (`6835c91`) and `50733160191` (`6fc3bb6`) also succeeded.
- Local verification before release (`22015c5` in clean worktree): `bun test scripts` 99 pass; `astro check` 0 errors / 0 warnings; Biome clean on changed files; build with `PUBLIC_VASTU_ENABLED=true`, `check:seo`, `check:icons`, 802-URL build link check and dist sweep passed; `qa/e2e-puja-picker.mjs` passed EN desktop + HI mobile against local dev.
- No Vastu files were staged or committed; the other agent’s local Vastu changes remain untouched.
