# Story V1–V2 — local Vastu foundation and neutral geometry

## Acceptance criteria
- Additive backend-owned Supabase migration, RLS and no public policies. Draft evidence remains unpublished; active release can be absent.
- Immutable snapshot structure for releases, source and rule revision provenance; author-reviewer separation for publication. Establish report schema and request metadata without mutating existing rows.
- Deterministic geometry with manual true/magnetic reference, normalized wrap and uncertainty; classify 8/16 sectors; do not claim a Vastu outcome.
- Bounded evaluate input, approved immutable rule release only, neutral findings and unknowns. No data stored for free evaluation. Include citations and rule revision.
- Backend v1 API integrates existing Hono error envelope, timeouts and rate limit. No browser change until source review/DB integration enables destination links.
- Bun unit tests and typecheck, lint scoped new files, full regression after edits.

## Implementation notes
This local phase is the prerequisite for public pages. No production Supabase migration nor deployment from this story. Vastu frontend design follows frontend/AGENTS.md and pinned Modern Web Guidance; no browser-facing change in this implementation story.

## Implementation continuation and review

- V1: three additive migrations, draft sources and 54 rule candidates, RLS, private plan bucket, revision and release review, role-gated administration.
- V2: bounded true/magnetic bearing conversion and 8/16-zone uncertainty, residential checklist evaluation against a pinned approved release, source references and versioned web report. No production release seeded.
- V3: English/Hindi landing, three categories, tools, learning and consultation pages with unpublished-data fallback.
- V4: six-group Vastu navigation and active state, responsive drawer and desktop panel, structured enquiry, expert eligibility/assignment, review and report issuance. One-time private upload invitation and quarantine are disabled by default pending scanner setup.
- V5: conditional sitemap and indexability, QA fixtures and regression checks. The production migration, source review and rollout are pending.
- V6: geometric plan overlay, source-specific 32-pada mapping, server-generated PDF, payments, invoice issuance and live site-visit scheduling remain later milestones under the approved phased recommendation.

The original V1–V2 story described the initial backend foundation. The implementation now also includes the later local frontend and admin stories under the owner's sequential approval. Acceptance evidence is in [QA and release review](../qa/review.md).
