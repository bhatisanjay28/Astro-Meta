# Story — One SVG icon set for the zodiac signs (BMAD)

**Epic:** follow-up to story 2.6 "Zodiac + planet icon set" (PRD §9, gap G12) · **Priority:** P2 · **Effort:** S
**Status:** ✅ released 2026-12-16 — frontend `cf5d441` pushed to `main` with the owner's
consent; live on vyotish.com (see "Release" below). The owner confirmed the live result on
17 December 2026 ("I have seen sign on live site"), which opened the permanent tests; they
followed the same day in a separate commit, `0d4074f`, released with the home page fix (see
"Tests (17 December 2026)" below). Story
reviewed (APPROVE WITH CHANGES, changes folded in); code review below.

## Description

The twelve zodiac signs are drawn today with Unicode zodiac glyphs (♈ … ♓, U+2648–U+2653).
How they look depends on the visitor's fonts, so they differ between phones, Windows and
macOS, and they do not match the site's Material Symbols icons.

Owner directive (16 December 2026): replace them everywhere on the website with one
consistent SVG set — the **Tabler Icons "zodiac" outline set (MIT licence)** — copied into
the project instead of loading an icon library, drawn by **one reusable `ZodiacIcon`
component** that takes the sign and an optional size, draws the SVG with `currentColor`,
uses one stroke width, and maps the signs from a **single list** (Mesh = Aries,
Vrishabha = Taurus, Mithun = Gemini, Karka = Cancer, Simha = Leo, Kanya = Virgo, Tula =
Libra, Vrishchika = Scorpio, Dhanu = Sagittarius, Makar = Capricorn, Kumbha = Aquarius,
Meen = Pisces). The MIT licence notice stays in the repo.

**The brief arrived cut off** inside item 3 ("Find every place the zodiac symbols app…").
Item 3 is read as "find every place the symbols appear and replace them with the
component". The owner confirmed the same day that items 1–3 were the whole brief.

## Where the glyphs are today (codebase grounding, 16 December 2026)

The twelve glyphs exist in exactly four source lists and are rendered at six places (seven
render lines — the reading page has two):

| # | File | Line | What is rendered | Style today |
|---|------|------|------------------|-------------|
| 1 | `src/components/horoscope/SignPage.astro` | 120 | sign beside the `h1` on every horoscope reading page | `.glyph`: 44 px circle, 22 px, `--gold` |
| 2 | `src/components/horoscope/SignPage.astro` | 183 | "All 12 Signs" picker, 12 per page | `.sym`: 18 px, `--gold` |
| 3 | `src/components/horoscope/HubPage.astro` | 64 | 12 sign cards on the horoscope hub | `.sym`: 20 px, `--gold` |
| 4 | `src/components/home/HomeHoroscope.astro` | 116 | 12 sign cards in the home widget | 32 px circle, `text-title-sm` 14 px, `text-light-primary` / `dark:text-dark-primary` |
| 5 | `src/pages/compatibility/index.astro` | 109 | 12 same-sign cards on the compatibility hub | `.zc-symbol`: 22 px, `--gold` |
| 6 | `src/pages/compatibility/[sign1]/[sign2].astro` | 79 | one or two signs beside the `h1` on all 78 pair pages | `.zc-symbols`: `0.7em` of the `h1`, `--gold` |

The four lists: `src/lib/zodiac-signs.ts` (`ZODIAC_SIGNS`, Western names),
`src/lib/horoscope-routes.ts` (`HOROSCOPE_SIGNS`, "Mesh (Aries)" names), and two private
copies of the same twelve rows in `HubPage.astro` and `HomeHoroscope.astro`. The Hindi
routes (`/hi/horoscope/…`, `/hi/compatibility/…`, `/hi/`) render through the same
components, so the six places cover both languages.

Checks that close the other layers:

- **Database:** a read-only search of all 14 content tables on 16 December 2026 found 0
  rows with a zodiac glyph → no data change. Owning layer = **frontend only** (D12: sign
  identity is frontend presentation config; the backend has no glyph concept).
- **Backend source, migrations, `frontend/public`, `frontend/scripts`:** no glyphs.
- **Planet glyphs (☉ ☽ ☿ …):** none is drawn anywhere on the site, so there is nothing to
  replace on the "planet" half of story 2.6.
- **QA scripts:** none asserts on the glyph text or on `.glyph` / `.sym` / `.zc-symbol*`.
- **Live audit of 8 December 2026** (`qa/audit-2026-12-08`): it swept 776 URLs and stored
  page metadata, not page text, so it does not count glyphs. 304 of its 776 URLs lie under
  `/compatibility/*` (158) and `/horoscope/*` (146), 152 of them in Hindi — the same routes
  this story touches.

## Acceptance criteria

1. **Given** any page that shows a sign (the six places above, both languages), **when** it
   renders, **then** the sign is drawn by `ZodiacIcon` as an inline SVG from the Tabler
   zodiac set, and no Unicode zodiac glyph (U+2648–U+2653) remains in the frontend source
   or in the build output.
2. **Given** the same sign on different pages, **then** the drawing, the 24×24 viewBox and
   the stroke width are identical: one component, one stroke-width constant (2).
3. **Given** `sign` as a slug (`aries`), a Sanskrit name (`Mesh`) or a Western name
   (`Aries`), in any letter case, **then** the component draws that sign. The brief's list
   names only the Sanskrit and Western names, so nothing else is matched.
4. **Given** an unknown or empty sign, **then** the component renders nothing, the page
   still renders, and a development build logs a warning.
5. **Given** a `size`, **then** the icon is that many px square; without one it is 24 px.
   The width and height are attributes, so the page does not shift.
6. **Given** light or dark theme, **then** the icon takes the colour of the text beside it
   (`currentColor`) — the same gold or primary tokens as before, at least 3:1 against its
   background.
