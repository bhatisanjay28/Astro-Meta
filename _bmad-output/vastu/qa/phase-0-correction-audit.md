# Vastu correction and backend-only floor plan — Phase 0 audit

## Scope and evidence

Read-only inspection of the live English and Hindi checklist using desktop 1440px and mobile 360px, the current frontend/backend code, production Supabase catalog, rule revisions and active release. No application code, database data, production configuration or deployment was changed. The audit records existing research, including its limitations; it does not create or approve a new rule.

## Reproduction

Both `/vastu/tools/checklist/` and `/hi/vastu/tools/checklist/` responded HTTP 200. Each combination showed an identical list of 21 selectable entries in exactly the same order.

| Property | Scope | English count | Hindi count |
|---|---|---:|---:|
| Residential | Unit | 21 | 21 |
| Residential | Building | 21 | 21 |
| Industrial | Unit | 21 | 21 |
| Industrial | Building | 21 | 21 |
| Office and shop | Unit | 21 | 21 |
| Office and shop | Building | 21 | 21 |

The Residential-empty symptom did not reproduce. Industrial and Office show residential bedrooms; Residential and Office also show industrial utilities and equipment. Changing scope or property has no effect on the space selector.

The following inventory is the exact list offered for all 12 locale/property/scope combinations, in displayed order. Current customary directions are taken from the published `room-guide` editorial migration. R, I and O denote proposed residential, industrial and office/shop applicability. References are from the existing [rule research register](../research/rules-library.md) and [directional report research notes](../implementation/story-directional-visual-report.md). This is an audit, not new source verification. Only the classical kitchen and worship comparisons have two linked classical works in the active release. Current editorial customary recommendations lack per-entry structured school, independent source IDs and evidence status. UNSOURCED below means the direction preference is not yet established in the required independently sourced form; it may have a secondary research lead. Publication eligibility will be reviewed against the requested evidence standard.

| # | Existing EN label | Existing HI label | Current directions | Proposed type(s) | Evidence status and source lead |
|---:|---|---|---|---|---|
| 1 | Bedroom | शयनकक्ष | SW, S, W | R (rename Master bedroom) | DISPUTED R05; Agni Purāṇa historical S bedchamber, Bṛhat Saṃhitā SW utensils, AD India and Kush Architects modern SW. |
| 2 | Boiler | बॉयलर | SE | I | UNSOURCED I05; Panache Architect, Layered Vastu, ASCC presentation, classical cooking analogy only. |
| 3 | Children’s bedroom | बच्चों का शयनकक्ष | W, NW | R | DISPUTED R06; AD India and Kush Architects modern guides, classical bedchamber context differs. |
| 4 | Dining room | भोजन कक्ष | W, E, N | R | UNSOURCED as structured rule; Housing.com, Aparna and ArchiCrew guides are existing leads. |
| 5 | Entrance | प्रवेश द्वार | N, NE, E | R/I/O, distinct labels and context | DISPUTED R01/C04/C11; Bṛhat Saṃhitā 53.71–75, Garuḍa Purāṇa XLVI, Mānasāra 6, AD India and modern industrial sources. I02 and O01 UNSOURCED. |
| 6 | Finished goods storage | तैयार माल का भंडारण | NW, W, N | I | UNSOURCED I07; Panache, Layered Vastu and ASCC leads, classical granary analogy does not establish modern warehouse rule. |
| 7 | Generator | जनरेटर | SE | I | UNSOURCED I09; Panache, Layered Vastu and ASCC; classical cooking analogy only. |
| 8 | Guest bedroom | अतिथि कक्ष | NW, W | R | UNSOURCED as structured rule; AD India and Kush Architects modern residential leads. |
| 9 | Kitchen | रसोई | SE, NW | R | VERIFIED R03 for SE (Bṛhat Saṃhitā 53.118 and Agni Purāṇa 106.18); DISPUTED R04 for NW alternative; AD India modern practice. |
| 10 | Living room | बैठक | N, NE, E | R | UNSOURCED R02; AD India, Housing.com and Kush Architects modern leads. |
| 11 | Machinery | मशीनें | SW, S, W | I | UNSOURCED I04; Panache, Layered Vastu and ASCC modern sources. |
| 12 | Meeting room | बैठक कक्ष | NW, W | O | UNSOURCED O06; AppliedVastu, Namieta Modi and Layered Vastu modern sources. |
| 13 | Owner’s cabin | संचालक का कक्ष | SW, W | O | UNSOURCED O03; AppliedVastu, Namieta Modi and Layered Vastu modern sources. |
| 14 | Raw material storage | कच्चे माल का भंडारण | SW, W, S | I | DISPUTED contemporary raw-stock placements (ASCC slides conflict); Panache and Layered Vastu leads; I06 UNSOURCED in original library. |
| 15 | Reception | स्वागत कक्ष | NE, N, E | O | UNSOURCED O02; AppliedVastu, Namieta Modi and Layered Vastu. |
| 16 | Staircase | सीढ़ियाँ | S, SW, W | R; O placeholder | UNSOURCED R09/O10; Aparna, Housing.com and ArchiCrew modern residential leads, commercial applicability needs sourcing. |
| 17 | Storage | भंडारण | SW, W, NW | R; O stockroom placeholder | DISPUTED R13; Bṛhat Saṃhitā 53.118 utensils SW/granary NW, Agni Purāṇa 106.19 and Garuḍa Purāṇa XLVI have N general store; R14 VERIFIED historical grain-only. |
| 18 | Study room | अध्ययन कक्ष | NE, N, E, W | R | DISPUTED modern locations; Housing.com, Aparna and ArchiCrew leads; no structured rule yet. |
| 19 | Washroom | शौचालय | NW, W, S | R; I/O placeholders | UNSOURCED R08/O08 and I11 welfare context; AD India modern bathroom guidance. |
| 20 | Workstations | कार्य डेस्क | N, E, NE | O | UNSOURCED per-area; office practice AppliedVastu, Namieta Modi and Layered Vastu. Facing and location are separate. |
| 21 | Worship space | पूजा स्थान | NE, E | R | VERIFIED R07 for NE (Bṛhat Saṃhitā 53.118 and Agni Purāṇa 106.19); east is a modern alternative (AD India), not a verified classical placement. |

