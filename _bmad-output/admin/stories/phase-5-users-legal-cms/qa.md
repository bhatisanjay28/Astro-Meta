# Quinn QA — phase-5-users-legal-cms

QA date: 2026-11-28. Evidence: local (pre-push). Live arms re-verified post-push
(see closeout at the bottom of story.md). Authenticated live e2e completed the
same day (owner logged in via the in-app browser) — evidence below.

## AC verification

| AC | Verdict | Evidence |
|----|---------|----------|
| 1 — direct create: 201 + one-time temp password, auth create `email_confirm: true`, row `must_change_password: true`, audit WITHOUT password material (pinned) | PASS | `backend/test/admin-phase5.test.ts` "creates the auth account + flagged admin row and returns the one-time temp password": auth create POST body asserted (`email_confirm: true`), insert body asserted (`must_change_password: true`), `String(authCreateBody?.password)` length 14, audit `action === "users.create"` and `!("password" in details || "temporary_password" in details)` |
| 2 — RBAC 403 (`users.manage`) on create + email-PATCH (pinned) | PASS | Same file: "is super_admin-only … booking_manager gets 403" (POST) + "PATCH email is also users.manage-only: booking_manager gets 403" (added during QA — only POST was pinned before); unit pins in `admin-rbac.test.ts:116,162` (admin/booking_manager lack `users.manage`) |
| 3 — validation 400 / dup 409 (admin row or Supabase 422) | PASS | "validates email and role (400)" + "409s when the email already has an admin row or an auth account" (both 409 arms: admin-row dup, auth 422→409) |
| 4 — flag gate: any `/admin/*` 403 `password_change_required` until change-password clears it (pinned) | PASS | `admin-rbac.test.ts` "must_change_password gate (Phase 5, pinned)": flagged row → `/admin/users` AND `/admin/me` both 403 with code `password_change_required`; settled account → `/admin/me` 200 `must_change_password: false`. Flag-clearing covered by the change-password success test |
| 5 — change-password: weak 400, bad bearer 401, caller's own bearer used (pinned) | PASS | Phase-5 suite: "400s a weak password" (<12, no digit), "401s without a bearer and with an invalid token", "updates the password via the caller's own bearer and clears the first-login flag" — `userPutAuth` pinned to the USER's token, flag patch body `must_change_password: false`, audit `auth.password_change` |
| 6 — PATCH email: identity first, row second; self 403; dup 409; auth-reject 502 | PASS | "moves the auth identity first, then syncs the admin row" (auth PUT body `{email, email_confirm: true}`, row PATCH after), "403s a self email change", "409s on a duplicate email and 502s when Supabase rejects the identity change", "skips the auth call when the email is unchanged" |
| 7 — legal.* writes ping the deploy hook; other prefixes don't | PASS | "pings the hook on a legal.* PUT and DELETE but not on other prefixes" with `FRONTEND_DEPLOY_HOOK_URL` bindings: legal.privacy PUT → 1 ping, kundli.lagna PUT → still 1, legal DELETE → 2, kundli DELETE → still 2 |
| 8 — public build: fallback with no override; override wins after re-bake; invalid shape fail-soft | PASS (live e2e) | Fallback arm: local build + live `/privacy` served the in-repo dict ("21 November 2026") before any override. Override arm: Privacy EN edited in /admin/legal → save → Pages re-bake → live `/privacy` served "28 November 2026 (QA re-bake check)" after ~80 s. Reset arm: Reset (requireText confirm) → DELETE → re-bake → live `/privacy` back to the in-repo fallback ("FALLBACK-RESTORED on try 6" of the poll). Invalid-shape arm remains code-verified (`parseLegalDoc` fail-soft + "DB override — invalid" pill logic) — deliberately not seeded into prod |
| 9 — panel: pending badge, edit dialog, one-time password dialog | PASS (live e2e) | Screenshots 02/03/04: one-time temp-password dialog (14 chars, cleared on Done), "first login pending" badge on the new row, Edit dialog display_name change saved and reloaded ("QA Phase 5 Edited") |
| 10 — /admin/legal matrix, Edit/Reset, viewer read-only | PASS (live e2e, one bug) | Screenshots 05: matrix + "DB override" pill after save; Reset returned the row to "in-repo default". Read-only path: F5 below — the hidden read-only note rendered for everyone (CSS origin bug); functionally correct (capabilities gated the buttons), fixed same day |

## Gates

- Backend: `bun test` **613/613** (was 612 — +1 RBAC pin added in QA), `bun run lint` clean,
  `bun run typecheck` exit 0.
- Frontend: `bun run lint` 0 errors (6 pre-existing warnings in untouched files),
  `astro check` 0 errors (12 hints), `bun run build` complete.