7. **Given** a screen reader, **then** the icon is decorative (`aria-hidden="true"`) and
   the sign name stays available as visible text — as it was for the glyphs.
8. No icon library is added as a dependency and no icon file is fetched from a CDN: each
   page carries its icons inline. Budget: under 10 KB more HTML on a 12-icon page before
   compression and under 2 KB after gzip, and no request. (The story first wrote "about
   3 KB" here from an estimate; the measured figures are under "What was built".)
9. The Tabler MIT licence notice is kept in the frontend repo, and the set (name, licence,
   version, source) is listed in `THIRD_PARTY_LICENSES.md`.
10. `bun run lint`, `bun run check`, `bun run build` and `bun run check:seo` pass, and the
    existing horoscope, compatibility, contrast and accessibility e2e suites show **no new
    failure** against a before-change baseline run on the same server.

## Technical notes

- **New `frontend/src/lib/zodiac-icons.ts`** — the single list. One row per sign in wheel
  order: `slug`, `sa` (Sanskrit name in Latin letters), `en` (Western name), `tabler`
  (upstream icon name) and `paths` (the `d` attribute of every `<path>` in the upstream
  SVG, verbatim). The Devanagari names are not repeated in this list: the route lists
  already carry them. A resolver `zodiacIcon(sign)` matches the input against
  slug, Sanskrit and Western names in any letter case, and returns `undefined` for anything
  else. Pure TypeScript, no Astro, so `bun test` can pin it.
- **New `frontend/src/components/ZodiacIcon.astro`** — props `sign` (required) and `size`
  (optional, px, default 24). There is no `class` prop on purpose (see "Colour" below).
  Renders one inline `<svg>` with `viewBox="0 0 24 24"`, `fill="none"`,
  `stroke="currentColor"`, `stroke-width="2"`, round caps and joins — the upstream
  attributes. Always `aria-hidden="true"`: the sign name is visible text beside it at every
  call site. An icon-only control must carry its own accessible name (wrap it in
  `role="img"` + `aria-label`). An unknown sign renders nothing and logs a warning in a
  development build.
- **Colour comes from the wrapping element, never through the component** (story review,
  P2). The icon replaces the glyph text *inside the existing `aria-hidden` span*, which
  keeps its colour rule and its circle. `color` is inherited, so `currentColor` on the icon
  resolves to that colour without relying on a parent's scoped style reaching the child's
  root element.
- **New `frontend/src/lib/LICENSE-tabler-icons.txt`** — the full MIT text as published at
  tag `v3.59.0` ("Copyright (c) 2020-2026 Paweł Kuna"), with the source URL and tag.
- **Source:** `https://github.com/tabler/tabler-icons`, tag `v3.59.0`
  (`c703485ba549bed90bbaae32d87b74f794f97f9f`), `icons/outline/zodiac-*.svg`. At that tag
  each file holds only `<path>` elements — no script, external reference or helper path.
- **Call sites (the seven lines above):** `{…symbol}` becomes
  `<ZodiacIcon sign={…slug} size={…} />` inside the same span. `symbol` is removed from
  the `ZodiacSignMeta` interface (`zodiac-signs.ts:9`), from `ZODIAC_SIGNS` and from
  `HOROSCOPE_SIGNS`; the two private copies of the sign rows in `HubPage.astro` and
  `HomeHoroscope.astro` are replaced by `HOROSCOPE_SIGNS` (same slug, Hindi and English
  values).
- **Sizes** — the old glyph was sized by `font-size` and its drawing filled only part of
  that box, so the old numbers are starting points, adjusted by eye in both themes at
  360 px and 1280 px: hero circle 22, sign picker 18, hub card 20, home card 18 inside the
  32 px circle (the glyph there was 14 px), compatibility hub card 22, pair page 22 each
  with a 6 px gap (the glyph there was 0.7 em of the title, about 18 px on a phone and
  27 px on a desktop — a fixed size changes both a little).
- **CSS:** the call-site rules keep their colour and drop `font-size`; `.zc-symbols`
  becomes an inline flex row for its one or two icons; the home circle loses
  `font-display font-bold text-title-sm`. The component carries one scoped rule,
  `flex: none` and `pointer-events: none` (Modern Web Guidance `icons`).
- **Docs:** new D19 in `docs/DECISIONS.md`; story 2.6 and gap G12 in `docs/plan/epics.md`
  updated; Tabler row in `THIRD_PARTY_LICENSES.md`; `CHANGELOG.md` entry; frontend
  submodule pointer in Astro-Meta once the frontend commit exists.

## Modern Web Guidance (D15)

Searched first; selected guide: **`icons`** ("Using and managing icons").

| Guide point | Requirement for this change | Where |
|-------------|----------------------------|-------|
| A third-party set without custom properties: "if you do not control the source, inline the SVG" | Inline SVG from the component; no `<img>` + CSS filter; no external sprite | `ZodiacIcon.astro` |
| Embedding "suits a small set of icons that appear on every page"; `<use>` for repeats | Each icon appears once per page (twice only for the current sign), so there is no repeat worth a sprite | all call sites |
| All icons at least 3:1 against their background in light and dark | Keep the existing gold / primary tokens; measured in both themes | contrast check |
| "Mark decorative SVGs with `aria-hidden="true"` and give the containing control its own accessible name" | `aria-hidden="true"` on every icon; sign name stays as text | `ZodiacIcon.astro` |
| `flex: none`: "icon size is a design decision, not something layout pressure should negotiate"; `pointer-events: none` | Scoped rule on the icon | `ZodiacIcon.astro` |

No browser-support fallback is needed: inline SVG with presentation attributes works in
every browser the site supports, and in forced-colors mode the stroke follows the forced
text colour.

## Test plan

Per the operating rule (implement → owner confirms → then write tests), the permanent
tests are added in a separate commit once the owner has looked at the live result — the
owner's choice on 16 December 2026, when asked how to handle the tests for this release.

- **Unit — `frontend/scripts/zodiac-icons.test.ts`:** all twelve signs resolve by slug,
  Sanskrit name and Western name; letter case and surrounding spaces do not matter; unknown,
  empty, `null`, `undefined` and non-string input return `undefined`; twelve entries with
  twelve distinct slugs; the Sanskrit = Western mapping is pinned to the owner's list
  (Mesh = Aries … Meen = Pisces).
- **Build-output gate — a zodiac-glyph pattern in `qa/dist-sweep.mjs`:** the sweep fails
  if any U+2648–U+2653 character reaches a public HTML file. **The sweep reads `dist`, so
  it covers the prerendered routes only** (horoscope hubs, compatibility hub, 78 pair pages
  and their Hindi twins). The home page and the reading pages are worker-rendered
  (`prerender = false`) and never reach `dist` (story review, P1).
- **Build-output test — icon markup and sign-to-icon mapping (code review):** on every
  prerendered page that draws signs, each `zodiac-icon` SVG carries `aria-hidden="true"`,
  `stroke="currentColor"` and `stroke-width="2"`; and a sign's own pages (its hub card,
  its pair pages) contain that sign's path data, so a swapped row in the list fails a
  test instead of only a count. Includes the same-sign pair page
  (`/compatibility/aries/aries/`), which must draw exactly one icon.
