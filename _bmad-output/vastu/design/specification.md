# Sally — Vastu UX specification (HTML fallback)
19 December 2026

Stitch MCP create_project returned Authentication required. User explicitly permitted HTML/Tailwind fallback in that case. The accompanying HTML is an original local design exploration; it is not application implementation. Reference frontend/AGENTS.md and pinned Modern Web Guidance recommendations in architecture/navigation-seo.md. Current UI uses cream/warm surfaces, restrained gold, serif display Cinzel, Poppins body and project tokens; reuse those exact values via Astro styles during implementation. Use restrained original outline symbols and existing Material Symbols where appropriate. Provide Hindi text using existing site locale/font handling.

## Options and recommendation

Option A: insert after Muhurat in the current row, retain header logo and CTA, slightly compact the row at 1440 and switch to drawer on space-constrained widths, using the same NAV_TABS. The current 1024 mode is already drawer. Panel opens beneath Vastu with six titled groups, 3 columns × 2 rows (adapt as content demands). A main anchor goes directly to the Vastu hub; separate accessible disclosure on mobile. Use active chip for nested Vastu routes.
Option B: secondary menu row or header overflow control. More visual space, but higher chrome height and harder discovery. Prefer Option A if ten tabs fit 1440 in EN/HI. At 1024 use existing drawer, preserves full content. If 1440 measured overflow occurs, adapt gap/padding or breakpoint, never hidden labels. At 360 use drawer and text labels with 44px targets.

## Views

| Screen | Structure / interactions | States and requirements |
|---|---|---|
| Hub | Breadcrumb, concise introduction and primary action, equal three property cards, free direction/checklist section, Learn and consultation CTA | No claims, no fake expert count, all active links reachable, cards 1 column mobile / 3 desktop |
| Property detail | Title and source/consultation scope, relevant rooms/site details, practical guide, source and FAQs; industrial and office explain human review | Verified room findings only on eligible residential checklist. Scope/limitations clear. |
| Direction tool | Manual true/magnetic select, degrees input, uncertainty and optional correction, submit; diagram gives clear north plus numeric/sector text | Unknown/invalid/conflicting readings, loading and API retry, no sensor requirement. Keyboard, screen reader result status, mobile single column. |
| Checklist | Property scope, floor, room picker, selected direction or unknown, add/remove row, submit | Multiple same rooms, unknown, no rules, draft unavailable, neutral findings. Required markers, inline feedback after interaction and summary. |
| Floor plan overlay (later) | Step 1 plan consent, type/limit; Step 2 outline; Step 3 north; Step 4 room tags; Step 5 preview | Text-based alternative to dragging; keyboard move/confirm, no irreversible editing, no image upload until privacy/scanning ready. |
| Web/PDF report | Property and coverage, measurement confidence, individual findings with source/version, unknowns, practical choices, disclaimer, expert contact; print CSS | Readable full-width mobile, no colour-only status, accessible tables and print pages, private report noindex |
| Enquiry | Shared booking fields, category, city, language, preferred mode, optional details; explicit privacy notice | Validity and server feedback, disabled submit while busy, no false success; optional attachment only when ready |
| Admin rules | Filters property/status, source/editor form, review actions, history, published version; audit and validation | Editors cannot self-review; distinguish verification/workflow; stale edits signal 409; keyboard tables with mobile scroll |
| Admin inquiries | Existing inbox, Vastu filter and structured property category, case details and authorized attachment/review | Scoped role access; masked PII when required; file state pending/clean/rejected, no public links |

## Verification

Layout at 360, 768, 1024, 1280 and 1440, light/dark, EN/HI. Test ten tabs and active path, focus disclosure/escape and click-through, touch accordion, large fonts. Use native form controls and labels, live status and field error association. Use existing browser features without adding novel popover/anchor-positioning dependencies; existing clamped panel behavior remains fallback. Check source links and every navigation route, no horizontal clipping except intentional responsive table wrapper. Printing should omit chrome and preserve citations. A prototype's visual success does not establish actual site fit; browser QA against real Astro header is required.

## Stitch authenticated design
The browser sign-in succeeded and Stitch created [Vyotish Vastu Platform Design](https://stitch.google.com/projects/7714969545783496126). Observed twelve named screens: desktop and mobile landing, three property pages, desktop and mobile direction finder, checklist, plan mapping, cited report, desktop and mobile enquiry, and combined admin rule review/inbox. Design system uses Cinzel/Poppins, warm ivory/ochre, fine borders, and original 24px outline icons. Initial visual generation included unsupported prototype copy; a refinement prompt is queued to remove public admin navigation, unsupported room/industrial claims, implied architect/NDA service and premature PDF/upload/payment availability. Application implementation follows the approved research copy and existing token palette rather than generated marketing claims. A live Stitch URL is the design artifact.

## Stitch refinement

The authenticated [Vastu Stitch project](https://stitch.google.com/projects/7714969545783496126?pli=1) was created in the built-in browser after the MCP authentication error. The project now includes 13 initial desktop/mobile concepts and seven additional 360px mobile concepts, including the checklist, plan-mapping prototype, cited report, category pages and admin workflow. The design refinements remove unverified placement recommendations, public admin links and unsupported service claims. The implemented Astro pages reuse the existing site navigation, brand and booking components. The optional plan mapper is a future prototype.
