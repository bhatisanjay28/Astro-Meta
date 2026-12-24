# 12 — Phase 4 Design Specification: Planetary Transit Centre (Gochar)

**Owner:** Sally (UX/Design) · **Support:** Stitch MCP available; local HTML mockup used as the canonical token-accurate exploration because it reuses the site's exact self-hosted fonts/tokens and is verifiable offline.
**Date:** 25 December 2026
**Stage:** 4 of 6 (BMAD staged workflow)
**Status:** DRAFT for owner approval before Phase 5 implementation.
**Inputs:** `01`–`11`, especially `04` (page/module map), `08` §5 (frontend plan, MWS guide IDs/fallbacks), `09` (UI keys), `10` (page copy), `10-preview-2027/2028` (sample data), `frontend/AGENTS.md`, `frontend/src/styles/tailwind.css`, `frontend/src/components/Header.astro`.

> **Internal design document.** Not public content. It names no sources, URLs, source IDs, tolerances or internal IDs.

---

## 1. Design intent

Gochar should feel like a **calm, original almanac**, not a prediction product. The visual language is warm paper, deep terracotta, restrained gold and indigo, with Cinzel display headings and Poppins body text. Data is presented as readable tables and timelines; tone labels use colour **plus** text and icon shape. Every page keeps the same mental model: year → planet or Moon sign → exact IST dates → calm interpretation → practical suggestions.

Design guardrails carried from `01`/`04`/`07`:
- no fear framing, no guaranteed outcomes, no remedy selling;
- eclipses always show India local visibility and safety;
- Sade Sati/Dhaiya is a traditional Saturn cycle, not a verdict;
- no external assets, links, scripts, fonts, images, embeds or trackers;
- no "verified" wording anywhere;
- bilingual parity: language switch preserves year, page, planet, sign and anchor.

## 2. Design tokens and visual system

Use the existing site tokens from `frontend/src/styles/tailwind.css` (`@theme static`). Do not introduce new colour values except as opacity variants of existing tokens.

| Token group | Values |
|---|---|
| Surfaces | `--color-light-surface` `#fcfbf8`, `--color-light-surface-variant` `#f3efe9`, dark `#141312` / `#282522` |
| Ink | `#1c1b1a` light, `#e7e2dd` dark |
| Primary | `#8b2e05` light, `#ffb594` dark |
| Accent gold | `#c0841d` light, `#dda03e` dark |
| Secondary indigo | `#1e3a5f` light, `#a5c8ff` dark |
| Borders | `#d4ccc3` light, `#4c4640` dark |
| Fonts | Cinzel display/headline, Poppins body/title/label, JetBrains Mono data, Noto Sans Devanagari for Hindi body |
| Radius | 6 / 10 / 12 / 16 / 20 px; cards use 12 px |
| Spacing | 8 / 16 / 24 / 32 / 48 px; section 48 px |
| Shadow | warm diffusion only, no hard black shadows in light mode |

Tone badges use these three labels only, with text + icon + colour:
- Supportive / सहायक — green `#146932`
- Neutral / तटस्थ — warm grey `#5f5750`
- Challenging / चुनौतीपूर्ण — red `#b91c1c`
- Eclipse partial-from-India uses the warning colour `#b44010` with the label "Partial only from India".

Dark mode is class-based via `.dark` / `[data-theme="dark"]`, matching `Base.astro`.

## 3. Navigation design

### 3.1 Mega menu (desktop, ≥1280px, hover-capable fine pointer)

In `frontend/src/data/navigation.ts`, the Horoscope tab keeps its existing `menu` array. Add the new item **inside the first Horoscope group**, directly after "All signs & periods", so it is visually and semantically directly below it in both the desktop panel and the mobile accordion:

```ts
{
  label: "Planetary Transit {year}", // runtime enhancement updates {year}
  hi: "ग्रह गोचर {year}",
  href: "/gochar/",
  desc: "Year-ahead Gochar guide — planets, Moon signs, eclipses",
  hi_desc: "वर्ष भर का गोचर — ग्रह, चंद्र राशि और ग्रहण",
}
```

Visual treatment:
- same `.mm-link` row as other links;
- label in Poppins 500, 14 px;
- description wraps to max 230 px;
- a 1 px dashed accent top border on hover to distinguish it from the regular horoscope link without making it loud;
- no "New" badge; the year in the label is enough.

### 3.2 Dynamic year

The menu label and `/gochar/` href stay stable. A small enhancement script fetches `/api/v1/transit/editions?lang=` and updates both EN and HI labels and the mobile accordion. SSR fallback renders the build-time current year.

### 3.3 Mobile drawer

The accordion renders the same link order. The new item remains directly below "All signs & periods"; touch targets stay ≥44 px.

## 4. Page layout specifications

### 4.1 Year overview (`/gochar/`, `/gochar/{year}/`)

Desktop: 12-column grid, max width 1240 px.

