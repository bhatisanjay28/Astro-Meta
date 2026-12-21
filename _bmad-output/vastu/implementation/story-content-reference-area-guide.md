# Step 4 — Vastu area guide and reference cleanup

Owner approved the complete [Paige content package](../content/content-reference-2026/step-2-review.md) and [Sally design package](../design/content-reference-2026/step-3-review.md). The implementation is ready for the Step 5 review checkpoint. The live service has not been changed.

## Implemented scope

- The property guide renders distinct Residential, Industrial, and Office & Shop selectors and a localized search/quick-jump directory. Each area has the approved quick answer, why, practical observation, fixed-layout suggestion, common mistake and FAQ. Accessible property links and area anchors support direct URLs and the browser history. Search supports Hindi IME composition.
- Each property type has a localized worked floor-plan example and separate plan-reading/direction content. Learn has all eight geometry and classical concept diagrams, and the three existing classic article URLs preserve internal navigation with completely rewritten explanations. Diagrams are original inline SVGs with descriptive labels.
- The API uses the existing Supabase/catalog and Hono architecture. It emits allowlisted public fields, removes raw provenance, bibliographic details and source-status labels, and gates direction preferences against the current immutable verified rule. The public report shows the recorded sectors, an appropriate visual chart, detailed guidance (including the FAQ), practical options, and direct links to the matching area. The guide opens the checklist with the requested property/area selected. The plan image remains client-side until separately consented to enquiry attachment.
- The private area editor exposes both language variants, five additional fields per locale, direction arrays, private status, context and source references. New verified directional advice must match an existing independently verified rule in the active release. Alternatives and exclusions need separately approved predicates, so they remain empty under the approved research. Public directional prose is suppressed if approval is withdrawn, and unsafe references/status labels are rejected by the editor. Existing unverified area entries remain useful practical guidance.
- Replaced reference/brand content in the public page bodies, metadata, API responses, report, plan upload page and printable report. Public route slugs are retained. The consultation flow is maintained.

## Migration and backup

Migration: backend/supabase/migrations/20261221024517_vastu_area_guide_content_reference.sql. Generated from the approved bilingual Markdown files by backend/scripts/generate-vastu-content-reference.ts (run from Astro-Meta with Bun). The migration adds two structured detail JSONB columns, alternative/avoid arrays, and evidence/disjointness/compass constraints to the existing area table. It adds production, utilities and expansion space types and industrial associations; updates the 43 existing associations; rewrites all 22 localized editorial rows; and creates active snapshot version area-guide-4 with 40 space slugs and the two preserved verified rules. Existing releases and private provenance remain in place. Table RLS and privilege boundaries are unchanged.

Read-only production backup before any migration: %LOCALAPPDATA%\Vyotish\VastuBackup\area-guide-content-before.json. 149,205 bytes, SHA-256 0B9FE154ACF53BE8D7CA35B0F6A5D4BFD155532F78615396AB09C23844E832BA. Verified JSON parsing and row counts: 22 pages, 43 areas, 37 spaces, 4 property rows, 3 releases, 1 active pointer, 1 report template. No consultation records or private plan images were included. No paid staging branch created and no production SQL was applied.

All nine migrations executed in isolated PGlite. Result: 46 associations (16/18/12), 92 distinct localized observations, exactly two verified domestic primary preferences, new snapshot retaining both rules. Invalid unsourced alternatives, missing structured fields, overlapping directions and invalid compass values rejected. Public API comparisons across every area and locale passed; no raw source/provenance fields. Existing source references were retained in the private area records.

## Files changed

Frontend:
- src/components/pages/VastuAreaGuide.astro (new)
- src/components/pages/VastuPage.astro
- src/components/pages/VastuDiagram.astro
- src/components/pages/VastuUpload.astro
- src/lib/vastu.ts
- src/scripts/vastu-report.ts
- src/scripts/vastu-tools.ts
- src/styles/vastu-report.css (formatting only)
- src/pages/admin/vastu.astro

Backend:
- src/engine/vastu-area.ts
- src/routes/v1/vastu.ts
- src/routes/v1/admin/vastu.ts
- test/vastu-area.test.ts
- scripts/generate-vastu-content-reference.ts (new)
- supabase/migrations/20261221024517_vastu_area_guide_content_reference.sql (new)

Orchestrator: qa/vastu-area-guide-fixture.ts, qa/e2e-vastu-area-guide.mjs, qa/e2e-vastu-area-guide-admin.mjs, qa/e2e-vastu-correction.mjs, this record, epics.md, submodule pins, and the approved research/content/design artifacts.

## Local verification

- 1,022 Bun backend tests passed including bilingual admin validation and fail-closed direction downgrade. Backend typecheck passed. Astro check passed with 0 errors and 0 warnings (7 existing hints).
- Public API: all 46 areas per language, 22 localized page records, and 92 localized area evaluation results. All area details and both direction preferences preserved. No private data keys.
- Browser: EN/HI at 360, 768, 1024 and 1440 tested three properties, search, clear, no-result state, FAQ disclosure, deep links, guide-to-checklist preselection, report-to-guide link. All public main routes checked at 360 and 1440 for page overflow and forbidden reference wording. Existing correction regression at 360 in both locales verified direction modes, persistence, actual plan annotations, guide, form and navigation. The private upload page copy was additionally scanned.
- Admin browser mock: 46 selectable records, both-language observation edits, serialized private source array, required-field validation, save response. Real Hono route tests reject missing bilingual detail, commercial URL/name, mismatched verified direction, unsupported alternatives, and unapproved industrial preference. Live authenticated admin mutation was deliberately not performed.
- Changed-scope Biome lint passes with existing Vastu warnings; repository-wide lint still flags formatting in unrelated src/layouts/Admin.astro. Preserve unrelated source. No production data has been modified.
- Final local Astro build succeeded and SEO gate passed (0 failures, 142 nonblocking warnings on the fixture build). Full production deployment must rebuild against the updated production API after the owner approves release.

