# Quinn — Vastu implementation QA and release review

## Scope and results

Local V1–V5 implementation uses the approved phased research recommendation. The test fixture uses explicitly synthetic approvals and a synthetic release solely to exercise public views. The project has neither an approved production rule release nor a deployed Vastu migration.

| Check | Result |
|---|---|
| Backend Bun typecheck | Passed |
| Full Bun regression | 1,012 passed, 0 failed, 62 files |
| Scoped backend Biome | Passed after formatting the retention script and modified files |
| Astro typecheck | 220 files, 0 errors, 0 warnings, 7 existing hints |
| PGlite migration smoke test | All three migrations ran against minimal local existing-schema fixtures; 54 draft rules, 18 RLS tables, no active release, private bucket |
| Chrome automated integration | 47/47 passed |
| Responsive header | Desktop 1440px English/Hindi; drawer 1280px, 1024px and 360px; six groups, active link, escape, main tab navigation, no measured horizontal overflow |
| Public route rendering | Nine English and nine Hindi pages loaded with synthetic approved data |
| Geometry, report and enquiry | True bearing, boundary uncertainty, assessed/unassessed Hindi checklist, two source links, template version, structured industrial enquiry and no birth data |
| Upload intake | Unit-level magic, size, permission and quarantine/replay tests; browser route without invite hides form |
| Accessibility | Scoped axe WCAG 2.x AA direction page check passed; keyboard/menu checks passed |
| Build / SEO | Fixture-backed Cloudflare build succeeded; first SEO gate revealed 48 new title/description failures. Added distinct bilingual metadata; rebuilt successfully. SEO gate passed: 263 HTML pages scanned, 404 sitemap URLs, 0 failures, 137 short-description warnings including 9 new Hindi descriptions. |

Reproduction: run qa/vastu-local-fixture.ts with VASTU_PGLITE_MODULE pointing to the installed PGlite module. Run the frontend with PUBLIC_API_BASE_URL=http://127.0.0.1:3199 and PUBLIC_VASTU_ENABLED=true on port 4332, then run bun qa/e2e-vastu.mjs from the meta repository. The fixture runs locally and contains no customer records. Use bun run typecheck and bun test in backend, and bun run check, bun run build, bun run check:seo in frontend.

Screenshots: [Desktop navigation](desktop-megamenu.png) and [Hindi mobile drawer](mobile-hindi-menu.png).

## Review and outstanding release prerequisites

- Source evidence: 54 candidate rules, of which research identified 10 with two textual sources, 9 disputed and 35 unverified. All seeded rules and pages remain drafts, and only two scoped residential candidate predicates are currently eligible for automated publication after independent review. No automated industrial or office placement recommendation. Original source expert attestation remains pending.
- Database: local SQL fixture validates schema execution and RLS enablement but does not reproduce actual Supabase roles, storage service or the complete production migration ledger. Verify backup/restoration and actual staging policies before migration.
- Administration: role/anonymous endpoint checks and publication constraints exercised locally. Full authenticated, multi-user staging workflow, eligibility assignment, report issuance and audit trail verification remain pending.
- Upload: private bucket and one-use invitation flow are implemented; real scanner, quarantine enforcement on actual Storage, signed download and deletion/retention operations require staging verification. VASTU_UPLOADS_ENABLED defaults off. Schedule the dry-run-first retention process after configuration.
- Tools and reporting: current free report is cited web/print output; geometry is manually entered. Plan overlay, exact 32-pada model, server PDF files and payments are deferred scope. Industrial and office enquiries are supported with human review and no automatic placement rules.
- Content: original bilingual sample pages and style guide are present. Full expert review, publication and exhaustive competitor text similarity checking remain pending.
- SEO: existing sitemap integration adds published EN/HI pairs only when enabled. Real staging content and production indexing need verification. No production analytics or device-wide performance/sign-off claim.
- No production database, Cloudflare or website deployment was performed. Frontend PUBLIC_VASTU_ENABLED defaults off, and no live rule release has been activated.

## Ownership and file inventory

