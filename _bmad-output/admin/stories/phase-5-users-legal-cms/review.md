# BMAD story review — phase-5-users-legal-cms (2026-11-28)

Manual lenses per DECISIONS.md (BMAD files lost; process runs manually).

## Bob (product)
- Brief coverage: (1) direct create ✓, invite flow preserved side-by-side ✓, first-login
  password set ✓ with "updated password securely saved in the database for future logins"
  satisfied by Supabase Auth hashing via `PUT /auth/v1/user` (backend never touches
  plaintext). (2) Full edit ✓ (role + email + display_name + existing activate/deactivate).
  (3) All five Trust & Legal docs, EN+HI ✓; chrome stays repo-only (accepted, D-C).
- **B1 [accepted]** Brief says users "should be able to" reset at first login — the design
  *forces* it (403 gate until changed). Stronger than the brief and matches the security
  ground rule; intentional.
- **B2 [accepted]** Temp password cannot be re-displayed after the dialog closes. One-time
  by design (D-A); regeneration for existing users is an explicit deferral.

## Winston (arch)
- Enforcement point reuses `resolveAdmin`'s per-request admin_users read — no new auth
  path; the flag gate is server-side on `/admin/*` (hide-buttons-only avoided).
- **W1 [amendment A3]** Detection contract: `/admin/me` itself will 403 with
  `password_change_required` while flagged, so `requireSession()` must branch on the 403
  body's `error.code` (not only on absence of token). Pinned as implementation contract.
- **W2 [accepted]** `/auth/change-password` is reachable by any authenticated Supabase
  account, but it only ever changes the CALLER's own password — self-service by nature;
  actor is audited.
- **W3 [accepted]** Temp password transits only over HTTPS on a super_admin-only route in
  a single 201 body; never persisted, logged, or audited. Same exposure class as the
  proven `setup-first-admin.ts` script output.
- **W4 [amendment A1]** Email PATCH ordering (auth identity FIRST, row second): if the
  auth PUT succeeds but the admin_users sync fails, respond 500 with an explicit
  "auth email updated but admin row sync failed — retry the PATCH" message rather than a
  generic error, mirroring the ban-sync observability precedent (users.ts:262-268).
- **W5 [verified]** blocks PUT merge is TOP-LEVEL spread (`{...prevPayload, ...incoming}`,
  blocks.ts:133) — a full LegalDoc save replaces `sections` wholesale, so section removal
  works; no deep-merge resurrection risk.
- **W6 [amendment A2]** Legal PUT/DELETE pings the deploy hook unconditionally (no
  payload change-detection) — identical-content saves cost one extra rebuild. Accepted
  simplification; matches watchdog behavior, keeps blocks.ts diff minimal.
- No migration needed for the CMS (content_blocks policies from 0004 already fit) —
  migration 0020 carries only the flag column. Correct and minimal.

## Quinn (QA)
- ACs are testable; P0 pins map 1:1 to the new/extended bun suites.
- **Q1 [folded]** change-password test must assert the flag-clearing service-role PATCH
  targets `admin_users?user_id=eq.<decoded sub>` — not just that some PATCH happened.
- **Q2 [folded]** Live verification has no user DELETE — throwaway test user ends the run
  DEACTIVATED (ban) and is recorded in qa.md as deliberate residue, or deleted manually
  via Supabase dashboard by owner preference.
- **Q3 [folded]** Re-run `qa/dist-sweep.mjs` before push: the temp-password dialog copy
  ships to dist inside the admin page bundle (noindexed surface — expected, but the gate
  run is still required by S19/S24 discipline).
- No automated admin-login e2e exists by convention (phase-1/closeout precedent) — manual
  live verification with `qa/evidence/phase-5/` screenshots is the accepted standard.

## Verdict: APPROVED — 3 amendments baked into scope
A1 explicit 500 message on admin-row email-sync failure · A2 unconditional hook ping on
legal.* writes (documented) · A3 requireSession branches on the 403 `error.code` from
/admin/me. Implementation may start.
