# Winston & John — Vastu product architecture
19 December 2026 · BMAD Step 2 · owner delegated progression

## Architecture decision

Use the existing Astro 5 bilingual thin frontend, Hono v1 service on Cloudflare Workers, Supabase PostgreSQL and private Storage. D3/D4/D11/D12/D15/D18/D19 remain applicable. No frontend Supabase credentials, direct database operations or RPC. No new external AI service. Keep rule decisions in versioned data and execute a deterministic allowlisted predicate evaluator in the backend. The frontend renders source-cited content and results from API. Navigation is the existing configuration exception. Open JSONB documents contain bounded typed representations, not executable scripts.

Separate two concepts: evidence status (VERIFIED, DISPUTED, UNVERIFIED) and editorial status (draft, in_review, approved, published, retired). Owner accepted research and delegated stage decisions. Expert Sanskrit/translation review remains a publication requirement. Initial engineering previews use draft rules clearly labelled; unsupported industrial and office prescriptions cannot become automatic findings. Direction geometry is independent of traditional judgment. Research reference IDs C01–O12 are stable.

## Component boundaries

- Supabase: taxonomy, sources, draft rules and immutable releases, bilingual text, report template versions, consultation extension, private plans, reviews and future order records. RLS on every table; service role through existing backend only.
- Backend: validation, rule-release retrieval, geometry, evaluation, report assembly, public content, inquiry handling, role validation, scoped access, signed file access and audit.
- Frontend: static localized Astro pages for stable routes, existing mega-menu configuration and shell; form islands invoke public API and render only returned findings. Build-time data from API following existing content pattern; runtime analysis no public cache for user inputs.
- Existing consultation and inbox: retain primary request row in consultation_requests, one-to-one structured Vastu attributes; never create a separate parallel inbox. Use existing assignee, statuses, notes, notifications and rate-limit/Turnstile pattern. Store property category/city/language and explicit consent; no birth details by default. Directory specialisation remains existing astrologer specialization field after verification, with additional per-service expert eligibility verified by admin.
- Existing admin: new routes and capability matrix for rules, releases and expert review; follow admin-auth, role checks, scoped detail, PII masking and audit patterns. Existing admin operations audit metadata only; sensitive contents excluded.
- Muhurat: reuse /muhurat/#finder-h. Existing backend event is griha_pravesh. Existing property event is explicitly property purchase; do not relabel it Bhoomi Pujan without independently researched event semantics.
- Paid reports: data and contracts support orders, invoices and immutable purchase snapshots. Launch inquiry-only until actual payment provider webhook integration, expert staffing and published service terms available.
- Rule release updates do not require code changes where supported predicates are enough. Adding fundamentally new algorithms such as polygon extraction or new geometrical models requires separately reviewed engine capability, schema version and tests.

## Reporting

Each report references exact rule release ID and template version ID, evaluator version, locale, UTC timestamp, normalized input and a typed immutable array of findings. Findings carry rule ID/revision, source citations, scope, direction/candidates, evidence status, result state and bilingual text resolved from release. No aggregate compliance score. Render accessible HTML printable report using CSS print and versioned section data; later backend-generated PDF uses same section IDs and text, embedding Hindi fonts. Exclude private plan from public report; authenticated report access uses subject-scoped token/capability. Re-render translations from release, preserving what was delivered. Saved report PDFs store private objects and content hash; never overwrite an issued report.

## Data flow

1. Public GET fetches approved release metadata and bilingual content. API can return a fail-soft unavailable state when database/release unavailable.
2. User enters bearing or confirms room categories and manually selected directions. Backend validates, normalizes, computes candidate sectors, matches active published rule release. No input storage for anonymous check. Return explicit unknowns with coverage.
3. Consultation form posts existing endpoint with structured Vastu extension and consent. Backend validates property fields and routes it through existing assignment policy, excluding unqualified experts when Vastu-specific workflow enabled.
4. Optional plan upload uses single-use invitation tied to the existing request, scoped to approved size/type/hash; storage private. Expert reviews assigned cases only and records review state, findings, and approved report references.
5. Admin composes bilingual rule revision, selects source IDs and bounded predicates. Submission freezes review snapshot; approval by separate authorized reviewer; publish single immutable release using optimistic concurrency and atomic single-row pointer update. Previous reports retain prior release/template IDs.

## Constraints and alternatives

A giant free-text rules array in code or browser would violate D12 and make source changes require deployment. Arbitrary JSON logic or user-authored expressions would create unsafe behavior and make testing difficult. Bounded declarative predicates support data updates safely. Classify room location independently of facing, preserve measurement uncertainty and multiple spatial scopes. Keep modern safety guidance as separate informational text; no scoring.

Cloudflare: limit request payload and number of rooms, bounded loops, cached public versioned metadata and rules, request-specific results no-store, timed Supabase requests, fail closed if credentials or publication unavailable. Use immutable release snapshot in one database row to avoid partial multi-table release under REST-only access. Avoid long PDF or scan processes in request isolate; use authenticated asynchronous backend jobs only after capability/resource verification. Supabase bucket and restrictive policies, clean or reject orphaned objects via scheduled Bun workflow compatible with D2 operational decisions.

## Dependencies and acceptance

Phase 1 schema, admin authoring, state transitions and audit before public reader. Phase 2 deterministic engine and fixtures across every approved rule; no auto industrial/office advice. Phase 3 localized pages and tools; phase 4 existing navigation/enquiry/private storage/expert workflow; phase 5 SEO/analytics and QA. Every new route uses existing app shell, localized labels and canonical trailing slash. No production change until build and deployment gate is satisfied; delegated stage progression does not automatically authorize a production migration without a verified backup and safe rollout.