- **Generator kept in the repo (code review):** the script that checks the downloaded
  upstream files and writes `zodiac-icons.ts` (`prepare-tabler.ts`) moves to
  `frontend/scripts/prepare-zodiac-icons.ts` with the test batch, so the list can be
  regenerated from a fresh download of the tag. Until then it exists only in the
  gitignored evidence folder.
- **Source gate — runs now, and again before every commit:** no U+2648–U+2653 in any
  tracked text file of the frontend repo. Text files only: `public/images/og/default-hi.png`
  and `public/fonts/material-symbols-*.woff2` contain the same byte pairs by coincidence
  (story review, P3).
- **Worker-rendered pages:** the home page and a reading page are rendered locally and
  their HTML is checked for `zodiac-icon` SVGs and for glyphs; repeated on the live site
  after the push, because no dist gate sees them.
- **Pre-copy check of the upstream files** (story review, P3): all twelve `zodiac-*.svg`
  files at tag `v3.59.0` are read by a script that accepts a file only if, outside the
  `<svg>` wrapper and the leading comment, it holds nothing but `<path d="…">` elements,
  and if the wrapper carries exactly the attributes listed under "Source". The list file is
  generated from the downloaded files, so no path is typed by hand.
- **Before the owner sees it (done in this session, not committed):** lint, type check,
  build, SEO gate, the source and build scans, `qa/dist-sweep.mjs`, the existing horoscope,
  compatibility, contrast and accessibility e2e suites against a before-change baseline
  on the same server, and screenshots of the six places in light and dark at desktop and
  mobile widths.
- **Harness repair found by the baseline:** `qa/e2e-contrast.mjs` and `qa/e2e-aria.mjs`
  injected axe with `addScriptTag`, which the site's Content Security Policy blocks, so
  both suites failed on the unchanged code. They now inject it with `page.evaluate`, as
  `qa/e2e-s22-horoscope.mjs` and `qa/e2e-zc-compatibility.mjs` already do. The code review
  found the same line in `qa/e2e-horoscope.mjs`, which acceptance criterion 10 names: its
  accessibility step had never run on a server that sends the policy. It is repaired the
  same way. Five other scripts carried the same line —
  `qa/e2e-s13-calculators.mjs`, `qa/e2e-s14-calculators.mjs`, `qa/e2e-s16-datetime.mjs`,
  `qa/e2e-place-picker.mjs` and `qa/crawl.mjs`. They have nothing to do with this story
  and were repaired the next day in their own story,
  `story-home-main-landmark-qa-axe.md`, together with the second `<main>` on the home page
  that the dev-server run of the icon check brought to light.

## Risks

- **Icon looks too small or too large next to the text.** Low. Sizes are set per call
  site; checked by eye in both themes before hand-over.
- **Astro scoped style of a parent not reaching the icon.** Avoided by design: the colour
  stays on the wrapping span and is inherited, and the component takes no `class`.
- **A wrong sign name silently draws nothing.** Low. Every call site passes a slug from a
  typed list; the unit test pins the mapping; development builds warn.
