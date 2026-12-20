# Home chrome shift and dynamic portal count

## Request

- Correct the home "Explore All 9 Vyotish Portals" heading so the count follows the configured navigation tabs.
- Move the "Talk to Astrologer" CTA above the main header, immediately left of the language switcher.
- Move the Vyotish logo/tagline above the main header as well.
- Remove the precision/calculation line from the utility bar to make room.
- Keep all controls working and align the 10-tab mega menu; do not change mega-menu contents or dropdown alignment.
- Leave the Vastu section untouched and do not commit/deploy Vastu work to production.

## Modern Web Guidance

Retrieved with `modern-web-guidance@1.0.3`:

- `navbar` — semantic navigation, current-page state, responsive nav layout.
- `css-layout` — flex-based toolbar layout, `gap`, intrinsic sizing and overflow-safe wrapping.
- `responsive-design` — compact mobile toolbar behavior.

All three are Baseline widely available CSS/HTML patterns; no new browser API or polyfill was added. Followed the existing header/mega-menu interaction and accessibility contract.

## Implementation

- `HomePage.astro` now passes `NAV_TABS.length` into `HOME[lang].exploreH2(count)`.
- `home.ts` builds the EN/HI portal heading from that count, so adding/removing a tab updates it automatically (10 when the Vastu tab flag is enabled, 9 when disabled).
- `UtilityBar.astro` now owns the brand link, the Talk-to-Astrologer CTA, language switcher and theme toggle; the precision/calculation line and its dictionary strings were removed.
- `Header.astro` now contains the centered 10-tab mega nav and mobile hamburger only. The old Vastu-era header-width workarounds were removed because the brand/CTA no longer compete for space; the Vastu dropdown grid (`.mm-cols-vastu`) and panel alignment code were left unchanged.
- Sally spacing pass: the desktop tab list uses an equal **16px gap** (`gap-4`) between every tab instead of 4px, so labels breathe evenly while the row stays centred.
- `Base.astro` passes the current pathname to `UtilityBar` so the brand home link and CTA keep language-aware hrefs.

## Verification

- `bun run check` — 0 errors / 0 warnings (7 pre-existing hints).
- Biome check on the six changed files — clean.
- `PUBLIC_VASTU_ENABLED=true bun run build` — success.
- `bun run check:seo` — passed (0 failures; 333 existing description-length warnings).
- Local browser checks with production flag enabled: 81/81 assertions passed across 1440/1366/1280/1920 desktop, 1024/768/640/480/360 tablet/mobile and `/hi/`; all 9 mega panels fit inside the viewport at 1280/1366/1440, including the unchanged 6-group Vastu dropdown.
- Verified EN heading "Explore All 10 Vyotish Portals", HI heading "व्योतिष के सभी 10 पोर्टल देखें", brand/CTA clicks, language switch, theme toggle, mobile drawer accordions and no horizontal overflow.
- Equal-gap follow-up: measured every consecutive tab gap at **16px** on EN and HI at 1280/1366/1440; the row still fits inside the header with no overflow.

## Scope

No Vastu page, component, data or test files were modified; changes remain local and uncommitted, with no production deployment.
