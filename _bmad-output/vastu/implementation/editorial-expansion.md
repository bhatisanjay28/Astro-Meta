# Vastu correction editorial expansion — Phase 3

## Scope

The approved content migration `backend/supabase/migrations/20261220152300_vastu_editorial_expansion.sql` replaces the bilingual home, residential, industrial, office/shop, Learn, tools, and consultation editorial sections. It adds one contextual section to each language version of the three existing source pages. It preserves their slugs. The guide and its directional rules are handled by the separate property-specific area-model migration. No new recommendation was invented or entered in this content migration.

- Residential text includes unit/building scope, existing room observations, two bounded classical preferences and FAQs. Industrial and office/shop text covers actual workflows, service constraints, planning inputs and FAQs, with the corrected page titles.
- Learn covers Mandala, Brahmasthan, eight and sixteen geometric sectors, elements, entrance placement, plot shape, roads and direction measurement. Each of those nine sections has a stable `diagram` identifier and bilingual `diagram_alt`. The five-element illustration is deliberately conceptual since a complete fixed directional map lacks verified independent evidence; the 16-sector illustration describes geometry alone.
- The consultation text describes direct consent-based private upload, preferred language and contact mode, and backend-only analysis using user-confirmed areas and directions. Unmapped or insufficiently sourced areas can be reviewed during consultation. Its publication assumes the associated consent-based upload workflow ships in the same release.
- All public reference and navigation destinations are internal. Existing Muhurat event query remains `/muhurat/?event=griha_pravesh#finder-h`.

## Existing source record

Original wording is derived from the approved [rule-library research](../research/rules-library.md), [source register](../research/research-report.md), and [Phase 0 findings](../qa/phase-0-correction-audit.md). The references remain bibliographic context in internal project documentation; the site links to the corresponding Vyotish source pages.

| Claim | Existing record and bounds |
|---|---|
| Historical Mandala grids | C01; Bṛhat Saṃhitā 53.42–55, Mānasāra 7, Garuḍa Purāṇa XLVI. 64/81-cell examples, no modern universal occupancy rule. |
| Brahmasthan | C02; Bṛhat Saṃhitā 53.46–47,55; Mānasāra 7. Four or nine central cells for the respective example grids. |
| Perimeter and entrance | C03, C04, C11; Bṛhat Saṃhitā 53.42–45,71–75; Mānasāra 6/7; Garuḍa Purāṇa XLVI. Textual frameworks differ; collect facing and location separately. |
| Plot shape and road | C07, C09; Mānasāra 4.2–3,4.27; Bṛhat Saṃhitā 53.76–78,115; secondary Shukla. Historical topic only, no omen or building rejection. |
| Measuring direction | C10; Mānasāra 6.29–47 and Bṛhat Saṃhitā 53.42. Eight sectors at 45°, sixteen at 22.5° are compass geometry. |
| Kitchen and worship | R03/R07; Bṛhat Saṃhitā Iyer 53.118 (GRETIL Sanskrit 52.116) and Agni Purāṇa 106.18–19. Southeast cooking and northeast worship are bounded historical comparisons. |
| Five elements | C06 remains UNVERIFIED for a fixed map; only conceptual symbolism and the existing source-supported cooking preference are described. |

The rules registry still owns any direction comparisons; the editorial migration does not alter statuses, release snapshots, source IDs, or applicable property scopes. No guarantees or harm predictions are used. The explicit requested building-code and structural, electrical and fire-safety distinction appears on the landing and each property page.

## QA

Executed the complete editorial SQL in local isolated PGlite against a fixture of the same `vastu_pages` columns and 20 bilingual target rows. All seven page pairs updated; all three source-page pairs appended contextual sections. Verified 11 Learn sections and nine diagram keys in each language. No external URL or `private invitation` language in the revised sections. Production migration and browser verification are part of the parent release workflow.