- **Bigger HTML.** Small, measured: 424 bytes per icon before compression and about 43
  bytes per icon after gzip; no request, and it is cached with the page (see "What was
  built").
- **Going live:** pushing the frontend to `main` builds vyotish.com (D8). Nothing is pushed
  without the owner's say-so.

## What was built (16 December 2026)

As the technical notes describe, with these details:

- **Sizes, final:** home card 18; horoscope hub card 20; reading page 22 in the heading
  badge and 18 in the sign picker; compatibility hub card 22; pair page 22 each, 6 px
  apart. Checked by eye in both themes at 360 px and 1280 px
  (`qa/evidence/zodiac-icons/shots/before-after-360.png`, `before-after-1280.png`).
- **Measured size.** The story estimated about 250 bytes per icon and 3 KB per 12-icon
  page; both were low. In the build output an icon is 424 bytes on average, so a 12-icon
  page (horoscope hub, compatibility hub) carries 5,084 bytes of icon markup where the
  twelve glyphs were 36: **5.0 KB more before compression, 0.5 KB more after gzip**
  (+518 and +528 bytes measured on the two hubs). A pair page gains 943 bytes, 180 after
  gzip. The difference from the estimate is Astro's scoping attribute, which it puts on
  the `<svg>` and on every `<path>` because the component has a scoped style. Breakdown on
  the horoscope hub: twelve opening `<svg>` tags 2,508 bytes; thirty-eight `<path>`
  elements 2,504 bytes, of which 908 are the path data and 1,596 the markup around it;
  closing tags 72 bytes. The pages the dev server renders are not minified; their
  production markup is this build output (`qa/evidence/zodiac-icons/measure-html.log`).
- **Colour** stays on the wrapping `aria-hidden` span at all seven lines (story review
  P2); the component has no `class` prop. `flex: none` and `pointer-events: none` are its
  one scoped rule.
- **`symbol` is removed** from `ZodiacSignMeta` (`zodiac-signs.ts`) and from the twelve
  `HOROSCOPE_SIGNS` rows. `HubPage.astro` and `HomeHoroscope.astro` no longer keep a
  private copy of the sign rows: both map `HOROSCOPE_SIGNS`.
- **Imports were reordered by hand** in four files, because Biome's import-order rule is
  at error level and its auto-fix would move an import above a file's doc comment.
- **Names, unknown signs and the default size were checked on a real render**, not only
  by reading the code. A throwaway page on the dev server (deleted in the same step,
  never committed) rendered `aries`, `Mesh` and `"  aRIES "` as the same three paths,
  `Pisces` and `Meen` as the same three paths, `Vrishchika` as Scorpio, a size of 30 as
  `width="30" height="30"` and no size as 24; and it drew nothing, logged the warning and
  still answered HTTP 200 for `ophiuchus`, `""`, `"  "`, `null`, `undefined` and `12`
  (`qa/evidence/zodiac-icons/ac-check.html`).
- **Not done on purpose:** no planet icons (there are no planet glyphs on the site) and no
  other pictograph (stars, check marks, lock, gem and the like are outside this brief and
  listed for the owner in the hand-over).

## Verification (16 December 2026)

Every run below is on the changed source. No frontend file changed after the build that
was verified. Logs and screenshots are in `qa/evidence/zodiac-icons/` (gitignored).

| Check | Result |
|-------|--------|
| `bun run lint` | 0 errors; 20 warnings and 4 infos, all in `src/scripts/kundli-report.ts` (23) and `src/scripts/kundli-chart.ts` (1), files this change does not touch (every diagnostic listed in `after-lint-full.log`) |
| `bun run check` | 0 errors, 0 warnings, 7 hints |
| `bun test scripts` | 66 pass, 0 fail |
| `bun run build` | exit 0 |
| `bun run check:seo` | gate passed, 0 failures; the 320 warnings are `description-short` on pages this change does not touch |
| Zodiac glyphs, frontend source | 252 tracked text files: 0 glyphs |
| Zodiac glyphs, build output | 1,162 text files: 0 glyphs (`after-dist-scan.log`). A scan of the build before the change counted 163 files with 372 glyphs — a session observation, that output was not kept |
| `qa/dist-sweep.mjs` | exits 1 with 36 findings, all `[Supabase]` in public blog image URLs. The live site has the same count on the same pages (2, 1, 4, 4), so the sweep is already red on `main` and this change adds nothing |
| Icon check, build output (static server; prerendered routes only) | 224 ok, 0 fail. Seven places × light/dark × 1280/360: count and order of icons, exact Tabler paths, attributes, wrapper `aria-hidden` with no text, `flex: none`, `pointer-events: none`, stroke contrast, no glyph, no horizontal overflow, axe |
| Icon check, dev server (adds the home page and a reading page, both languages) | 348 ok, 4 fail. The four are axe's "one main landmark" on `/` and `/hi/`: a second `<main>` at `src/components/pages/HomePage.astro:190` inside `Base.astro`'s `<main>`. Present before the change, nothing to do with the icons |
| Stroke contrast | light 7.43:1 and 8.15:1; dark 6.07:1, 8.92:1 and 10.86:1 — all at least 3:1 |
| `qa/e2e-zc-compatibility.mjs` | static and dev: all pass, same as the baseline |
| `qa/e2e-contrast.mjs`, `qa/e2e-aria.mjs` | after the harness repair: all pass on the static server (aria 10/10). On the dev server aria has 3 combobox failures; the baseline has the same three |
| `qa/e2e-horoscope.mjs` | after its harness repair: **live site (old build): ALL PASS, 72 pages, 0 axe violations** on three reading pages in both themes. New build on the dev server: 0 axe violations on the same six page-and-theme checks; the only failures (12 in that run) come from the suite counting `h1` right after `load`, before the dev toolbar adds four headings in its shadow DOM — `dev-h1-race.mjs` shows one page `h1` on every page, so on the dev server that count is noise. The live probe after the push is the real comparison |
| `qa/e2e-s22-horoscope.mjs` | 21 ok, 9 failures on dev and on the live site alike: stale assertions that expect hrefs without the trailing slash the site emits since Epic 15 |
| `qa/e2e-closeout-glyphs.mjs` | stale on every server: it expects `.explore`, the component's root class is `.tiles` — same as the baseline |

### Acceptance criteria, one by one

| # | How it is met |
|---|---------------|
| 1 | Icon check: 224 ok on the seven prerendered places, 348 ok on the dev server for all eleven (home and reading pages added, both languages); 0 glyphs in 252 source files and 1,162 build files |
| 2 | One component; every icon check compares the paths and attributes with the list — `viewBox="0 0 24 24"`, `stroke-width="2"` — on every place |
| 3 | Throwaway-page render: `aries`, `Mesh`, `"  aRIES "` give the same paths; `Pisces` = `Meen`; `Vrishchika` = Scorpio |
| 4 | Same render: nothing drawn, page HTTP 200, warning in the dev log for `ophiuchus`, `""`, `"  "`, `null`, `undefined`, `12` |
| 5 | Same render: size 30 gives `width="30" height="30"`, no size gives 24; the icon check measures that the rendered box equals the attribute |
| 6 | `stroke="currentColor"` on every icon; stroke contrast light 7.43:1 / 8.15:1, dark 6.07:1 / 8.92:1 / 10.86:1 |
| 7 | `aria-hidden="true"` on the SVG and on the wrapping span, no text in the span; the sign name is the text beside it (unchanged markup) |
| 8 | `package.json` untouched; 336 icon elements on the 160 built pages that draw signs, none with an `href`, `<use>`, `<image>` or `url(` (`external-ref-check.log`); 5.0 KB more per 12-icon page, 0.5 KB after gzip, no request |
| 9 | `src/lib/LICENSE-tabler-icons.txt` in the frontend repo and not gitignored (code review: `git check-ignore` exits 1); row in `THIRD_PARTY_LICENSES.md` |
| 10 | First five rows of the table above; suites: no failure that the baseline does not have |

Side effect worth knowing: `qa/e2e-s22-horoscope.mjs` writes twenty screenshots into the
tracked folder `_bmad-output/s22-horoscope-4fixes/shots/` and `qa/e2e-horoscope.mjs`
writes four into the tracked folder `_bmad-output/horoscope/qa/shots/`, so every run
dirties the meta working tree (both restored after these runs).

## Release (16 December 2026)

- **Owner's choices on the day:** commit and push the change (which builds vyotish.com,
  D8); items 1–3 were the whole brief; look at the live result before any test is written.