## Root causes

- `frontend/src/components/pages/VastuPage.astro` lines 90–96 constructs property, scope and room selects independently. All rooms are generated from `catalog.space_types.map(...)`. No property-specific or scope-specific list exists.
- `backend/src/routes/v1/vastu.ts` lines 137–150 returns enabled `vastu_property_types` and `vastu_space_types` separately. The `vastu_space_types` table has no association with property/scope. The catalog is a flat list.
- `backend/src/engine/vastu.ts` lines 252–296 validates the property and space against separate release-wide arrays. It does not validate a property/space pair. This means an API caller can also submit mismatched combinations.
- The guidance lookup is keyed only on `space_type` and runs for every property. The public guide is a single array of 21 bilingual sections, with directions, basis and remedy. It lacks machine-readable property eligibility, per-rule references, distinct school records and status. The evaluation of customary preferences therefore applies across all property types.
- The checklist submits compass8 for every room, and the custom comparison recalculates the bearing in compass8 regardless of the incoming direction model (engine near line 393). The Direction finder separately supports 8 and 16 sectors. Scope only bypasses comparisons for plot, with generic Unit/Building labels in the UI.
- The published boiler, machinery, generator and stock remedies use office/admin wording intended as symbolic alternatives. They require property-appropriate phrasing, consistent with the original safe operational scope.

## Full rule revision inventory

Live database totals: 54 draft revisions. 10 VERIFIED (8 educational, 2 evaluation), 9 DISPUTED educational, 35 UNVERIFIED educational. Only R03 and R07 have two `source_ids` each; the other 52 have zero structured source IDs. The active owner-delegated snapshot `directional-guide-2` includes those two classical comparisons; 21 customary recommendations are stored separately in the public guide. Draft labels alone do not constitute approval or eligibility for publication. The rule-library document contains the source/locator and contextual qualification for every candidate; this table reconciles the live statuses with that research. Proposed UNSOURCED corresponds to current UNVERIFIED unless independent evidence is later established.

