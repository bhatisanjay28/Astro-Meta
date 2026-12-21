# Sally — Vastu content and area-guide design specification

Design approval stage. Approved inputs are Paige's [content package](../../content/content-reference-2026/step-2-review.md), Mary's [rule matrix](../../research/content-reference-2026/rule-matrix.md) and the [prior design](../specification.md). All public content uses the approved English or Hindi text, exact property/area slugs, existing navigation and theme tokens. This specification covers the new design only.

## Visual language

The brand source remains frontend/src/styles/tailwind.css and frontend/src/styles/tokens.css.

| Role | Light | Dark |
|---|---|---|
| Surface | #fcfbf8 | #141312 |
| Raised/tint | #f3efe9 | #282522 |
| Primary | #8b2e05 | #ffb594 |
| Primary container | #ffede6 | #762402 |
| Secondary | #1e3a5f | #a5c8ff |
| Text | #1c1b1a | #e7e2dd |
| Muted text | #4e4842 | #cec4bb |
| Decorative outline | #d4ccc3 | #4c4640 |
| Interactive outline | #5f5750 | #978e86 |

Use existing Cinzel headings in English, Poppins body, Noto Sans Devanagari in Hindi, JetBrains Mono for concise measured coordinates when applicable. Use the same 24px outline icon style across areas and SVG diagrams, dry 1.75–2px strokes with rounded ends, 12px card corners, visible focus treatment and a light hierarchy of borders. Avoid arbitrary ornamental numbering. Measured direction labels and functional step numbers communicate information.

## Responsive design

| Element | 360px mobile | 1440px desktop |
|---|---|---|
| Site chrome | Existing compact header and language switch; use existing mobile menu | Existing complete header and menu, active Vastu item |
| Page container | 16px horizontal margin, 328px content; headings 28–30px | Existing max-width container 1200–1280px, 32px gutters |
| Property selector | Single-row horizontal scrolling with visible active underline and edge hints; full labels accessible | Three equally prominent links; active selected state |
| Search | Full-width labeled field, filter state and result count | Search field above area list with results count |
| Area selection | Two compact quick-jump cards per row where 44px targets and readable Hindi fit; single column when needed; search narrows list | Sidebar or responsive grid of area links, selected detail occupies main reading surface |
| Area detail | Stack quick answer, diagram, observation, practical remedy/options, common mistake, FAQ | Main detail with header and two-column visual/text region; observations and FAQ below |
| Plan guide | Step-by-step content and large localized SVG, stacked legend | Article/body with outline navigation and adjacent example diagram; all three property states |
| Learning concepts | Single-column cards and full-width diagrams | Two-column responsive diagram grid; internal explanatory article cards |
| Report | Existing floor plan viewer plus readable summary, marked-room cards, accessible count chart/table | Plan and selected area panel side by side; full-width comparison table and guidance cards |

At 768px use adaptive content width; switch to two columns only where the longest Hindi labels remain readable. No horizontal page overflow, only intentional tab or table scroll. Retain existing dark theme, print behavior and browser compatibility.

## Area Guide interaction

- Property navigation is represented by three visual tabs. Prefer ordinary links to property-specific URL state (e.g. /vastu/room-guide/?property=industrial, exact pattern to implement under architecture), with aria-current and accessible names. If same-page tabs are implemented use native buttons, ARIA tab list semantics, keyboard arrows and selected underline, while preserving links/deep links and server-rendered default state.
- The active property controls which areas appear; 16 residential, 18 industrial, 12 office/shop. Search is locale-aware, includes the area's localized name and supports empty/no-result states. Retain full area text for accessible reading. Each quick-jump area is a single native link to its own anchored card or detail. When a checklist deep link supplies an area of a different property, select that property before scrolling/focusing the matching area.
- Area detail hierarchy: quick answer and icon; where supported a direction label and optional compass; reason; practical observation with visual markers; fixed layout option; single common mistake; FAQ in a native disclosure or visible Q&A; checklist link.
- Verified scope only: residential cooking southeast and home worship northeast. Other area quick answers describe their actual function. Direction recommendations, alternatives and exclusion fields appear when verified data exists. The current approved content has no independently confirmed alternatives or exclusions across the 46 areas. Avoid visible placeholder fields, fabricated compass chips and red/green ratings. Source/provenance remain private.
- Search states: labeled query (no placeholder-only field), result count in polite status, localized zero results and clear-search control. Keep focus in search on input. Keyboard navigation to result cards and visible focused outline, 44px touch targets. Support IME composition for Hindi.
- FAQ text uses native disclosure with the question always visible; browser find and deep links should reveal matching content. No nested interactive controls inside cards.

## Property floor-plan designs — fixed geometry