- **Frontend:** `cf5d441` on `main`, committed 23:25 IST. Frontend CI run for that commit:
  success (https://github.com/bhatisanjay28/Astro-Frontend/actions/runs/49865256523).
  Cloudflare Pages production deployment `0c27120b` for `main @ cf5d441`: successful; the
  origin served the new build from 23:28 IST.
- **Astro-Meta:** this story, D19, the 2.6b note in `epics.md`, the changelog entry, the
  Tabler row in `THIRD_PARTY_LICENSES.md`, the three repaired QA harnesses and the
  frontend pointer — in the commit that follows this section.

### Live checks (23:32–23:41 IST)

Logs are in `qa/evidence/zodiac-icons/release-*.log` (gitignored).

| Check | Result |
|-------|--------|
| Release sweep — every page that draws a sign, both languages | **306 of 306 pass**: 2 home pages, 2 horoscope hubs, 144 reading pages, 2 compatibility hubs, 156 pair pages. 2,232 icons; every icon carries the five attributes (`aria-hidden`, `currentColor`, stroke width 2, 24×24 viewBox, `fill="none"`); 0 glyphs |
| Live probe — 14 pages: every place, the same-sign pair page, both languages | ALL PASS: 12 icons on a list, 13 on a reading page (12 distinct drawings), 1 on a same-sign pair page |
| `qa/e2e-horoscope.mjs`, run with `HZ_BASE=https://vyotish.com` (the suite does not print its base URL) | **ALL PASS, 72 pages, 0 axe violations** (three reading pages, both themes) |
| `qa/e2e-s22-horoscope.mjs` | 21 ok, 9 failures — the nine stale bare-href assertions, the same as on the old build; its axe steps pass |
| `qa/e2e-zc-compatibility.mjs` | ALL ZC E2E CHECKS PASS |
| Icon check (`verify-icons.mjs`, `ONLY=prerendered`) | 224 ok, 0 fail on the live site: count and order, exact Tabler paths, attributes, stroke contrast, no glyph, no horizontal overflow, axe — seven prerendered places, light and dark, 1280 and 360 |
| Size on the live pages (`measure-html.mjs`) | Horoscope hub and compatibility hub: 5,084 bytes of icon markup for 12 icons, **+518 and +528 bytes after gzip**; pair page +180; home (worker-rendered) +559; reading page 13 icons, 5,632 bytes, +642 after gzip — inside the 10 KB / 2 KB budget of criterion 8 |
| Other symbol characters on the pages checked | Arrows (→, and ⇄ on the compatibility pages) and the copyright sign only — no emoji numeral or other zodiac-kind character is left on them |

For the record, an edge-cache effect: prerendered pages are cached for five minutes, so a
copy fetched just before a deploy keeps answering the old build on the plain URL until it
expires. `release-wait-deploy.log` shows it on `/compatibility/`: from 23:27 IST the plain
URL answered `cf-cache-status: HIT` with a growing `age` while the home page already had
its icons, until 23:32:18 (`EXPIRED`). The first sweep (23:32–23:35) met the same thing on
`/horoscope/` and failed that one page; that run's output was not kept, so the passing
second run, a minute later, is the sweep on record (`release-live-sweep.log`, 306 pages).

## Tests (17 December 2026)

The owner confirmed the live result the next day ("I have seen sign on live site"), which
opened the tests planned above. None of them is in `src/`: a visitor receives exactly the same
pages, and the committed icon list and licence file are byte for byte what `cf5d441` holds.

**What was added**

| Piece | Where | What it does |
|-------|-------|--------------|
| Unit test | `frontend/scripts/zodiac-icons.test.ts`, run with `bun test scripts` in `frontend/` | Seven tests on the sign list and its resolver: every sign resolves by slug, Sanskrit and Western name; letter case and surrounding spaces do not matter; unknown, empty, `null`, `undefined` and non-string input give `undefined`; the list is the owner's list in wheel order; each entry names its upstream icon and carries clean path data; twelve distinct drawings; a SHA-256 digest per sign pins the path data to what was checked against Tabler Icons v3.59.0 (the one-liner that recomputes a digest is in the file) |
| Build gate | `frontend/scripts/check-zodiac-icons.ts`, run with `bun run check:icons` after `bun run build` | Two halves. *Source:* no U+2648–U+2653 character in any tracked text file of the frontend repo (`git ls-files`; a file is text by its bytes — no NUL byte in its first 8 KB and valid UTF-8 — so a font or an image is skipped, see the test plan). *Build:* on every public HTML page in `dist` (`admin/` and `access/` left out), each SVG with the `zodiac-icon` class is as the component draws it — `aria-hidden="true"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, round caps and joins, the `viewBox="0 0 24 24"`, equal numeric width and height at the size its page family draws (22 px on the pair pages and the compatibility hubs, 20 px on the horoscope hubs), whatever order the attributes come in — self-contained (no `href` or `url(` anywhere in it, and nothing inside it but its path elements) and it draws exactly one sign's path data; the four hubs (`/horoscope/`, `/hi/horoscope/`, `/compatibility/`, `/hi/compatibility/`) exist and draw all twelve signs once; a pair page draws its two signs in URL order, a same-sign pair page exactly one icon, and a pair page that draws nothing fails. Exit 1 on any failure. It stands beside `bun run check:seo` ([runbook](../seo-runbook.md), section 1) and, like it, is not part of `bun run build` |
| Sweep pattern | `qa/dist-sweep.mjs` | A U+2648–U+2653 character in any public HTML file **or script** of the build is a finding. The pattern joins the S19 and S24 lists |
| Generator | `frontend/scripts/prepare-zodiac-icons.ts` (moved from the evidence folder) | `bun scripts/prepare-zodiac-icons.ts <folder> <tag> <commit of that tag>` — the same checks of the downloaded upstream files (paths only, wrapper attributes, MIT licence text); writes the list and the licence file, with the tag and commit stamped into the licence notice; formats the list through the repo's formatter before the first byte is written (Biome, by standard input — refuses when the formatter is not installed), so a regenerated file differs from the committed one only where the icon data differ; a missing or malformed tag or commit is a usage error (exit 2, nothing read or written); a tag other than v3.59.0 prints a reminder that the unit test pins v3.59.0 |

**Each piece fails on broken input** (scratch harnesses and logs in `qa/evidence/zodiac-icons/`,
gitignored):

- *Unit test* (`unit-mutation.log`): 8 of 8 broken lists caught — two signs' paths swapped, one
  digit of a path altered, a path dropped, a Sanskrit or a Western name changed, two entries
  swapped, an entry dropped, an upstream icon name changed. The list file is restored after each
  case and the test passes again.
- *Build gate* (`gate-mutation-17-12.log`; the first run of the nine original cases is in
  `gate-mutation.log`): **28 of 28 broken cases caught, 2 controls stay green** — wrong order on a
  pair page (English and Hindi); the first sign twice; one of two signs; a pair page that draws
  nothing; two icons, and no icon, on the same-sign pair page; an icon that loses its class; the
  English hub, the Hindi horoscope hub and the Hindi compatibility hub drawing the wrong set; a
  hub with no icons ("not in dist/ or draws no sign"); `aria-hidden` false or removed; a fill, and
  no fill; another viewBox; a fixed stroke colour; another stroke width; square caps; mitred
  joins; not square; no width; altered path data (two failures); `<use>`, `<image>` and a
  `url()` inside an icon; a glyph in a tracked source file. The controls — another SVG on the
  page that carries an `href`, and an icon whose attributes come in another order — are not
  flagged. The gate passes again on the untouched build. The second pass of the same day, after
  the second review, is in `gate-mutation-17-12-d.log`: **44 of 44 broken cases caught, 5 controls
  stay green** — these cases and the size, child-element, attribute-name and unlisted-extension
  cases of that review ([story-home-main-landmark-qa-axe.md](story-home-main-landmark-qa-axe.md),
  "Second review"). The third pass, after the third review, is in `gate-mutation-17-12-e.log`:
  **45 of 45, 5 controls** — the same cases and a bad value behind an attribute name that begins
  with a digit ("Third review" in the same story).
- *Sweep* (`sweep-proof.log`): a glyph in a scratch `page/index.html` and in `_astro/chunk.js`
  is reported; a clean page and `/admin` are not.
- *Generator* (`generator-proof-17-12.log`; first run `generator-proof.log`; re-run after the
  third review, `generator-proof-17-12-e.log`, same result): **10 of 10** — clean
  upstream files reproduce both committed files byte for byte (`zodiac-icons.ts` sha256
  `32a57c06…`, licence file `8c60a0f2…`); three dirty copies (a non-path element in an icon, a
  missing icon file, a licence that is not the MIT text) are refused with nothing written; four
  malformed command lines are refused with the usage line (exit 2); a missing formatter stops the
  generator before anything is written (exit 1); another tag and commit give the same path data
  and exactly one changed line in each file — the list's version line and the licence's
  `Version:` line — with the reminder that the unit test pins v3.59.0.

**Found while moving the generator.** Its raw output was not the committed file: the committed
list had been shaped by the repo's formatter (Biome wraps a long `paths` array one path per
line). The formatter step is now part of the generator, and the proof compares against the
committed blobs. The code review then asked for two changes to it (below): the version comes
from the command line, and the list is formatted before it is written rather than after.

**Verification (17 December 2026)**

| Check | Result |
|-------|--------|
| `bun test scripts` | 73 pass, 0 fail — 66 before, plus the seven new tests (168 assertions; the file run alone: `unit-single-file-17-12.log`) |
| `bun run check:icons` on the build of that day | passed: 249 tracked text files, 0 glyphs (the three new scripts were not tracked yet); 686 public HTML pages, 160 with icons, 336 icons, 4 of 4 hubs |
| `bun run check:icons` on the build of the release, after the second review | passed: 255 tracked text files, 0 glyphs — six more than the line above, the files the byte rule reads that the extension list did not; same 686 / 160 / 336 / 4 of 4 |
| `bun run check:icons` as the last step before the push, on the staged tree | passed: **258 tracked text files, 0 glyphs** — the three new scripts count now that they are tracked; same 686 / 160 / 336 / 4 of 4 |
| `qa/dist-sweep.mjs` on the same build | 733 files swept, 0 glyph findings; still the 36 `[Supabase]` findings of 16 December |
| `bun run lint`, `bun run check`, `bun run build`, `bun run check:seo`, `bun scripts/check-links.ts --build` | lint 20 warnings + 4 infos and check 0 errors (both as on 16 December); build exit 0; SEO gate passed with the same 320 warnings; 776 sitemap URLs checked, exit 0 |
| Icon check with axe on the dev server (`verify-icons.mjs`) | 352 ok, 0 fail. The four failures of 16 December were the home page's second `<main>`, fixed in [story-home-main-landmark-qa-axe.md](story-home-main-landmark-qa-axe.md) |

**Released (17 December 2026).** Frontend `0d4074f` on `main`, pushed at 08:10 IST with `0d01d35`
(the home page fix, [story-home-main-landmark-qa-axe.md](story-home-main-landmark-qa-axe.md));
Cloudflare Pages production deployment `75868a4f`, successful; the frontend CI run for the commit
succeeded. On the live site afterwards: the release sweep passes on **306 of 306 pages**
(2,232 icons, 0 glyphs) and `verify-icons.mjs` on **352 checks, 0 fail** — eleven places, both
themes, axe included. The evidence is listed in that story's "Release".

**Limits, stated.** The build gate and the sweep read `dist`, so they do not see the
worker-rendered pages (home, horoscope reading pages, admin). The source half of the gate
covers their templates; their rendered HTML is checked by `verify-icons.mjs` and the release
probes. The gate pins the sizes the render sites give today (20 and 22 px); when the design
changes one, the value in the gate changes with it. The gate reads an attribute only when a space,
tab or line break comes before its name; one written without is not read, and since every compared
attribute must be present with its exact value, it fails as a missing one. Neither `bun run check`
nor `bun run lint` covers `scripts/`, where the gate, the generator and the unit test live — Biome
is run on those three by hand (`bun x biome check scripts/…`), and the three scripts were checked
once with `bun x tsc --strict` (`strict-tsc-17-12.log`): 18 complaints remain, each about a name
or module whose type package is not installed for `scripts/` (`Bun`, `process`, `Buffer`,
`ImportMeta`, `node:fs`, `node:path`, `node:url`, `bun:test`) — none about the logic of the files.
Neither the unit tests nor the gate run in CI.

## Definition of done

- [x] All ten acceptance criteria met and recorded here (table above).
- [x] Modern Web Guidance check recorded above; the icon check measured each point
      (`aria-hidden`, `flex: none`, `pointer-events: none`, 3:1 contrast in both themes).
- [x] Code review before the commit, recorded in the Review section.
- [x] Owner confirms it works ("I have seen sign on live site", 17 December 2026); unit test and
      sweep pattern added and released (`0d4074f`).
- [x] Frontend committed with consent (`cf5d441`), Astro-Meta docs and pointer updated.

## Review

### Story review — 16 December 2026 (independent review agent)

**Verdict: APPROVE WITH CHANGES.** Every render-site row, style value, the four lists, the
Hindi twins, the licence text and the project rules were re-checked and confirmed. Findings
and what was done:

| # | Finding | Change to the story |
|---|---------|---------------------|
| P1 | The dist sweep cannot see the home page or the reading pages (worker-rendered, `prerender = false`), so the planned gate gave false coverage confidence | Test plan now states the sweep covers prerendered routes only; a text-file source gate and a rendered-HTML check cover the rest |
| P2 | "Seven places" contradicted the six-row table and AC 1 | Counted as six places, seven render lines |
| P2 | Colour should come from the wrapping element as the rule, not the fallback | Icon sits inside the existing colour-carrying span; component has no `class` prop |
| P3 | A source-wide glyph grep would false-positive on two binaries | Source gate is limited to text files |
| P3 | Pair-page size loses its em scaling with the title | Noted as a deliberate change, checked by eye at both widths |
| P3 | "The numbers are the old font sizes" was wrong for the home card | Sizes described as starting points adjusted by eye |
| P3 | The `ZodiacSignMeta` edit was not named | Named with its line |
| P3 | Five-format name matching served no caller | Resolver trimmed to slug, Sanskrit and Western names — what the brief's list names |
| P3 | "Paths only" was checked on one upstream file | Script check over all twelve files before copying; list generated from the files |

### Code review — 16 December 2026 (independent review agent, before any commit)

**Verdict: APPROVE WITH CHANGES.** The reviewer compared the path data with the
downloaded upstream files, re-read the licence, ran the resolver, read all seven render
lines and compared the before/after logs. Findings and what was done:

| # | Finding | What was done |
|---|---------|---------------|
| 1 MINOR | The CSP harness repair left the same `addScriptTag` line in `qa/e2e-horoscope.mjs` — which criterion 10 names, so its accessibility step had never run on a server that sends the policy — and in five unrelated scripts | `qa/e2e-horoscope.mjs` repaired the same way and re-run: live site (old build) ALL PASS, 72 pages, 0 axe violations; new build on the dev server: 0 axe violations. The five unrelated scripts are listed for a separate QA clean-up (Test plan) — repaired on 17 December 2026 in `story-home-main-landmark-qa-axe.md` |
| 2 MINOR | The HTML cost differed between story ("about 3 KB") and changelog ("about 5 KB"); the reviewer's own arithmetic gave about 3.7 KB | The story figure was an estimate and is replaced by the measured one. The measured 5,084 bytes stand: the reviewer's sum leaves out the 1,596 bytes of markup around the thirty-eight `d` attributes (breakdown under "What was built"). The gzip figure was measured, not estimated |
| 3 NIT | A remark that the dev server sends no CSP | That sentence is in none of the documents (searched). The dev server does send the policy, and nothing relies on it not doing so |
| 4 NIT | The generator and pre-copy check exist only in the gitignored evidence folder, so the list cannot be regenerated from the repo | By design under "tests after the owner's confirmation": the Test plan now says the script moves to `frontend/scripts/prepare-zodiac-icons.ts` with the test batch (done 17 December 2026) |
| advice | Tests to promise: icon attributes asserted in rendered HTML; each sign's own page carries its path data; the same-sign pair page draws one icon | Added to the Test plan |
| advice | Unknown sign: acceptable as written (renders nothing, warns in development; a slug-union prop type would fight the three-format matching) | No change |

The reviewer's own checks that passed: path data identical to upstream for all twelve
signs; the nine wrapper attributes reproduced; the mapping in wheel order with the
owner's names; licence text verbatim and not gitignored; component attributes and the
scoped rule present in the build; 24 lookup keys without a collision; all seven render
lines pass slugs from the constant lists; no glyph in 293 tracked frontend text files or
1,162 build files; no dependency added; D12 respected.

### Release record review — 16 December 2026 (independent review agent, before the Astro-Meta commit)

**Verdict: APPROVE WITH CHANGES.** The reviewer re-derived the hash, times, deployment id,
page and icon counts and every suite result from the logs, and confirmed the submodule
pointer, the licence text and the three harness repairs. Findings and what was done:

| # | Finding | What was done |
|---|---------|---------------|
| 1 | "300 of 776 pages carry the glyphs" cited the 8 December audit, whose files hold page metadata only — no glyph count; 304 of its 776 URLs lie under the two route families | Sentence corrected to the 304 URLs (158 compatibility, 146 horoscope) and now says the audit did not count glyphs |
| 2 | The lint row put all 20 warnings in one file; one is in `kundli-chart.ts` | Lint re-run with every diagnostic listed (`after-lint-full.log`): 23 in `kundli-report.ts`, 1 in `kundli-chart.ts`, the 4 infos among them |
| 3 | The first sweep's stale copy of `/horoscope/` (298 seconds old) is in no kept log | The cache effect is now cited from `release-wait-deploy.log` (`/compatibility/`); the first sweep is described as a run whose output was not kept |
| 4 | "Before the change: 163 files, 372 glyphs" has no kept log | Marked as a session observation, not as logged evidence |
| 5 | The changelog's "served the new build from 23:28 IST" is true for the home page only; prerendered pages caught up at 23:32 | Changelog wording now says so |

The reviewer also noted that the horoscope suite does not print its base URL (noted in the
live-checks table) and that the D14 row in `docs/DECISIONS.md` has an unescaped `|` inside
inline code, which breaks that table row for strict parsers — untouched here, to be fixed
separately. The one item the reviewer could not check offline was checked afterwards: on
GitHub, tag `v3.59.0` of `tabler/tabler-icons` resolves to commit `c703485…`, as the
licence file says.

### Code review of the tests — 17 December 2026 (independent review agent, before any commit)

**Verdict: APPROVE WITH CHANGES** — the review covered the gate and the generator together with
the home page fix and the five script repairs of
[story-home-main-landmark-qa-axe.md](story-home-main-landmark-qa-axe.md), where the findings are
written out in full. What concerned the tests, and what was done:

| # | Finding | What was done |
|---|---------|---------------|
| 1 | The gate compared three of the seven attributes the component writes; a pair page that drew nothing passed; an icon that had lost its class was not counted | All seven attributes compared from a map, in any order; a pair page that draws nothing fails; the pair-page comparison sees an icon that lost its class |
| 2 | An icon could point at another file or element without the gate seeing it | Every icon is checked for `href`, `url(`, `<use>`, `<image>`, `<script>` and `<foreignObject>` in its opening tag and its children |
| 3 | The generator carried the Tabler version as constants and did not check its arguments | Tag and commit come from the command line; usage error on anything else (exit 2); reminder when they differ from the version the unit test pins |
| 4 | The generator formatted the list after writing it, and would have let `bun x` fetch a formatter | Formatted by standard input before the first byte is written; stops when the formatter is not installed (exit 1, nothing written) |
| 5 | The gate's page address stripped `index.html` loosely | `index.html` is removed only where it is a folder's index. The expression the reviewer proposed for this swallows the slash before the name; applied, the gate failed on the untouched build (`hubs 0/4`) — the look-behind now in the file is the corrected form (`route-regex-debug.log`) |

Each fix was then proven on broken input again: the gate on 28 cases with 2 controls, the
generator on 10 (numbers and case lists under "Each piece fails on broken input"). Two of the new
scripts failed Biome's formatter on that pass — `bun run lint` covers `src/` only — and were
formatted before the proofs were re-run.

**Second review — the six fixes above (17 December 2026, same agent): APPROVE WITH CHANGES.** All
six confirmed correct; three findings. *Size:* the gate took any square size — it is pinned per
page family now (pair pages and compatibility hubs 22 px, horoscope hubs 20 px; a page outside
these families may draw any square size). *Children:* an icon could hold a `<title>`, text or a
shape — anything left in an icon after its path elements is reported now. *Generator, no action:*
its two writes are not one step; a crash between them would leave the new list beside the old
licence, and the next run repairs it. Two gaps found while the fixes were being proven were closed
at the same time: the source half had skipped six tracked text files whose extensions were not on
its list (it reads a file's bytes now), and the attribute reader could take the tail of a name
with a digit for a shorter attribute, hiding a bad value (a name may hold digits now). Each has a
before/after proof. Written out in the story named above, "Second review". Re-proof: gate 44
cases with 5 controls, generator 10 of 10.

**Third review — the last three lines (17 December 2026, same agent): APPROVE.** Three lines
changed after the second review and went back before anything was committed: an attribute name in
the gate must begin after whitespace (the reviewer's optional remark — a name starting with a
digit could pass its tail off as a shorter attribute; before/after proof in the story), and two
strict-type corrections with no behaviour change (`pair?.groups` in the gate; `JSON.stringify` no
longer handed straight to `map` in the generator). Each line was verified in place and the proofs
were run again by the reviewer: gate 45 cases with 5 controls, generator 10 of 10. The reviewer
also named a limit that is not a finding — an attribute written with no space before it is not
read, and fails as a missing one (under "Limits, stated"). Details in the story, "Third review".