- `qa/dist-sweep.mjs`: **CLEAN — no banned tokens in public dist** (791 files).
- dist checks: `dist/admin/legal/index.html` + `dist/admin/first-login/index.html` exist;
  nav shows `<a href="/admin/legal"> Trust &amp; Legal </a>` right after Content blocks;
  `/privacy` serves the in-repo fallback.

## QA findings (all fixed)

- **F1**: AC2's email-PATCH arm wasn't route-level pinned (POST only). Added the
  booking_manager PATCH test — AC2 is now fully pinned. 13 tests in the phase-5 file.
- **F2**: `TS2339 … does not exist on type 'never'` ×5 in the new test — the `| null`
  capture-variable idiom narrows to `null` at the assertion site; switched the five
  declarations to the phase-4 house idiom (`let x: Record<string, unknown> | undefined;`),
  typecheck clean.
- **F3**: `effective()` in admin/legal.astro had a redundant double-parse branch for the
  invalid-override path — simplified (one parse, fallback on null).
- **F4**: `users.astro` load() `res.body.data.map` → TS18048 narrowing — `?? []` first
  (same gotcha as earlier phases).

## Pre-commit review pass (Bob/Winston/Quinn lens over the full diff)

- **R1 (Quinn, hardened)**: `POST /auth/change-password` was missing from the Epic-7.2
  abuse-prone POST windows — added `"/api/v1/auth/change-password": { limit: 10, seconds: 60 }`
  to `rate-limit.ts` WINDOWS (needs a valid bearer, but it is a password-bearing POST;
  same class as login; RATE_LIMIT_DISABLED keeps tests unaffected).
- **R2 (doc)**: blocks.ts `legalPing` doc-comment said "Fire-and-forget" while the
  implementation awaits (A2/test-determinism) — comment corrected, no behaviour change.
- Reviewed clean: admin-auth flag gate placement (after AAL, before c.set), users.ts
  POST (validation → dup 409s → server-generated password → auth create → flagged row →
  audit without password material → 201 one-time return), PATCH email (self-guard, dup
  check `user_id=neq.`, auth-identity-first ordering, A1 retry message, unchanged-email
  skip), change-password (caller's bearer to Supabase, flag clear + audit after success).
- Gates re-run after R1/R2: backend 613/613, lint clean, typecheck exit 0.

## Authenticated live e2e (2026-11-28, owner logged in via in-app browser)

Throwaway user `phase5-e2e@vyotish.com` (content_editor), deactivated at the end.
Screenshots in `qa/evidence/phase-5/` (gitignored — local only):

| # | Step | Result |
|---|------|--------|
| 01 | Super-admin login → /admin/ dashboard | OK (Turnstile passed) |
| 02 | Create user directly → 201 → one-time temp-password dialog | OK — 14-char password shown once, copied to a temp file (never echoed), dialog cleared on Done |
| 03 | Users row badge | "first login pending" shown on the new row |
| 04 | Edit dialog → display_name change | Saved; row reloaded as "QA Phase 5 Edited" |
| 05 | /admin/legal → Privacy EN edit → Save | Row pill flipped to "DB override"; Pages re-bake → live `/privacy` served the override after ~80 s |
| — | /admin/legal → Reset to default (requireText "legal.privacy") | DELETE confirmed; after re-bake live `/privacy` restored the in-repo fallback (poll try 6); row pill back to "in-repo default" |
| 06 | Fresh tab: login as test user with temp password | Forced landing on /admin/first-login (403 `password_change_required` enforcement) |
| 07 | Set new password → re-login | Session cleared → /admin/login/?reason=password_set notice → re-login OK → badge cleared, Last sign-in populated |
| 08 | Super-admin tab: Deactivate test user | Toast "Admin deactivated."; row shows "deactivated" + Reactivate; the test user's own session died on next request (reload → /admin/login) |

Password material handling: temp + reset passwords held only in `$TEMP` files during
the run, deleted afterwards; never echoed, never audited, never persisted.

## Post-e2e finding + fix

- **F5 (cosmetic, found in e2e)**: `/admin/legal`'s read-only note (`#ro-note`,
  `hidden` attr) rendered for EVERYONE — Admin.astro's global `.sub { display: block }`
  author rule beats the UA `[hidden]` rule. Functionality was correct (Edit/save still
  capability-gated). Fix: `#ro-note[hidden] { display: none; }` in legal.astro scoped
  styles + explanatory comment. Gates re-run: lint 0, astro check 0 errors.

## Quinn verdict

PASS to push. Backend-deploys-first holds (flag column + routes + hook sources must be
live before the frontend redirect/users page ships — the 403 code `password_change_required`
and the `must_change_password` field are consumed by `api.ts`/`users.astro`). Frontend push
is owner-consent-gated (deploys vyotish.com). Post-push authenticated e2e: PASS end-to-end
(10/10 steps), one cosmetic finding (F5) fixed pending consent-gated push.