The three examples are original drawings; the same geometry is used in both languages with localized text.

### Residential

12m × 8m rectangular unit, north at top. Centre (6,4), using top-left as origin. Kitchen marker (10,6), worship nook (10,2), entrance midpoint (2,0). Door faces north, located northwest relative to centre. Connect entrance to corridor; building gate outside unit drawn as a separate inset. Keep actual room boundary, centre, north, sector arcs and facing arrow distinct. Legend includes actual location and traditional preference only for kitchen and worship.

### Industrial

48m × 32m rectangle; reference (24,16). Gate (36,0), generator shed (42,26), admin (8,6). Actual production hall spans sectors. Illustrate raw material receipt, stock, process, packing and dispatch. Plot and building outlines are distinct; expansion shown dashed and labeled proposed. Arrows show material route and staff access using different patterns. All placements are illustrative only.

### Office and shop

14m × 10m unit, centre (7,5). Reception (11,2), stockroom (2,8), cash desk (11,7) with seated person's north-facing arrow. Outline workstations, visitor route, meeting and service areas. Separate the common building entrance from storefront entry. Use diagram labels actual position and facing. Placements illustrate geometry without evaluation.

Every diagram has a localized accessible title, caption/long description and readable text legend when small. No AI-generated labels or estimated geometric positions are authoritative for implementation; use the exact geometry above.

## Concept diagram system

| Topic | Original drawing | Accessibility/meaning |
|---|---|---|
| Vastu Purusha Mandala | 8×8 and 9×9 square grids | 64 and 81 cells; independently highlighted centre, each same size |
| Brahmasthan | 2×2 and 3×3 centre emphasis plus rectangular diagonals | Central region compared with geometric reference point |
| Directions | 8 and 16 sector roses, separate graphics | 45° / 22.5°; named sectors; no mapped energies |
| Five elements | Five outline symbols for earth, water, fire, air and space | Keep independent of sectors; no directional element map |
| Entrances | Two north-facing doors toward opposite ends of same wall | Facing arrows parallel; location arrows from centre differ |
| Shapes | Actual rectangular and L shaped boundaries, separate wings | Clearly tagged actual boundary and reference method |
| Finding north | Plan north arrow and signed magnetic declination example | Label true/magnetic arrows; number labels are illustrative |
| Reading plan | Outline, north, centre, eight directions, marked activities | Show sequential reading, labels and accessible caption |

Use existing article URLs and page titles from Paige's copy. No external links. Diagram data and alternatives are localized and rendered as vector graphics rather than embedded image text. Original 24px icons should be visually aligned with existing site symbols and hidden from assistive tech if adjacent label already conveys the meaning.

## Actual uploaded floor-plan analysis and report

Reuse the existing manual markings and backend-only geometry analysis. Show plan selection, north reference, property bounds, marks and editable property-specific area list. Each marker has a label linked to its area detail. Include manual numeric entry for boundary and marker location, keyboard selection and tab navigation. Legends use text/pattern/shape in addition to colour. The chart displays actual area distribution or count of matched/different preferences where supported, with a semantic data table or text counts. With unverified areas show actual direction and practical guidance. A neutral labelled area is present even if no recommendation exists. The report links to matching property/area and allows print. Do not present a global score/health/financial promise or automated placement for specialist equipment. Upload, consent and scanner behavior remain unchanged.

## Stitch generation and approval

Twenty primary concept screens and two refinements use the captured brand prompt and screen-specific briefs. The final gallery contains twelve area-guide property/language/device combinations, four floor-plan guide layouts, and four learning-concept layouts. Stitch is a concept generation service. The design spec, exact content, labels and original diagram geometry govern the implementation if Stitch introduces unsupported placeholder copy. Stage 3 delivers concept screens plus the exact handoff notes. Do not copy generated UI code directly into the production project. No live deployment or DB modifications are part of this stage.

## Guidance and review requirements

Read frontend/AGENTS.md and .agents/skills/modern-web-guidance/SKILL.md. The pinned 1.0.3 discovery returned tabs, card, accessibility, search-hidden-content, css-layout, forms, icons and form-factor-adaptation. Apply their requirements: native navigation links for route changes, tab semantics for intra-page state, active indicator beyond colour, horizontal scroll for tabs, native link/button actions, CSS flex/grid wrapping, native form labels and IME-friendly search, visible focus, accessible SVG names/captions, semantic text/table equivalent, individual states and touch targets; prefer existing project support and fallback rather than new browser-only APIs. Validate responsive viewport 360, 768, 1024, 1440, both locales, light/dark, focus and keyboard controls, reduced motion, browser find, search/reset/no results, deep link, back navigation, report print and source-free public payload. Design approval is required before application implementation.

