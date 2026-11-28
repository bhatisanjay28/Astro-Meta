# Changes — phase-5-users-legal-cms

## Database
- `backend/supabase/migrations/0020_admin_user_management.sql` — `admin_users.must_change_password boolean not null default false`. Applied live via Supabase MCP (project owgszyhxvyomxyxhoeed); local file created per gotcha.

## Backend (Astro-Backend repo folder `Astro-Meta/backend`)
- `src/lib/admin-auth.ts` — `AdminContext`/`AdminUserRow`/`resolveAdmin` carry `must_change_password`; `requireAdmin` answers 403 `password_change_required` for flagged accounts on every `/admin/*` route (server-side enforcement, not hide-buttons-only).
- `src/routes/v1/admin/users.ts` — NEW `POST /admin/users` (super_admin-only): server-generated 14-char temp password (ambiguous chars excluded, letter+digit guaranteed), Supabase auth admin-create (`email_confirm: true`, 422→409), `admin_users` insert with flag, audit `users.create` without password material, 201 returns the password ONCE. `GET` select adds the flag. `PATCH /:id` accepts `email` (format check, dup-check excluding target, auth identity PUT FIRST then row sync per review A1, unchanged email skips the auth call); self-guard extended (self may not change own email/role/is_active).
- `src/routes/v1/auth.ts` — NEW `POST /auth/change-password` (outside requireAdmin so the reset stays reachable): ≥12 chars letter+digit, `PUT /auth/v1/user` with the CALLER's own bearer (Supabase hashes/stores), then service-role clears `must_change_password`, audit `auth.password_change`.
- `src/routes/v1/admin/blocks.ts` — `legal.*` PUT and DELETE await `legalPing` (Pages deploy hook, source `legal_save` per review A2); other prefixes unchanged.
- `src/lib/deploy-hook.ts` — source union + body gain `legal_save`.
- `test/admin-phase5.test.ts` — NEW, 13 tests (direct create/validation/RBAC ×2, PATCH email ×4, change-password ×3, hook pings).
- `test/admin-rbac.test.ts` — default responder + AdminRow carry the flag; pinned "must_change_password gate" describe (flagged → 403 on /admin/users + /admin/me; settled → 200).

## Frontend (Astro-Frontend repo folder `Astro-Meta/frontend`)
- `src/scripts/admin/api.ts` — `requireSession()` branches on 403 `error.code === "password_change_required"` (review A3) → `/admin/first-login`; defensive `me.must_change_password` redirect; `must_change_password` in the me type.
- `src/pages/admin/first-login.astro` — NEW standalone noindex page: token check, new+confirm password (minlength 12), POST change-password with sessionStorage bearer, ok → clear session → `/admin/login?reason=password_set`; 401/403 → bounce with honest message.
- `src/pages/admin/login.astro` — reason handling gains `password_set`.
- `src/pages/admin/users.astro` — "Create user directly" card (email/name/role), one-time temp-password dialog (`#created-dlg`: readonly field, copy button, password cleared before close), Edit row action → dual-purpose dialog (display_name/email/role, self disables email+role, only changed fields sent), "first login pending" status pill.
- `src/lib/legal-content.ts` — NEW: `LEGAL_BLOCK_PREFIX`, `LEGAL_DOC_KEYS`, `parseLegalDoc` (fail-soft shape validator with size guards), `resolveLegalDoc` (DB override → in-repo dict, any failure → dict).
- `src/pages/{privacy,terms,refund,disclaimer}.astro` — build-time `resolveLegalDoc` merge (override wins, dict fallback); about.astro keeps `eyebrow`/`note` from the repo dict (chrome) while title/heading/intro/updated/sections come from the resolved doc.
- `src/pages/admin/legal.astro` — NEW: 5 docs × 2 langs matrix with "DB override" / "in-repo default" / invalid pills, Edit dialog (title/heading/intro/updated + sections repeater with paragraphs/bullets/note one-per-line textareas, size-limit validation), prefill from in-repo dicts injected at build time (`define:vars`), Reset-to-default DELETE behind `requireText` confirm, `blocks.write` affordance gating + read-only note, save/reset toasts state the ~1 min re-bake.
- `src/layouts/Admin.astro` — NAV entry "Trust & Legal" after Content blocks.

## Meta / process
- `_bmad-output/admin/stories/phase-5-users-legal-cms/` — story.md + review.md (pre-code), qa.md + changes.md (this file).

## Explicitly NOT changed
- No DELETE route for users (deactivation is the lifecycle); no admin-side password reset for existing users; contact page stays repo-only; LegalPage.astro untouched (content still backend-sanitized at save; `sanitizeDeep` preserves strong/em/a-href).