Source key: B = Bṛhat Saṃhitā chapter 53; A = Agni Purāṇa chapter 106; G = Garuḍa Purāṇa chapter XLVI; M = Mānasāra (chapter number appended); P/S = secondary Purāṇa/Samarāṅgaṇa research; N = NOAA measurement reference; contemporary sources are recorded in the existing rule and directional report research. See [research source register](../research/research-report.md) for edition and links. All source links remain in internal project documentation.

| ID | Applicability / subject | Existing source or research lead | Live evidence |
|---|---|---|---|
| C01 | All / grids | B 42–55, G XLVI, M7 | VERIFIED |
| C02 | All / Brahmasthan | B 46–47,55, M7, G XLVI | VERIFIED |
| C03 | All / perimeter | B 42–45,71–75; G XLVI, M7 | VERIFIED |
| C04 | All / entrance padas | B 71–75, G XLVI, M7 variants | DISPUTED |
| C05 | All / 16-zone interpretation | Modern MahaVastu publication | UNVERIFIED |
| C06 | All / element map | B118/A18–19 partial only, benchmark diagrams | UNVERIFIED |
| C07 | All / plot shape | M4.2–3, B115 | VERIFIED limited |
| C08 | All / plot slope | B116 vs M4.2–3 | DISPUTED |
| C09 | All / road position | B76–78, M4.27, S | VERIFIED topic |
| C10 | All / direction measurement | M6.29–47, B42, N | VERIFIED topic |
| C11 | All / facing | B71–75, M6.87–90, G XLVI | DISPUTED |
| C12 | All / centre must be empty | B46–47,78, M7; universal rule absent | UNVERIFIED |
| C13 | All / birth data | G XLVI ambiguous passage, B71–75 | UNVERIFIED |
| C14 | All / construction rite | B98–99, G XLVI, M6.117–120 | VERIFIED tradition |
| R01 | R / entrance | C03,C04,C11 | DISPUTED |
| R02 | R / living | Housing.com, Vastu16 | UNVERIFIED |
| R03 | R / cooking | B118, A18 | VERIFIED, active |
| R04 | R / kitchen alternatives | B118,A18, P and Mānasāra locator | DISPUTED |
| R05 | R / main bedroom | B118 utensils, A18 bedchamber, modern guides | DISPUTED |
| R06 | R / child bedroom | A18 generic, modern guides | DISPUTED |
| R07 | R / worship | B118, A19 | VERIFIED, active |
| R08 | R / washroom | B119 water, G XLVI, Vastu16 | UNVERIFIED |
| R09 | R / stairs | Contemporary guides, no primary placement | UNVERIFIED |
| R10 | R / overhead tank | B119 water bodies, modern conventions | UNVERIFIED |
| R11 | R / borewell | B119, G XLVI differing contexts | UNVERIFIED |
| R12 | R / balcony | B20–21 verandah analogy | UNVERIFIED |
| R13 | R / store | B118, A19, G XLVI generic store | DISPUTED |
| R14 | R / granary | B118,A19 | VERIFIED historical only |
| R15 | R / plot | C07–C09, B,M4 incl slope disagreement | DISPUTED (live broader row) |
| R16 | R / flat versus house | Classical scope mismatch | UNVERIFIED |
| I01 | I / plot | B115,M4.2–3 classical only | UNVERIFIED |
| I02 | I / gate | B71–75,A2–3 analogues | UNVERIFIED |
| I03 | I / administration | A11 historic officials | UNVERIFIED |
| I04 | I / heavy machinery | A6 historic smith district | UNVERIFIED |
| I05 | I / boiler | A6,A18,B118 analogues | UNVERIFIED |
| I06 | I / raw material | B118 household storage analogy | UNVERIFIED |
| I07 | I / finished stock | B118,A19 granary analogy | UNVERIFIED |
| I08 | I / water and effluent | B119 water body, no effluent | UNVERIFIED |
| I09 | I / generator/transformer | B/A cooking analogy | UNVERIFIED |
| I10 | I / parking/security | No comparable primary rule | UNVERIFIED |
| I11 | I / worker areas | A historical occupation allocations | UNVERIFIED |
| I12 | I / expansion | B/M4 site planning, no modern equivalent | UNVERIFIED |
| O01 | O / entrance | C04,C11 analogy | UNVERIFIED |
| O02 | O / reception | Modern sources only | UNVERIFIED |
| O03 | O / owner cabin | A11 context, modern practice | UNVERIFIED |
| O04 | O / cash/accounts | A18 treasury E, B118 NW; modern applicability unclear | UNVERIFIED (disputed analogues) |
| O05 | O / sales | A9 mercantile locality analogy | UNVERIFIED |
| O06 | O / meeting | Modern sources only | UNVERIFIED |
| O07 | O / pantry | B118,A18 cooking analogy | UNVERIFIED |
| O08 | O / washrooms | R08 analogy | UNVERIFIED |
| O09 | O / server room | No historical equivalent | UNVERIFIED |
| O10 | O / staircase | R09 analogy | UNVERIFIED |
| O11 | O / shop counter | A9 merchant locality analogy | UNVERIFIED |
| O12 | O / showroom display | Modern sources only | UNVERIFIED |