Backend (codex/vastu-service, b651b7f):
- scripts/vastu-retention.ts
- src/app.ts
- src/engine/vastu.ts
- src/env.ts
- src/lib/inbox-notify.ts
- src/lib/rate-limit.ts
- src/lib/rbac.ts
- src/lib/vastu-upload.ts
- src/routes/v1/admin.ts
- src/routes/v1/admin/vastu.ts
- src/routes/v1/requests.ts
- src/routes/v1/vastu-upload.ts
- src/routes/v1/vastu.ts
- supabase/migrations/20261219190000_vastu_foundation.sql
- supabase/migrations/20261219190100_vastu_service_schema.sql
- supabase/migrations/20261219190200_vastu_private_bucket.sql
- test/vastu.test.ts

Frontend (codex/vastu-service, a781d03 and 01c21b0):
- src/components/BookingForm.astro
- src/components/Header.astro
- src/components/pages/VastuPage.astro
- src/components/pages/VastuUpload.astro
- src/data/navigation.ts
- src/layouts/Admin.astro
- src/lib/sitemap-entries.ts
- src/lib/vastu.ts
- src/pages/admin/vastu.astro
- src/pages/hi/vastu/[...path].astro
- src/pages/hi/vastu/index.astro
- src/pages/hi/vastu/upload.astro
- src/pages/vastu/[...path].astro
- src/pages/vastu/index.astro
- src/pages/vastu/upload.astro

Meta: BMAD research, architecture, content, design, implementation story, QA report and screenshots under _bmad-output/vastu; the QA fixture and browser runner under qa; epic roadmap under docs/plan/epics.md.

## Release follow-up — live preflight and local expert QA

The owner authorized production rollout, then explicitly selected skipping paid staging and keeping production migrations pending. No paid branch was created. Supabase project vyotish-dev (live project reference owgszyhxvyomxyxhoeed) is reachable and ACTIVE_HEALTHY. The read-only migration ledger and catalog inspection confirmed:

- Existing consultation schema contains assignee_id, updated_at, is_test, status and other required fields. One non-internal trigger exists. No Vastu tables, vastu_details column, or vastu-plans bucket exist yet.
- No Supabase development branches are present. The branch cost quoted by Supabase was USD 0.01344/hour; the owner declined this.
- The backup dashboard redirected to sign-in, so scheduled backup availability and restoration capability remain unverified. No production DDL, DML, or storage changes were performed.

Additional local verification:
- 1,013 backend tests passed across 62 files, full lint passed (177 files), and backend typecheck passed.
- Authenticated Hono contract: editor denied eligibility approval, self-credential approval blocked, assignment without property-type eligibility blocked, eligible assignment succeeds, unrelated booking manager cannot read or review the case, reviewer cannot self-approve even when holding the administrator capability, draft report issuance blocked, independent approval succeeds, stale revision rejected, no active release returns unavailable, issued report pins its release, duplicate issuance returns the existing report, authorized report read succeeds and unrelated report read is denied. Audit events verified in the synthetic REST fixture.
- PostgreSQL WASM role checks: both synthetic anonymous and authenticated roles were granted ordinary table privileges in the isolated fixture. RLS denied direct reads of all 18 Vastu tables and direct insert into the catalog. All three migrations still run successfully with 54 draft rules, no active release, private storage bucket.
- Backend follow-up commit: 3cbad81. No frontend source changes in this follow-up.

Production release remains pending until a verified backup/restore path and an isolated staging environment are available. Actual Supabase Auth/Storage expert integration and independent classical-source review remain outstanding. Upload and public navigation remain feature-gated. This follow-up does not publish synthetic approvals, enable uploads, or activate a production rule release.

## Free backup verification and remaining local QA — 20 December 2026

