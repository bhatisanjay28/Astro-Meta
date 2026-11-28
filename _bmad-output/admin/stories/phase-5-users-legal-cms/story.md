# Admin Phase 5 — Direct User Creation & Edit + Trust & Legal CMS (2026-11-28)

**Status:** ✅ SHIPPED & LIVE + authenticated e2e COMPLETE 2026-11-28 (owner consented
"push both"; owner then logged into the in-app browser for the e2e). Backend **b06eb6d**
CI-deployed + live-probed (change-password 400; /admin/users 401; legal.* blocks 200-empty;
must_change_password column live via MCP). Frontend **ee9aa22** on vyotish.com
(/admin/legal 200 + nav entry, /admin/first-login 200, /privacy serves in-repo fallback).
Gates: 613/613 backend, lint/typecheck clean, dist-sweep CLEAN, qa/changes written,
pre-commit review fixes (R1 rate-limit, R2 doc). Meta **afffb9a**.
Live e2e (10/10 steps, owner creds via in-app browser, throwaway user deactivated):
create → one-time temp-password dialog → "first login pending" badge → Edit dialog
display_name save → legal Privacy EN override LIVE on /privacy after ~80 s re-bake →
Reset → fallback restored → temp-password login FORCED to /admin/first-login → new
password set → password_set bounce → re-login OK → deactivate (session dead).
One finding: #ro-note read-only note rendered for everyone (`.sub` author rule defeats
`hidden`) — cosmetic, fixed in legal.astro (`#ro-note[hidden]{display:none}`) and PUSHED
as frontend **024f0cb** (owner consented; ee9aa22..024f0cb on vyotish.com). Evidence:
qa/evidence/phase-5/ (01–08, local) + qa.md e2e table.

**Owner brief (2026-11-28, verbatim fragments):**
1. "In 'Users & Roles', allow the Super Admin to create users and assign roles directly
   from the admin panel, in addition to the existing email-invite flow. New users should
   be able to log in and reset their password on first login, with the updated password
   securely saved in the database for future logins."
2. "Add full edit capability in 'Users & Roles', including the ability to change a
   user's role and update other user details."
3. "Bring all 'Trust & Legal' sections into the admin panel so their content can be
   viewed and edited manually whenever required."

## Problem facts (verified in working tree)

1. **Invite-only creation.** `backend/src/routes/v1/admin/users.ts` exposes only
   `POST /admin/users/invite` (users.ts:83) — Supabase `generate_link {type:"invite"}`
   email, requires project SMTP. No direct-create route exists. The one-off owner script
   `backend/scripts/setup-first-admin.ts:47-51` proves the admin-create path:
   `POST /auth/v1/admin/users` with `{ email, password, email_confirm: true }`.
2. **No first-login / password-change surface.** No `must_change_password` flag anywhere
   in schema or code; no recovery/reset route (`grep recovery|reset` — zero route hits);
   the backend never hashes passwords (Supabase Auth does, via `PUT /auth/v1/user`).
3. **Partial edit.** `PATCH /admin/users/:id` (users.ts:184) accepts
   role/is_active/display_name only — no email change; the UI never sends display_name
   either (users.astro saveRole sends `{ role }` only).
4. **Legal content is repo-only.** `frontend/src/lib/i18n/privacy.ts / terms.ts /
   refund.ts / disclaimer.ts / about.ts` hold `Record<Lang, LegalDoc>` dicts
   (`legal.ts:79-85`: title/heading/intro/updated/sections[{id,heading,paragraphs?,bullets?,note?}],
   HTML strings rendered via `set:html` in `LegalPage.astro`). Zero backend involvement;
   pages are prerendered static, so edits require a code commit + deploy.
5. **Everything needed for a legal CMS already exists:** `content_blocks`
   (unique(block_key,lang), public read for published, staff-write RLS — migration
   0004:43-54), admin CRUD (`GET/PUT/DELETE /admin/content-blocks`, blocks.ts) with
   `sanitizeDeep` save-scrub (posts.ts:50-66 — strips script/event/js-URLs, PRESERVES
   strong/em/a-href), public build-time fetcher `fetchContentBlocks(prefix, lang)`
   (frontend/src/lib/content.ts:145), and the Pages deploy-hook ping pattern
   (ops.ts:476-477, cron.ts `pingFrontendDeployHook`).
