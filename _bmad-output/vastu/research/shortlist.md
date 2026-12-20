# Vastu service — Mary (BMAD Analyst) benchmark shortlist

**Status:** Approved by owner (Step 1, first gate), 19 December 2026.
**Date:** 19 December 2026.

## Scope and existing project

The Vastu service covers residential, industrial, and office/shop properties, with bilingual navigation, education, tools and consultations. The project decisions and epic plan govern subsequent work, in particular D3, D8, D12 and the story-first BMAD workflow.

Initial read-only repository inspection identified these reuse points:

| Existing feature | Evidence and implication for later design |
|---|---|
| Mega menu | frontend/src/data/navigation.ts defines NAV_TABS; frontend/src/components/Header.astro renders desktop hover navigation, active states and mobile accordion. Desktop currently requires >=1280px plus fine hover pointer. At 1024px the drawer is expected; 1440px capacity with ten tabs needs design and testing. |
| Consultation and directory | frontend/src/pages/consultations/index.astro lists API-sourced astrologers and links to booking; backend/src/routes/v1/requests.ts serves the consultation request endpoint with optional astrologer selection. Existing Hindi routes and i18n support are available. |
| Admin and enquiries | frontend/src/pages/admin/inbox.astro and backend/src/routes/v1/admin/inbox.ts already support status and assignment, role-scoped access and attachments. Adaptation needs architecture review. |
| Muhurat | frontend/src/pages/muhurat/index.astro and backend/src/engine/muhurat-rules.ts support existing event finder, including griha_pravesh and property. Verify Bhoomi Pujan mapping before promising a dedicated link. |

Frontend instructions and vendored Modern Web Guidance skill have been read. This gate is research-only; selecting browser-specific guides will be necessary before later browser-facing design and implementation.

## Selection method

Candidates surfaced in topic-specific public searches for specialist consultations, industrial/office services, plan reports, compass applications, free calculators and architectural practices. Selection favours complementary research value, accessible product pages, stated practitioner backgrounds, depth of service/content, pricing visibility, and review availability. Search presence is directional evidence only; traffic rankings and independent credentials are not established. App-store observations are a snapshot and can change. Provider descriptions below are commercial claims requiring further verification.

## Proposed shortlist (11 platforms)

| Platform and public starting point | Category | Why selected / distinctive benchmark | Review or credential evidence to investigate |
|---|---|---|---|
| [Vastuplus](https://vastuplus.com/) | Indian specialist consultancy | Explicit home, corporate and factory consulting; annotated reports and remote/international work. | Named practitioner Nitien Parmar, experience and customer review summary displayed by provider; validate independently. |
| [MahaVastu](https://mahavastu.com/consultancy/meet-kb/) | Premium specialist, education | High-touch expert pathway, site survey, written report and follow-up; useful comparison with its [16-direction reference](https://mahavastu.com/wp-content/uploads/2022/10/MahaVastu-Deepawali22-Remedies-English_Generic_V2.pdf). | Named founder and paid advisory publicly described; credentials and outcome claims require independent examination. |
| [AppliedVastu](https://www.appliedvastu.com/appliedvastu-pdf/vastu-for-office/vastu-for-office-pdf.pdf) and [compass app](https://play.google.com/store/apps/details?hl=en_GB&id=com.appliedvastu.compass) | Consultancy and mobile compass | Public office report example and compass-assisted plan overlays across 16 sectors; strongest visible app-review signal in this search. | Play listing showed 4.8 stars, 37.6k reviews and 500k+ downloads. Examine critical reviews and practitioner credentials. |
| [Anant Vastu](https://www.anantvastu.com/) | Indian specialist consultancy | Remote and on-site consultation for homes, offices and factories; directional measurements and non-demolition positioning. | Founder Abhishek Khandelwal and experience are stated; corroborate qualifications and reviews. |
| [AstroShade](https://www.astroshade.com/vastu-check) | Productized reports | Explicit tiers and price variation by property category and floor count, annotated PDF and expert calls. | Check named expert credentials, service terms, delivery evidence, public reviews and privacy wording. |
| [Rituchakkra Vastu](https://rituchakkravastu.com/consultations/) | Specialist packages | Public comparison of video calls, written reports and on-site visits covering homes, commercial and factory sites; remedy upsell benchmark. | Review practitioner credentials, package booking terms and independent customer feedback. |
| [Vastu Buddy](https://vastubuddy.com/) | Free interactive web tool | User-tagged rooms, floor plan or directional wheel, scoring and instant feedback; no-account pathway advertised. | Check methodology, rule transparency, independent feedback and data handling. |
| [Vastu16](https://vastu16.com/check-vastu-online?from=blog) | Free plan checker | Advertises results under both eight-direction and 16-sector approaches, useful for studying disagreement between schools. | Verify public interaction, ownership, evidence and reviews. |
| [MakeMyHouse](https://www.makemyhouse.com/architectural-services) | Architectural services / home design | Architecture deliverables and Vastu-oriented design offered together; benchmark for separating plans, structural work and optional advice. | Validate architect registration/credentials, delivery scope and review evidence. |
| [Housing.com](https://housing.com/news/vastu-shastra-guide-for-first-time-homebuyers/) | Real-estate education | Extensive searchable Vastu guides by property and facing, with [Hindi coverage](https://housing.com/news/hi/category/%E0%A4%B5%E0%A4%BE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%81-hi/). Useful for bilingual SEO and content organization. | Named article authors, editorial sourcing and user feedback to examine; claims must undergo independent source verification. |
| [Draftlane](https://draftlane.in/) | Architectural practice | Bengaluru practice offering design reviews and packages integrating architecture, structure and Vastu, including international clients. | Examine architect qualifications, project portfolio, explicit scope of review and public feedback. |

Excluded references: astrotalk.com, astroarunpandit.org and panchangbodh.com.

## Approval and subsequent research

After owner approval of the shortlist, Mary will perform the full public-user journey and sample testing, competitor matrix, primary-source rule verification, product comparison, risks and launch recommendations. For every shortlisted platform, record public URLs, measurement conditions and limitations, required inputs, clicks and fields, outputs, charges where public, claims, mobile and language support. If a paid or authenticated step is inaccessible, record that limitation; use public sample deliverables where available. Use synthetic property inputs and avoid submitting personal information or paying for services.

The competitor platforms are benchmarks, not authority for classical Vastu rules. Every rule must be traced to independent sources, with separate verified, disputed and unverified statuses. No rule is approved at this shortlist gate.

**Owner decision:** Approved all eleven benchmarks; detailed research authorised.