The connected Supabase account reports the Free plan. The [official backup documentation](https://supabase.com/docs/guides/platform/backups) describes scheduled daily backup access for paid plans and recommends logical exports for Free projects. No paid plan, branch, production restore, or migration was initiated.

A read-only encrypted logical snapshot was captured from public.consultation_requests at 2026-12-20 06:30:47 UTC. It contains all six rows and the table's 25 columns, constraints, indexes, trigger/function definitions, RLS/policy metadata and Vastu storage metadata. No Vastu bucket or objects existed. PostgreSQL encrypted the snapshot using the locally generated RSA OpenPGP public key with AES-256; the private key is protected using Windows current-user DPAPI. The plaintext data never entered Git or tool output.

The private backup and reproducible restore verifier are stored under the current Windows user's LocalAppData/Vyotish/VastuBackup directory. The [sanitized verification manifest](backup-verification-manifest.json) records the digest, exact migration checksums and result. The local PGlite restore reproduced all six rows value-for-value and reapplying all three hardened Vastu migrations preserved every row and left the new nullable field empty. The verified result also contains 54 draft rules, 18 RLS-enabled tables and a private bucket. The snapshot is a scoped affected-table backup, not a full project or off-site backup. Production Foreign-key relations, Auth/Storage services, triggers and recovery downtime were outside the isolated restore. A fresh verified backup is necessary immediately before a future production migration.

Live read-only security and health review:
- Supabase default table grants include direct privileges for anon, authenticated and service_role. Hardened the two pending schema migrations to explicitly revoke all direct public/anon/authenticated and excessive service-role permissions, then grant service-role CRUD only on the 18 new Vastu tables. Local role checks covered SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER and the independent RLS policy boundary.
- No storage.objects or storage.buckets policies existed in the live catalog, and the Vastu bucket has not been created. Actual signed URL, scanner and storage deletion operations remain unverified in hosted staging.
- Health advisor returned no findings. Security advisor reported existing mutable search paths, public pg_trgm, externally executable rls_auto_enable, leaked-password protection disabled, and RLS-without-policies information. Performance advisor reported existing foreign-key/index and policy findings. These concern the pre-existing schema and were not changed. References: [function search path](https://supabase.com/docs/guides/database/database-linter?lint=0011_function_search_path_mutable), [security-definer exposure](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable), [password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
- Final production catalog recheck: zero Vastu tables, zero vastu_details column, zero Vastu storage buckets, six consultations. No production schema or data mutation was performed.

| Local verification | Result |
|---|---|
| Encrypted snapshot recovery and digest | Passed |
| All three migrations against restored consultation rows | Passed, every prior value preserved |
| Supabase-style direct table grants and independent RLS | Passed all 18 tables |
| Full backend suite | 1,015 passed, zero failed, 62 files |
| Backend lint/typecheck | Passed |
| Rule publication contract | Unverified sources, role and stale activation rejected; valid synthetic release and pointer activation passed |
| Private plan contract | Quarantine, missing clean scan, expiry, unauthorized access denied; scoped signed URL, deletion failure, retry and idempotence passed |
| Public browser checks | 47/47 passed |
| Admin browser checks | 16/16 passed with synthetic admin, booking manager and editor roles |
| Astro typecheck | 220 files, zero errors or warnings, seven existing hints |
| Cloudflare build / SEO gate | Passed, 263 HTML pages, 404 sitemap URLs, zero SEO failures, 137 short-description warnings |

Admin UI fix (frontend 6b7ec97): hidden sections correspond to capabilities, restricted catalogue calls skipped for booking staff, case changes clear previous details, pending drafts, reports and links, stale asynchronous results guarded. Review used Modern Web Guidance forms and accessible-error-announcement. Browser reproduction: run the isolated fixture and Astro as described above, then bun qa/e2e-vastu-admin.mjs. Backend hardening and tests are committed in 31c35f5.

Remaining hosted QA and release prerequisites: a separately configured hosted environment, actual Supabase Auth/Storage behavior including trusted malware scanner and retention scheduling, and independent expert/source attestation. No paid resources or production migration are authorized in this follow-up.

## Production rollout — 20 December 2026

The owner explicitly authorized applying the production migrations and deploying Vastu code. All three migrations and backend/Cloudflare Pages deployments succeeded. The public publication and private upload gates remain off. See the [production rollout evidence](production-rollout.md) and [fresh backup verification](production-backup-verification-manifest.json). This supersedes the earlier pending-migrations status.