6. **Auth-flag enforcement point exists.** `resolveAdmin()` already reads the admin_users
   row per request (admin-auth.ts:116-131) and `requireAdmin()` guards every `/admin/*`
   route — a `must_change_password` column plugs straight in (server-side enforcement,
   owner ground rule: never hide-buttons-only).

## Owner decisions taken as non-blocking defaults (from AskUserQuestion — unanswered)

- **D-A Temp password:** generated server-side (14 chars, no ambiguous glyphs), shown
  ONCE in a dialog; never stored/logged/audited. (Alternative — admin-typed — rejected:
  weak-password risk.)
- **D-B Legal editors:** existing `blocks.write` capability (content_editor / admin /
  super_admin). No new capability; consistent with every other content surface.
- **D-C Doc scope:** the 5 LegalPage docs (privacy, terms, refund, disclaimer, about),
  EN + HI. Contact page stays repo-only (separate form-page structure).

## Scope

**Migration 0020 (`backend/supabase/migrations/0020_admin_user_management.sql`):**
`alter table public.admin_users add column if not exists must_change_password boolean not null default false;`
Applied via Supabase MCP AND committed as a local file (MCP writes no local file).

**Backend (Astro-Backend submodule):**
- `routes/v1/admin/users.ts`:
  - `POST /admin/users` — direct create: validate email/role, dup-check
    `admin_users?email=eq.`, generate temp password (Web Crypto), `POST /auth/v1/admin/users`
    `{ email, password, email_confirm: true }` (422 → 409), insert `admin_users` row with
    `must_change_password: true`, audit `users.create` (NO password in audit), 201 with
    one-time `temporary_password`.
  - `GET /admin/users` select gains `must_change_password` (panel badge).
  - `PATCH /admin/users/:id` gains `email`: validate, dup-check excluding target
    (`&user_id=neq.`), `PUT /auth/v1/admin/users/:id` `{ email, email_confirm: true }`
    FIRST (auth identity), then admin_users.email sync; auth failure → 502, no half-state.
    Self-guard extended: self may change display_name ONLY (role/is_active/email 403).
- `lib/admin-auth.ts`: `AdminContext.must_change_password`; `resolveAdmin` select gains
  the column; `requireAdmin()` → 403 `{ code: "password_change_required" }` on every
  `/admin/*` route while the flag is set (the change-password route lives at `/api/v1/auth/*`,
  outside this middleware, so it stays reachable).
- `routes/v1/auth.ts`: `POST /auth/change-password` — body `{ new_password }` (≥12 chars,
  letter+digit); `PUT /auth/v1/user` `{ password }` with the caller's own bearer (Supabase
  validates the token in that call and stores the hash); on success service-role PATCH
  `admin_users?user_id=eq.<sub>` → flag false (sub decoded post-validation, logout pattern);
  audit `auth.password_change`.
- `routes/v1/admin/blocks.ts`: PUT/DELETE of a `legal.*` key additionally pings the Pages
  deploy hook (ops.ts nav-save pattern, `source: "legal_save"`) so the static site re-bakes.
- Tests: extend `test/admin-rbac.test.ts` (users surface) + new
  `test/admin-users-create.test.ts` + `test/auth-change-password.test.ts` +
  blocks hook ping coverage (style of `test/content-blocks-route.test.ts`).

**Frontend (Astro-Frontend submodule):**
- `src/pages/admin/first-login.astro` — standalone (login.astro pattern): requires
  sessionStorage token; new-password + confirm; POST change-password; on ok
  clearSession + redirect `/admin/login?reason=password_set`; 403 → login.
- `src/scripts/admin/api.ts` — `requireSession()`: `/admin/me` 403
  `password_change_required` → redirect `/admin/first-login`; login.astro gains the
  `password_set` reason notice.
- `src/pages/admin/users.astro` — "Create user directly" card (email / display name /
  role) beside the invite card; 201 → one-time temp-password dialog with copy button +
  share-securely copy; Edit row action → dual-purpose dialog (catalog.astro pattern):
  display_name, email, role (only changed fields sent); "first login pending" badge.
