# Vastu self-service follow-up

Owner direction, 20 December 2026. Remove expert availability from the public experience, let staff work incoming requests through the backend, expand guidance for all property categories and keep source explanations within Vyotish. The Griha Pravesh link opens the finder with that event selected.

## Acceptance criteria

- Bilingual Vastu source pages contain original explanations of the Bṛhat Saṃhitā, Mānasāra and Agni Purāṇa, with internal links from the traditional section and results.
- All twelve catalog space types have bilingual practical prompts. The checklist accepts all three property categories, returns direction measurements when present and room guidance even when a bearing is absent.
- The educational comparison release contains only the two corroborated residential preferences, records owner-delegated textual provenance and does not assign a reviewer identity.
- Plan intake requires an active assigned inbox writer and a fresh scanner heartbeat. Existing invitation, consent, quarantine and access controls apply.
- The Muhurat query parameter is validated against the available native select options. Ordinary visits retain the existing default.

## Research

- [Bṛhat Saṃhitā, chapter 53, Iyer translation](https://www.wisdomlib.org/hinduism/book/brihat-samhita/d/doc229297.html), verse 118, and [GRETIL Sanskrit edition](https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_varAhamihira-bRhatsaMhitA.htm), 52.116. Historical placement of cooking and worship spaces.
- [Agni Purāṇa 106.18–19](https://www.wisdomlib.org/hinduism/book/the-agni-purana/d/doc1083336.html) and [Sanskrit edition](https://www.wisdomlib.org/hinduism/book/agni-purana-sanskrit/d/doc1230102.html). Corroborating historical context.
- [Mānasāra chapter 7](https://www.wisdomlib.org/hinduism/book/manasara-english-translation/d/doc421053.html), Acharya translation, describes the range of square ground plans, including 64 and 81 subdivisions.

Practical prompts are original observational guidance. No direction classifications are assigned to rooms without the two-text corroboration or to modern industrial and commercial uses from historical examples.

## Implementation and review

Frontend instructions in `frontend/AGENTS.md` and Modern Web Guidance `forms` and `accessibility` were consulted. Native selects, labeled controls, fieldsets, responsive layout and the existing live result region are retained. The event parameter is validated against native options. Supabase page content remains backend-owned (D3/D12).

Production migration was exercised in isolated PostgreSQL WASM, with a valid two-rule release and twenty-two published bilingual records. A pre-change export of the affected page, release and pointer data is stored privately under the user's local application data. After migration, production queries confirmed 22 published records, no external URLs or expert-pending language in their sections, two active comparisons, honest owner-delegated provenance and all six existing consultations preserved. Backend Vastu tests passed (15/15), TypeScript passed, and Astro check reported zero errors or warnings.

Full backend regression passed 1,016 tests. Backend and frontend lint passed after format corrections (frontend retains pre-existing warnings). Production API checks covered all twelve spaces for each of residential, industrial and office in both languages, with room guidance present in all 72 findings. The scanner heartbeat is current. Live desktop English and mobile Hindi browser checks passed for the four new guides, internal references, all seven existing informational pages, measured kitchen comparison and guide links, unknown-direction bedroom guidance, Griha Pravesh event preselection and the unchanged ordinary Muhurat default. The backend main revision is `4cdca6f522b9f1832beaaa7925dbff2cb1e9c412` and frontend main is `7a3a7cbec6e13f0e7d13acf9c90791eac30afab2`.