## Modern Web Guidance

Frontend instructions: frontend/AGENTS.md and frontend/.agents/skills/modern-web-guidance/SKILL.md. Selected guidance from the approved design: tabs, card, accessibility, search-hidden-content, css-layout, forms, icons, form-factor-adaptation. Native navigation links replace faux tabs, explicit form labels and a polite search status, responsive CSS grid and scrolling tab row, numeric/manual marking fallbacks, SVG accessible labels, and semantic report data table. Browser checks validate the responsive requirements; full keyboard/screen-reader, browser-find fallback and production regression are next-stage Quinn QA.

## Local commit references

Backend c33eafb (migration and copy), 46f92e3 (public API and admin validation). Frontend a8c608a (public guide and reports), b6611e1 (admin). All commits local, not pushed. Step 5 and any production release require the current brief's approval.

## Step 5 — Production release and QA (21 December 2026)

The owner approved production migration and deployment. The original backup checksum was reverified before applying the migration. Supabase MCP recorded `vastu_area_guide_content_reference` at ledger version `20261221071419` (repository migration `20261221024517`). The migration succeeded, and production contains active release `area-guide-4`, 22 bilingual page records, 40 space types, and 46 property-area associations with unique localized observations (16 residential, 18 industrial, 12 office). The two verified directional rules remain active.

- Backend production main: `ab788e92f9d53dfaf23b537fd6115071aa8ded1e`. Cloudflare Worker deployment `9f506ecd-fbef-4038-9d4e-831981c6b09a`, version `8107475c-d52c-4a78-98c1-d4d3750c90ac` at 100% traffic.
- Frontend production main: `dc657c90ab8ae4f47d0b4f510d67a8aa70ea7496`. Cloudflare Pages production deployment `953acd38-7804-4936-8582-c9b8dc12cfc2` succeeded and is canonical.
- Production public API passed all 92 localized evaluations, including the two direction preferences and public-only metadata.
- Production browser area guide passed all eight EN/HI viewport combinations (360, 768, 1024, 1440px); checklist and actual-plan regression passed EN/HI at 360 and 1440px. The enquiry and consented upload workflow used isolated browser API fixtures, with no real enquiry or uploaded plan created.
- Production HTML link audit visited 14 Vastu routes per language and found no external links in the Vastu content. The production admin area API returned 401 without authentication; Cloudflare Access correctly redirected the private admin page to sign-in. Authenticated production editor mutation could not be exercised through that access gate. Local synthetic browser and Hono authorization/validation tests passed previously.

## Authenticated follow-up — 21 December 2026

The owner provided an authenticated production admin session. All 46 area records loaded. A reversible English/Hindi observation change to Industrial / Production area saved successfully and persisted after reload. The original values were restored and all form fields matched the captured originals after another reload.

Two clearly named synthetic enquiries using a reserved fictional phone number and a 600 × 400, 9,344-byte four-room PNG exercised the production workflow. English enquiry `f006f149-3a8c-402c-a126-bdd3187142fe` was received while the scanner heartbeat was stale. The authorized scanner maintenance run 50751294792 renewed the heartbeat. The case was assigned to active staff in Inbox, a one-time private invitation was issued, and upload `fadbd9ff-da8e-4c4a-9bf6-978da265df78` entered quarantine. The Hindi enquiry `d7dc521d-afc3-41f3-8ccb-453455c0f034` successfully attached the plan directly on submission (upload `bc8e960a-21e6-4b8c-b57a-45b2b5a556b3`). The automatic scan workflow 50751675522 completed successfully and both upload records changed to clean with clean scanner results. No download action was available in quarantine; clean uploads exposed an authenticated one-minute signed link, and both links rendered the original 600 × 400 PNG. The admin correctly rejected a formal expert review draft without assigned eligible credentials, consistent with the owner-directed staff-managed enquiry model; no expert was enrolled or credential fabricated.

Both synthetic plans were deleted using the production admin action and both enquiries were closed in Inbox. Independent database verification confirmed both upload states deleted, both private Storage objects absent, both requests closed, and two delete audit events plus signed-download audit events. No live customer record was changed. The QA records remain closed as audit evidence.

Operational observation: the scheduled scanner runs were delayed several hours relative to the configured 30-minute interval. The Worker correctly rejected new intake after a two-hour heartbeat age. Manual workflow dispatch restored intake and verified actual upload/scanning. Scheduled-run punctuality remains a production availability risk while the existing fail-closed gate is enforced.

Final production maintenance run 50802417331 completed successfully. A subsequent Supabase check found a fresh heartbeat at 12:39:26 UTC and `intake_ready=true`. The area count remains 46, the original observation is restored, and the expert register and synthetic review count remain zero.

