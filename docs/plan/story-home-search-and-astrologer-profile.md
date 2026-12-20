# Home search + astrologer detail view (owner directive, 20 Dec 2026)

## Request

1. Integrate the Stitch design **"Vyotish Top Nav Search Bar"** in project **"Modern Search Bar Design"** (`projects/5850731163307841152`) as a working site-wide search. Search must navigate to the exact live endpoint.
2. Integrate the Stitch design **"Astrologer Detail View"** (`projects/5850731163307841152`) on the astrologer profile routes (`/consultations/[slug]/` and `/hi/consultations/[slug]/`).
3. Keep the earlier local header/utility-bar/portal-count changes.
4. Do not touch the Vastu section code (another agent owns it).
5. Commit and deploy to production after code review and testing.

## Design source (Sally / Stitch)

- Search screen: project `projects/5850731163307841152`, screen `Vyotish Top Nav Search Bar` (`projects/5850731163307841152/screens/node_13174920527566391375`).
- Profile screen: same project, screen `Astrologer Detail View` (`projects/5850731163307841152/screens/node_16117079037137286308`).
- Mapped to the existing D11 design tokens; no new fonts, icon library or dependencies.
- Honest-design adaptations from the static mockups: no hardcoded panchang timings, no fake availability slots, and no claim implied by "Zero Advance Pay" beyond the existing "No payment online" copy. The profile's time-window control fills the real booking form's preferred-time field; the primary action jumps to the real booking form.

## Modern Web Guidance (frontend/AGENTS.md)

Retrieved via `modern-web-guidance@1.0.3`:

- `navbar` — existing responsive navigation and `aria-current` state.
- `css-layout`, `responsive-design` — toolbar layout, equal gaps, responsive wrap on narrow screens.
- `accessibility`, `html` — semantic search form, combobox/listbox semantics, names, focus order, reduced-motion-safe transitions.
- `viewport-aware-dropdowns` — top-layer-adjacent positioning / viewport-safe overlay panel.
- `ime-safe-enter-submit` — check `event.isComposing || event.keyCode === 229` before handling Enter in the search input.
- All patterns are Baseline widely available or have graceful fallbacks; no new dependency and no polyfill needed.

## Implementation

- Search: `src/components/SiteSearch.astro`, `src/lib/search-index.ts`, `src/lib/i18n/search.ts`, static endpoints `src/pages/search-index-en.json.ts` / `search-index-hi.json.ts`.
  - The index reuses the shared sitemap entry list and enriches portal copies, city aliases, astrologer/pooja fields and localized trending keywords.
  - Search lives in the utility bar (centered between brand/actions at ≥1280px, full-width row below on smaller screens), lazy-loads its index on first interaction, supports category tabs, trending chips, quick jump, keyboard Up/Down/Enter/Escape, click-outside close, clear, IME-safe Enter, a live result count and highlighted matches.
  - Verified exact endpoints for EN/HI representative queries including Janam Kundli, Today's Panchang, 36 Guna Milan, Shani Sade Sati, Abhijit Muhurat, Mangal Dosha, astrologer profile, Navagraha Shanti Pooja, Aries daily horoscope, New Delhi, Vastu direction, Privacy Policy and blog articles.
- Astrologer profile: `src/pages/consultations/[slug].astro` rebuilt to the Stitch structure with D11 tokens/dark mode; bilingual copy added to `src/lib/i18n/consultations.ts`.
  - Hero card (initials, name, title, availability status), attributes (experience/languages/Lahiri Ayanamsha), about + expertise, session types when present, prepare cards, sticky action panel (rate, no-online-payment, preferred-time quick-pick syncing the real `#bk-time` field, Request Consultation anchor, all-astrologers link), anchored booking form section and fine print.
  - Existing SEO title/description, JSON-LD `ProfilePage`/`Person`, breadcrumb metadata, static routes and booking POST behaviour preserved. Hindi profile typography uses the Devanagari face.
- Earlier local header work retained: UtilityBar now owns brand + CTA; main header owns centered 10-tab mega nav with equal 16px gaps; home portal heading counts `NAV_TABS.length`; Vastu dropdown grid/panel alignment untouched.

## Verification (local, with `PUBLIC_VASTU_ENABLED=true`)

