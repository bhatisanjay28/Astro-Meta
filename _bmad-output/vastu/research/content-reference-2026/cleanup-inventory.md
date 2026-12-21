# Mary — public reference and editorial cleanup inventory

Step 1, read-only audit. Live website, local source, and connected production Supabase inspected. This is an implementation checklist, not a migration.

## Live page audit

All 26 routes returned HTTP 200 (13 routes per language). A source scan of the returned HTML identified the following public matches in both languages. Within the Vastu section markup no external href was matched; this does not cover dynamic report content or the site's shared footer. External names are visible even when they are printed without a link.

| Route below /vastu/ and /hi/vastu/ | Findings | Required treatment |
| --- | --- | --- |
| residential/ | English and Hindi chapter labels in reference links | Replace reference lists with concept explanations and useful internal navigation. |
| learn/ | Building chapter and chapter 7/106 link labels | Rewrite as concept links and plain explanations. |
| learn-brihat-samhita/ | Iyer/Chidambaram, chapter 53, verse 53.118 and alternative edition numbering; headings and descriptions | Convert to explanatory article with original grid/perimeter diagrams. |
| learn-manasara/ | Acharya translation, chapter 7; contextual appended chapter mentions | Convert to orientation/grid article. |
| learn-agni-purana/ | Chapter 106 in headings, body and SEO; historical verse numbers in Hindi | Convert to settlement and household arrangement article. |
| room-guide/ | Housing.com, Aparna, ArchiCrew, AD India, Kush Architects, Panache Architect, Layered Vastu, ASCC, AppliedVastu; additional source metadata; all three requested evidence labels in EN and HI | Remove sources from public serialization and rendering. Replace mixed cards with property-specific detailed area content. |
| home/, industrial/, office/, tools/, tools/direction/, tools/checklist/, consultation/ | No literal matches in initial static scan | Review internal-status wording, generic instructions, dynamic output, and property guide coverage. |

## Application surfaces

- frontend/src/components/pages/VastuPage.astro lines 55–69 renders the single mixed catalog with an "All areas" selector, prints internal evidence labels and sources, and prints nonlink source titles. Replace with property-specific content, search, deep links and verified-only recommendations. See frontend/AGENTS.md and .agents/skills/modern-web-guidance/SKILL.md before design/implementation. No frontend change made in Step 1; design guides to be retrieved in Step 3.
- frontend/src/scripts/vastu-report.ts lines 98, 215–279 prints release edition, evidence labels, references (including bare source names) and observation source locators. Remove these user-facing provenance fields from report, printable view and associated JSON responses. Keep user-entered room/location and meaningful measurement feedback. Add area-specific internal deep links.
- frontend/src/lib/vastu.ts VASTU_SEO: review all 13 page metadata pairs including explicit Agni Purana chapter 106 in lines 203 and 208; ensure descriptions and social metadata do not repeat references.
- backend/src/routes/v1/vastu.ts page route generates the room guide from catalog, passing status and source_refs; catalog endpoint also sends status. Audit checklist responses, active-release endpoint, report payload, recommendation basis, source titles/locators and nested data. Public serializers must use an explicit allowlist. Admin endpoints retain private provenance.
- backend/src/engine/vastu.ts contains sources in internal release/rule representation and includes them in findings. Keep source identity internal, and assess compatibility of release output and report with public API consumers. Do not alter prior release snapshots; publish a new release when needed.
- frontend/src/pages/admin/vastu.astro and backend/src/routes/v1/admin/vastu.ts have existing source, revision, and area management. Expand structured content editing and enforce verification plus bilingual completion on writes and publication; private source fields remain usable.
- backend/supabase/migrations: foundation 20261219190000, editorial 20261220070219, self-service 20261220091620, property catalog 20261220144557, editorial expansion 20261220152300 contain historical citations and commercial references. Applied migrations are historical records. Add a forward migration on approved implementation; do not rewrite applied history. Review seeds and fixture data for fresh installation safety.

## Database read-only inventory

Connected project vyotish-dev (owgszyhxvyomxyxhoeed). The public editorial store contains 22 published rows (11 pages times two languages); two interactive routes per language are rendered separately. The citation search found the expected metadata/body/source-title references on the residential, Learn, and three source articles. The source title also appears in area data dynamically, independent of static page content. Broad pattern matches on generic words or substring of a Hindi word were treated as false positives.

43 enabled catalog associations were returned, 16 residential, 15 industrial, 12 office. Two VERIFIED, six DISPUTED and 35 UNSOURCED. Existing fields: labels, scopes, sort order, status, school, directions, guidance_en/hi, remedy_en/hi, source_refs and enabled. Many guidance entries merely ask the user to record a position.

| Catalog | Private source titles currently at risk of public exposure |
| --- | --- |
| Residential | AD India (living, bedroom, child, guest, toilet), Housing.com/Aparna/ArchiCrew (dining and study), Kush Architects (child/guest), Aparna/ArchiCrew (stairs), classical chapter and verse locators (entrance, kitchen, worship, bedroom, storage, centre). |
| Industrial | Panache Architect and Layered Vastu (gate, boiler, generator, machinery, storage); ASCC (boiler, machinery, raw and finished goods). |
| Office | Contemporary commercial guides (entrance), AppliedVastu, Namieta Modi and Layered Vastu (reception, cabin, workstation and meeting room). |

Private Vastu source register, revisions, report templates and release snapshots also have evidence metadata. Preserve private sources and historical records; ensure only approved public content reaches public application/API. Keep source fields available only through admin authorization. Verify no source data in public API, including raw responses, not merely hidden by CSS.

## Acceptance checks for later Quinn stage

1. Re-scan all English/Hindi routes, page metadata, accessible strings, nested public API JSON and generated report (all three properties; known, unknown, and straddled directions). Check anchor destinations including canonical internal links and mobile layouts. Check actual plan upload flow remains operational.
2. Search all editorial rows and area content for commercial names, external links, translator/edition/chapter/verse references, public internal labels and alternate wording; review each hit manually.
3. Check each area against the rule matrix and public variant; hide unverified directional assertions and private source details. Practical guidance should be meaningful per distinct area. Verify direct links to the matching guide area, search with EN and HI text, filters, keyboard/360 px desktop/mobile.
4. Confirm existing administrative workflow can edit all requested fields and cannot accidentally expose source metadata or unverified rules. RLS, privileges and management routes remain authoritative. Back up affected content before any production change.
5. Distinguish static page scan from interactive results, and shared navigation from section links. Review full rendered content as well as raw network responses.

