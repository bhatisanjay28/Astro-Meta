# Story — Calculator, Kundli and Muhurat presentation improvements

## Acceptance criteria

- Remove the visible aggregate count from the calculator heading, retaining the catalog, category filters and screen-reader search feedback.
- Offer optional full-name inputs in the Kundli form and both matching fieldsets. Show names in successful report titles and in the matching summary. Unnamed Kundli reports retain the existing generic title.
- Offer browser printing and Save as PDF for matching results, with the result table, profiles and dosha information included.
- Place a consultation link before Print report in both report headers, and beside the finder submit button throughout the Muhurat workflow. Use the language-specific consultations route.
- Apply all five changes to English and Hindi. Names are display-only and are omitted from calculation requests.

## Frontend design and implementation

Follow [frontend instructions](../../frontend/AGENTS.md) and Modern Web Guidance 1.0.3 guides `forms`, `accessibility` and `css-layout`: use visible labels and name autocomplete tokens, native buttons and anchors in DOM order, wrapped responsive action groups, and retained live-region search feedback. Use native `window.print()` with print-only rules and `:has()` (Baseline Widely available) to hide site chrome and interactive controls. Keep API calculation contracts intact and render user-supplied names using text content or escaped HTML.

## Review

- `bun run check` passed (264 files, zero errors and warnings, seven hints).
- Full Cloudflare build passed; SEO gate passed with zero failures across 713 static HTML pages (320 existing description-length warnings).
- Local Chromium at 390 × 844 verified all 23 calculator cards, hidden aggregate counter, named and unnamed Kundli in both languages, escaped special characters, matching names and scores, consultation link destinations, print buttons, print-only content visibility, generated A4 matching PDFs, and Muhurat link visibility before and after a successful finder request.
- Six real calculation requests verified name fields were omitted from request payloads.
- Local preview runs at `http://127.0.0.1:4326/`. Production promotion is subject to the owner review gate D8.

## Production release (28 December 2026)

- Owner approved deployment. The feature commit `9e04ecf` passed the Cloudflare preview and entered production. Linux CI identified formatting on the new Kundli print CSS. The formatting-only follow-up `fe67f74` passed the complete GitHub CI run `52286456999` and Cloudflare Pages deployment `08d51f21-91fc-418f-95a5-2af042f2f132`.
- Scoped cache purge succeeded for all eight affected localized URLs. The final live Chromium matrix passed at 390 and 1440 pixels in each language, confirming all five requested changes, category search/reset, names with special characters, optional blank names, eight A4 PDFs, consultation navigation, and 16 calculation requests containing no name data. No uncaught page errors or horizontal page overflow were observed.
- Frontend main `fe67f74da0b52f9706572749a96f17405e4d982c`, production rollout and QA complete. No backend or database migration was required. The preceding production deployment `c3d722d4-f60e-4804-a15c-19c8813a4b6d` contains the same application behavior and can serve as rollback if needed.

### Consultation button visual correction

The general Kundli text-link selector overrode the consultation button's underline and text color. A more specific selector restores the button label's intended contrast and removes text decoration. Modern Web Guidance `accessibility` informed the retained native anchor and visible keyboard focus. Local and live reports were checked in both languages at 390px and 1440px. All four live reports had `text-decoration-line: none`, the gold button's intended dark label, the localized consultation destination, visible keyboard focus, and underlined ordinary privacy links. Frontend `103af82`, Pages deployment `65b9fbf9-fdb6-49a1-87ca-6ef4275e6467`, CI `52292850405` succeeded; both Kundli page URLs were purged.