- `src/lib/legal-content.ts` — NEW fail-soft `parseLegalDoc(raw)` (parseOffers pattern):
  shape-valid DB payload wins, else the in-repo TS dict (Phase-4 nav fallback precedent).
- `src/pages/{privacy,terms,refund,disclaimer,about}.astro` — build-time
  `fetchContentBlocks("legal.", lang)` merge via `parseLegalDoc`; `/hi/*` twins unchanged
  (lang derives from path, same dict mechanism).
- `src/pages/admin/legal.astro` + NAV entry (Admin.astro NAV after Content blocks) —
  5 docs × 2 langs matrix, "DB override" / "in-repo default" pills, Edit dialog
  (title/heading/intro/updated + sections repeater with paragraphs/bullets/note
  textareas, one string per line), prefilled from in-repo dicts when no override;
  Reset-to-default (DELETE, `requireText` confirm); `blocks.write` affordance gating.

## Deferrals (explicit)
- Admin-triggered password reset / temp-password regeneration for EXISTING users (not in
  brief; flag plumbing makes it a small follow-up).
- User DELETE (deactivation is the lifecycle; no DELETE route today).
- MFA enrolment UI (existing Phase 1b deferral, untouched).
- Contact-page editability; LegalPage chrome (related-docs/trust card) stays repo-only.
- Emailing credentials on direct-create (no email service in app code; out-of-band share).

## Acceptance criteria (binding)

1. [P0] `POST /admin/users` as super_admin → 201 with `temporary_password`; Supabase
   admin-create called with `email_confirm: true`; `admin_users` row has
   `must_change_password: true`; audit `users.create` exists and contains NO password
   material (pinned test).
2. [P0] RBAC: `POST /admin/users` + email-PATCH as non-super_admin role → 403
   `users.manage` (pinned test).
3. [P0] Validation: bad email / bad role → 400; duplicate email (admin row or Supabase
   422) → 409 (pinned test).
4. [P0] Flag enforcement: admin row with `must_change_password` → ANY `/admin/*` route
   answers 403 `password_change_required`; `POST /auth/change-password` succeeds for the
   same token and clears the flag; subsequent `/admin/*` → 200 (pinned test).
5. [P0] `POST /auth/change-password`: <12 chars or no digit → 400; invalid bearer → 401;
   success calls Supabase `PUT /auth/v1/user` with the caller's bearer (pinned test).
6. [P1] PATCH `email` happy path updates auth identity FIRST, then admin_users row;
   audit diff records email before→after; self email change → 403; dup → 409.
7. [P1] Legal save: `PUT /admin/content-blocks/legal.privacy` (any `blocks.write` role)
   → 200 AND deploy hook pinged; `PUT /admin/content-blocks/kundli.lagna` does NOT ping.
8. [P1] Public build: `/privacy` renders the in-repo dict with no DB override; after a
   DB override is saved, the re-baked page renders the override; invalid override shape
   → in-repo dict (fail-soft, never a broken page).
9. [P2] Panel: users list shows "first login pending" badge; Edit dialog saves
   display_name/email/role; temp-password dialog shows once with copy button.
10. [P2] Admin legal page: 5 docs × 2 langs listed with source pills; Edit + Reset work
    against the real table; viewer role sees read-only.

## Test strategy / traps
- bun test with the `mockSupabase` + `fakeJwt` pattern (admin-rbac.test.ts:14-100); the
  Supabase `/auth/v1/admin/users` POST responder must return `{ id: "user-N" }` shape.
- Rate limits disabled via `RATE_LIMIT_DISABLED=1` bindings (existing convention).
- Frontend gates before any push: `bun run lint` + `astro check` + `bun run build`
  (S20/S18 rule). Build exercises the legal fallback (backend not running in CI build
  → getJson fail-soft → null → in-repo dicts).
- Live: backend CI deploy FIRST (backend-deploys-first), live API check, then frontend
  push (owner consent, deploys vyotish.com). Throwaway test user: create → first-login
  flow → verify → deactivate. Screenshot evidence to `qa/evidence/phase-5/`.
- Gotchas carried: apply_migration writes no local file; TS18048 narrowing; consent
  branch before is_active in mocks; dist sweep for visitor-facing copy.
