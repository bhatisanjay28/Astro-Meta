# Vyotish Universal Section Search + scrolled brand (21 Dec 2026)

BMAD story: [docs/plan/story-section-search-directory-cards.md](../../docs/plan/story-section-search-directory-cards.md)

## Owner references

- `vyotish_section_search_desktop.html` (home)
- `vyotish_consultations_consultations_desktop.html`
- `vyotish_poojan_poojan_desktop.html`
- `vyotish_all_calculators_calculators_desktop.html`

## What changed

- New reusable `SectionSearch.astro` + `lib/section-search.ts` + `lib/i18n/section-search.ts`: search input, clear, quick-filter chips, localized live count, empty state/reset, 23-tool category map (6/4/6/7), astrologer/pooja classification and Devanagari-safe token matching.
- Home: search in Free Calculators, Consult Jyotish Scholars and Sacred Vedic Pooja Catalogue; “All calculators” and “View all astrologers” links; specialization select removed; astrologer cards clickable to profiles with working Request Consultation modal; “Sacred Vedic Pooja Catalogue” heading and each sample pooja card link to `/poojan/` / `/poojan/{slug}/` (localized on HI) with hover states while Book Pooja keeps opening the booking modal.
- /consultations/: Stitch card layout, count, search + specialization chips, profile CTA/booking form preserved, launch-preview note removed.
- /poojan/: Stitch card layout, count, search + category/mode chips, details links and booking form preserved.
- /calculators/: Stitch layout, search + category chips, 23 unique tools (duplicates removed), Hindi edition featured fallback.
- Header: compact brand appears when utility bar scrolls away, returns home/top (clears hash on home), icon-only at ≥1280px so the 10-tab mega nav stays centred.
- Gemstones: no forced dark lock.
- Home note: “Live chat and audio calling are coming soon.” removed.

## Evidence (local clean worktree at ad6b5a4 + this change)

- 99 unit tests pass (15 new section-search tests).
- 165/165 browser checks in `qa/e2e-section-search.mjs` locally and **on production** after final release (`22015c5`), plus `e2e-puja-picker` (EN + HI) and `e2e-search-profile` 161/161 passing on production. Includes home sample pooja card detail links, whole-card hover/click, title hover underline and Book Pooja modal.
- `astro check` 0 errors; Biome clean on changed/new files.
- Build, SEO, icons, 802-URL build link check and dist sweep pass.
- Independent BMAD review completed; High/Medium findings and actionable Lows applied.
- Released: frontend commits `9c9ce1f`, `cbc1dff`, `6fc3bb6`, `6835c91` (home Pooja catalogue heading link), `22015c5` (home pooja card detail links); Cloudflare Pages deployment `e69c4b66` succeeded; Frontend CI run `50740946867` succeeded.
- Screenshots: `_bmad-output/home-nav/qa-section-search/` (local QA artifacts, not committed).

Vastu files were not changed by this work.