1. **Edition ribbon** — pill with `{year} edition`, next edition, archive badge when applicable, fallback notice when serving a prior year.
2. **Hero** — H1, 100–140 word intro, primary actions (add to calendar, print, download share card), Gochar ring diagram on the right.
3. **Slow planet snapshot** — 4 cards (Jupiter, Saturn, Rahu/Ketu, Mars) with sign path and tone.
4. **Monthly timeline** — 12 rows, month, highlighted transit, tone badge.
5. **Retrograde and combustion calendars** — semantic tables with sticky headers.
6. **Eclipse strip** — 5 cards with local India visibility label adjacent to the title.
7. **Find your Moon sign** — 12 chips, localStorage only.
8. **Explore by planet** — 9 links.
9. **FAQ accordion** — native `<details>/<summary>`.
10. **Method note** — plain-language engine parity note, no source names or "verified".

Mobile: single column; tables become stacked cards with data labels; chips wrap.

### 4.2 Planet page (`/gochar/{year}/{planet}/`)

1. Hero with planet name, initial sign, initial house from sample Moon, tone.
2. Key facts card (initial sign, ingress count, retrograde windows, combustion windows).
3. Dated event table (date/time IST, event, sign, nakshatra/pada where relevant, house from Moon, tone).
4. Retrograde explainer + retrograde loop SVG.
5. Combustion explainer.
6. House-from-Moon guide (12 rows, D17 quality labels, Vedha moderation note).
7. Moon-sign cards (12 compact cards, 45–65 words each).
8. FAQ + practical suggestions.
9. Related transits and share/print/calendar actions.

Moon page is a monthly-cycle explainer only at launch; it does not list all Moon ingresses.

### 4.3 Moon-sign page (`/gochar/{year}/moon-sign/{sign}/`)

1. Hero with sign name and "your year ahead" framing.
2. Sign picker (12 chips, `aria-pressed`, localStorage).
3. Slow transits for the sign (Jupiter, Saturn, nodes).
4. Eight life-area cards with featured ingress, date, house, tone.
5. Month-by-month paragraphs.
6. Key dates list.
7. Sade Sati status card (if applicable) with calm language.
8. Eclipse note for the sign.
9. FAQ.

### 4.4 Sade Sati & Dhaiya page (`/gochar/{year}/sade-sati/`)

1. Calm hero: "Sade Sati and Dhaiya are traditional names for Saturn's long transits measured from the Moon."
2. How counting works: whole-sign 12th/1st/2nd and 4th/8th, 200-day folded dip, IST dates.
3. 12-sign status table with phase labels and dated windows.
4. Phase emphasis copy (rising / peak / setting / Dhaiya).
5. What Sade Sati does not mean.
6. Simple ways to work with Saturn.
7. FAQ.

No fear imagery, no "danger zone", no remedy selling, no guaranteed outcomes.

### 4.5 Eclipses page (`/gochar/{year}/eclipses/`)

1. Hero with count and India visibility summary.
2. Eclipse at a glance table.
3. Each eclipse card:
   - global type and IST peak;
   - India visibility label adjacent to the title;
   - local city facts (10 reference cities);
   - safety block;
   - traditional meaning.
4. How location changes visibility.
5. Viewing safety.
6. Eclipses and festivals (internal linkage to Festivals content only, no external links).

Solar eclipses that are only partial from India are never called total/annular from India. Penumbral grazes are described as subtle.

### 4.6 Archive, print, share and ICS

- Archive index lists only published past years; edition ribbon marks archive status.
- Print page is server-rendered, `noindex`, print CSS, two A4 pages, works without JS.
- Share cards are generated at build time from own SVG templates and bundled fonts; outputs are same-origin PNGs with bilingual alt text and fallback SVG.
- `.ics` is generated by the backend from published events only; stable UIDs, `VTIMEZONE` for `Asia/Kolkata`, CRLF, escaped text, no external links.
- Copy link uses the copy-button pattern with clipboard API and accessible live status.
- Countdown uses server-rendered next-event text; client enhancement only updates text.

## 5. Component inventory

| Component | Purpose | Key accessibility notes |
|---|---|---|
| `EditionRibbon` | Year, archive/fallback status, next edition | Text + icon, not colour only |
| `QualityBadge` | Supportive / Neutral / Challenging | Icon shape + text, no numeric score |
| `EclipseVisibilityBadge` | Visible / partial only / not visible | Adjacent to title, colour + text |
| `EventTable` | Semantic table with captions and scopes | Container-query responsive fallback, keyboard scroll region |
| `Timeline` | Month-by-month and key dates | Server-rendered text |
| `FaqAccordion` | Native `<details>/<summary>` | Visible Q&A, no JS required |
| `MySignPicker` | 12 chips, localStorage only | `aria-pressed`, works without JS |
| `NextTransitCountdown` | Server-rendered next event | Text alternative, no auto-announcing |
| `ShareActions` | Copy link, download card, optional native share | Own-origin only |
| `CalendarLinks` | Plain links to `.ics` | No external API |
| `PrintSummary` | Two-page print layout | `@media print`, no JS |
| `InlineSvg*` | Original diagrams | `role="img"`, `<title>`, `<desc>`, decorative `aria-hidden` where appropriate |

