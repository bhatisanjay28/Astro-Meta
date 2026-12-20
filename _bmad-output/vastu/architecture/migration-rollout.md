# Migration, rollout and BMAD delivery plan

No production DB changes during design. Repos are submodules, independent working changes and commits per owner. D8 production gate and backup before migration remain operational controls; user granted sequential BMAD phase approval, no publication without evidenced review.

| Phase / story | Changes | Acceptance |
|---|---|---|
| V1 Rule data and admin | Additive Supabase migration types/spaces/sources/revisions/releases/pointer, RLS, read/write API and admin draft/review/publish/audit. Seed source-backed candidates draft; no live active rule release before verified review. | SQL lint and database integration, draft hidden, independent reviewer and audit, optimistic concurrency, prior release pin. |
| V2 Evaluation and reporting | Backend deterministic geometry and predicate evaluator with schema validation, report templates, results and preview. | Boundary/unknown tests, source rule fixtures, no unsupported outputs, EN/HI, missing DB fails closed. |
| V3 Property pages and tools | Bilingual hub, residential, industrial, office, Learn and tools, reuse shell and public content routes. | At least one original reviewable page per section, every enabled finding cited, no placeholder or unsupported claims. |
| V4 Navigation and consultation | NAV_TABS, header responsive verification, request metadata extension, expertise scope and existing admin inbox. Private plan upload and expert workflow where operational security ready. | 360/1024/1440 keyboard/mobile and active state, booking validation, no PII leaks, isolation, upload state/size/MIME, deletion and permissions tests. |
| V5 SEO and release | Canonicals, sitemap, FAQ/service metadata, analytics, regression gates, delivery status | Build, lint, typecheck, QA, no broken links, script and SEO sweep, versioned docs, backup proof and deployment authorization before prod. |
| V6 Later milestone | PDF engine, plan polygons/pada geometry, payment/order and invoices, site visits | Same release template content, privacy review, price and expert operations configured, webhook signature/idempotency. |

## Additive order and rollback

1. Inspect current migration ledger and schema, ensure no branch divergence. Backup full affected tables, private Storage metadata and contents where relevant. Record project ref, timestamp, verified restoration procedure, migration checksums and environment. Do not expose service secrets.
2. Apply additive SQL to isolated/approved staging first using existing Supabase process. Verify RLS and schema, zero anonymous direct read/write. Draft seed with exact stable rule keys; repeat migration safely by version ledger. Preserve existing consultation rows, existing request payloads accepted unchanged.
3. Deploy backend reader with feature flag off/default no release. Validate GET/POST and admin permissions against staging. Existing public API remains available.
4. Publish approved content/evidence release and atomic pointer after expert review in staging; run report source fixtures. No production rule data set active without publication conditions.
5. Build frontend using staging backend, validate new EN/HI paths, header, booking, SEO. Preview locally. Ship backend and additive schema before frontend when production release approved.
6. Monitor API errors, upload orphan counts, associated requests, and privacy-safe analytics. If failure, withdraw navigation/disable public availability by existing feature mechanism, switch pointer to previous release if necessary, redeploy prior compatible frontend/backend artifact. Additive schema remains to preserve saved records; do not drop as routine rollback. Restore backup only under verified necessity and authorization.

## Risk controls and tests

High severity: unverified interpretation, unsafe structural advice, plan exposure, auth bypass, stale concurrent publication, partial payment/upload, misleading SEO, header overflow. Mitigations specified in data/API/engine/navigation docs and [Mary's risk register](../research/risk-register.md). Test RBAC matrix for author/reviewer/publisher/case handler and denied unknown roles, old requester compatibility, duplicate upload and expired token, storage authorization, source changes and rule release rollback. No external AI image interpretation or plan retail. Production lawyer/expert availability and reliable private-file scanning must be verified before respective features launch.

BMAD review per story: written acceptance criteria → implementation scoped to owning repo → code review with findings and fixes → Bun tests and frontend modern web guidance verification → small commits → Meta pin after complete epic. Record commands, actual results and outstanding gates. No fictitious smoke-test claims.