- `bun run check` — 0 errors / 0 warnings (existing 7 hints).
- Biome check on all changed/new files — clean.
- `bun test scripts` — 77 pass.
- `bun run build` — success; static `/search-index-en.json` and `/search-index-hi.json` generated.
- `bun run check:seo` — passed (333 existing description warnings, 0 failures).
- `bun run check:icons` — passed.
- `bun scripts/check-links.ts --build` — 802 sitemap URLs checked.
- `qa/e2e-search-profile.mjs` — **135/135 checks pass**: EN/HI search queries and exact navigation, clear/escape/outside click, keyboard navigation, category filter, responsive widths 360–1920 with no overlap/overflow, profile EN/HI at 360–1440, booking form wiring, preferred-time sync, axe WCAG A/AA clean on search light+dark and profile light+dark.
- Booking form submission tested with intercepted POST: payload includes `astrologer_slug: "vidyadhar-shastri"`, topic and the preferred-time selected in the action panel; success result renders.
- Static preview (`qa/dev-static-server.ts`) test: search from built profile page navigates to `/poojan/navagraha-shanti/`; HI static profile renders; search index assets serve.
- Earlier header checks verified 10 tabs, equal 16px gaps, EN/HI 1280–1920, mega panel fit, no horizontal overflow.

## Independent code review and follow-up (20 Dec 2026)

Independent BMAD review completed; no Critical findings. All High/Medium and actionable Low findings were addressed:

- **High — Devanagari tokenisation:** token splitting now includes Unicode marks (`\p{M}`) so `कुंडली`/`राशिफल` stay whole words; scoring/highlight unit tests added (`scripts/search-score.test.ts`).
- **High — head-term ranking:** scoring extracted to `src/lib/search-score.ts`; primary quick-jump portals get a deterministic tie-break, multi-word keyword-phrase aliases are scoped to multi-word queries, daily horoscope pages get a small tie-break, and hub titles overrides keep `kundli` → `/kundli/`, `matching` → `/matching/`, `panchang` → `/panchang/`, `horoscope` → `/horoscope/`, `muhurat` → `/muhurat/`. `Abhijit Muhurat` → `/muhurat/` preserved.
- **Medium — profile sync/validity:** preferred-time quick-pick toggles off, syncs with manual edits and form reset; duplicate `#book` id removed (only BookingForm keeps it, with scroll margin); prepare cards use valid phrasing content; Method copy reworded as a site calculation method and the response-time promise softened.
- **Medium — IME + cache:** IME guard now covers Arrow keys/Escape as well as Enter; search JSON files are excluded from the Worker route and get a 1-hour `_headers` cache rule via `finalize-cloudflare-output.ts`.
- **Low — search UX:** `⌘K` matches the Stitch design on every language (no Windows-only `Ctrl K`); shortcut ignores editable fields; input capped at 80 chars/tokens at 8; normalized entries precomputed once; index guards added for optional API fields; unused `vastu` prop removed from UtilityBar/Base call; navigation comment corrected.
- **User design follow-up:** removed the inner input focus ring (outer pill border/shadow is the focus treatment, as in the attached Stitch HTML) and kept the scope chip/typography aligned to that screen.

Final local verification after follow-up: `bun test scripts` **84 pass** (includes 7 new search-score tests); `qa/e2e-search-profile.mjs` **161/161 pass** (adds short head-term queries, HI matra highlighting, toggle-off/reset/typed-time sync, editable-field shortcut guard, duplicate `#book` count); dark search axe clean; mobile 360×640 popover fits (172–612px within 640px); `astro check` 0 errors; all changed/new files Biome-clean (pre-existing `Admin.astro` CRLF lint issue untouched).

## Release

- Frontend commit `58f1235` pushed to `main` at 00:14 IST; Cloudflare Pages production deployment `0008862f` (`vyotish` project) triggered from that commit; build and deploy stages succeeded at 00:15 IST (deployment URL `https://0008862f.vyotish.pages.dev`, serving `https://vyotish.com`).
- Production verification after go-live:
  - `QA_BASE=https://vyotish.com bun qa/e2e-search-profile.mjs` — **161/161 checks pass** (EN/HI search queries, exact navigation, keyboard/clear/outside click, 360–1920 responsive layouts, profile EN/HI layouts, booking/preferred-time syncs, form-reset sync, editable-field shortcut guard, light+dark axe WCAG A/AA).
  - `/` and `/hi/` return 200 with `Explore All 10 Vyotish Portals` / `व्योतिष के सभी 10 पोर्टल देखें`, the new search input and index reference; precision line absent.
  - `/search-index-en.json` and `/search-index-hi.json` return 200 (100,776 B / 146,606 B) with `Cache-Control: public, max-age=3600`.
  - `/consultations/vidyadhar-shastri/` returns 200 with the new profile design, one `#book` target and search chrome.
  - GitHub Actions Frontend CI run `50664818285` for `58f1235`: **success**.
- No Vastu section files touched; only shared chrome/search/profile files committed. Earlier local header/utility changes were included in the same commit.