## 6. Original inline SVG inventory

All diagrams are original, inline in production, with text alternatives. No stock art, traced classical art or AI-generated images.

| File | Use | Notes |
|---|---|---|
| `12-diagram-gochar-ring.svg` | Year overview hero / house guide | 12-house ring from Moon; supportive houses shaded |
| `12-diagram-retrograde-loop.svg` | Planet page retrograde module | Apparent loop with station markers |
| `12-diagram-eclipse-geometry.svg` | Eclipses page | Solar vs lunar geometry and local horizon |
| `12-diagram-saturn-phases.svg` | Sade Sati page | 12/1/2 and 4/8 arcs |
| `12-share-card-template.svg` | Build-time share/OG PNG | 1200×630, safe zones, bundled fonts |

## 7. Responsive, browser support and Modern Web Guidance

Guide IDs from `08` §5.4 are mandatory for implementation and review:

| Guide ID | Use | Fallback |
|---|---|---|
| `responsive-table` | Event/date tables | Semantic table remains readable; stacked cards via data-label at narrow widths; keyboard-focusable scroll region |
| `accordion` | FAQ sections | Native `<details>/<summary>`; exclusive `name` where supported, independent open/close otherwise |
| `tabs` | Avoid for navigation; use links | If tabs are used, full ARIA keyboard handling and JS fallback |
| `copy-button` | Copy link | Clipboard API with execCommand fallback and live status |
| `accessibility` | All pages/components | Semantic landmarks, headings, contrast, reduced motion, colour not sole indicator, SVG titles/descriptions |
| `support-global-calendar-systems` | IST rendering, `.ics`, leap logic | Explicit `Asia/Kolkata` / fixed +05:30; server-derived IST fields |
| `calculate-event-differentials` | Countdown, spans | IST civil-date arithmetic; graceful past/future states |
| `form-factor-adaptation` | Responsive layout | Mobile-first; no horizontal page overflow; test 320/360/768/1280 px |
| `search-hidden-content` | FAQ/details | Visible Q&A for structured data; no hidden keyword text |

No dedicated print guide surfaced from the pinned CLI; use standard `@media print` Paged Media practices and test browser print preview in both languages.

Breakpoints:
- 320 px: single column, stacked cards, no horizontal overflow.
- 360 px: same, touch targets ≥44 px.
- 768 px: two-column where useful, tables still scrollable.
- 1280 px: desktop mega menu, 12-column grid.

## 8. Accessibility requirements

- Semantic landmarks and heading order on every page.
- Colour is never the only indicator; badges include text and icon shape.
- SVG diagrams use `role="img"` with `<title>` and `<desc>`; decorative SVG uses `aria-hidden="true"`.
- Countdown has a non-ticking text alternative.
- Reduced motion is respected.
- Focus rings use the project focus token.
- Tap targets ≥44 px.
- Tables have captions and header scopes.
- Print page works without JavaScript.

## 9. Dark mode and bilingual behaviour

- Dark mode uses existing class-based tokens; no new colour values.
- Hindi uses Noto Sans Devanagari with the same type scale.
- Language switch preserves year, page, planet, sign and anchor.
- Hindi pages use `/hi/gochar/...` twins and `lang="hi"`.
- All UI strings from `09` use the same keys in both languages.

## 10. Admin review UI note

Admin screens reuse existing admin chrome and tokens. Required views: overview, edition review/copy editor, library/parity, overrides, runs/alerts. No source register is shown in the admin UI. Gate status uses neutral codes (`ledger_ok`, `ledger_missing`, `check_failed`).

## 11. Handoff to Phase 5

Phase 5 should implement:
1. backend generator, verification ledger gate, repository, serializers, routes, ICS, share SVG;
2. Supabase migrations after verified backup;
3. frontend routes/components, navigation entry, sitemap/SEO, share/OG build script, print page;
4. admin UI;
5. content seed/publication and QA.

Phase 4 deliverables for implementation:
- `12-mockup.html` and screenshots;
- `12-diagram-*.svg` and `12-share-card-template.svg`;
- this specification;
- MWS guide IDs and fallbacks in §7.

## 12. Files changed in Phase 4

New files under `_bmad-output/transit/`:
- `12-phase-4-design-specification.md`
- `design/12-mockup.html`
- `design/12-diagram-gochar-ring.svg`
- `design/12-diagram-retrograde-loop.svg`
- `design/12-diagram-eclipse-geometry.svg`
- `design/12-diagram-saturn-phases.svg`
- `design/12-share-card-template.svg`
- screenshots (captured during review)

No application code, database, migration or production state was changed in Phase 4. Pre-existing workspace changes remain untouched.

---

*Phase 4 ends here. Awaiting owner approval before Phase 5 implementation.*