## Proposed corrections (pending owner approval)

1. Introduce a backend property/scope-to-area association with bilingual labels and versioned per-property rule, remedy, school, allowed sectors, source and evidence information. Preserve existing IDs where appropriate; use `UNSOURCED` for entries requiring new evidence. Reject mismatched property/area pairs in backend validation. Keep admin editing and publication provenance explicit.
2. Residential list: main entrance, living room, kitchen, dining, master bedroom, children's bedroom, guest bedroom, worship, study, store, washroom and stairs. Add balcony, water tank/borewell, parking and Brahmasthan/centre as areas with **needs sourced rule**; centre geometry and classical educational information can be shown without a directional preference. Industrial list: gate, administration, boiler, generator, machinery, raw materials, finished goods, dispatch; missing or separately unverified water/effluent, transformer/electrical room, loading bay, security, parking, worker washrooms and canteen require sourced rules. Office/shop list: entrance, reception, owner cabin, workstations, meeting; cash/accounts, server room, pantry, washrooms, display, stockroom and staircase require sourced rules. Industrial dispatch can use the existing stock-flow contextual guidance before a distinct rule is verified. The existing office workplace wording may inform administrative-area guidance, but a factory-specific direction requires a source. No automatic directional verdict for unsourced items.
3. Scope: flat/unit and whole building for residential apartments; whole property for house/villa/plot. Industrial and office/shop distinguish whole site and one building/floor. Hide scope when only one valid choice applies. Implement 8/16-sector geometry consistently; represent currently verified eight-sector rules by their documented angular intervals rather than inventing 16-zone prescriptions. Add regression matrices for six combinations, both locales and inappropriate API inputs.
4. Phase 2–4: adjust configured menu, breadcrumbs, Vastu-specific footer/branding and bilingual links; split area guide by property; preserve source pages and original diagrams; add measurement instructions, optional known compass direction, compatible phone compass with manual input fallback, carry measurement to checklist, persist non-sensitive form entries and print report. Content-writing agent and source review occur after approval as specified. No new Vastu rule is released before source review.
5. Phase 5: structured subtype, preferred language, city picker, entrance facing, size, purpose and consultation mode. Add an explicitly consented direct secure plan upload tied to an enquiry and shown in staff inbox. Reuse private storage, existing MIME/size checks, quarantine/scanner and deletion flow. No external AI service or model integration.
6. Uploaded-floor-plan workflow: user selects the property boundary and north reference; mark labelled room rectangles/polygons or centres directly on the plan. The backend validates shape, calculates each centroid and angular direction from the property centre, and evaluates only applicable sourced rules and practical guidance. The frontend renders an overlay over the original image with the user's marked boundaries, colours, recommendations and remedies in English or Hindi. The image alone cannot reliably establish a room's identity, usable centre or north; ask users to confirm those inputs. Optional deterministic line/rectangle detection may offer candidates, never silently assign room labels or directions. Unmapped/unsourced or complex areas are passed to staff with the enquiry for consultation. Do not send plans to third-party AI. Keep the actual plan and annotations private and require deletion controls.
7. Phase 6: run backend tests, local database migration verification, full bilingual responsive browser matrix at 360/768/1024/1440px, admin enquiry/upload and retention/quarantine tests, SEO/link check, then production rollout and smoke tests as authorized after the Phase 0 approval.

**Approval gate:** Phase 0 complete. This report is the only new artifact. Implementation begins after owner approval of the proposed fixes, per the attached brief.
