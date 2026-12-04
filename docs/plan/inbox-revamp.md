# S29 — Inbox → request-management revamp (BMAD story)

Status: **approved for implementation** (owner-approved plan 2026-12-03; owner decisions D1–D3 below).
Persona: Owner + booking team (admin panel). Outfit: Winston (arch), Mary (analysis), Sally (UX), Paige (dev), Quinn (QA).

## Owner ask (verbatim intent)

> Revamp the Inbox section of our admin panel into a working request-management inbox.
> Admins cannot modify a request, assign it, or change its status; cannot see complete
> request details (truncated/missing); the inbox only displays requests. Admins/team
> should be able to view the full request, assign it to a team member, change status,
> add notes, and track everything from submission to closure.

Spec sections: list view · detail view · status workflow · assignment · notes ·
activity log · roles/permissions · backend/API + migration · UX · tests. (Full spec
in the session transcript; summarized in ACs below.)

## Owner decisions taken 2026-12-03 (D1–D3)

- **D1 status model:** adopt the brief's 5 statuses — New → In Progress → Waiting on
  Client → Resolved → Closed; Resolved→Closed or reopened; Closed→reopened (permitted
  users). The shipped verify-before-close gate is **retired**. Statuses + transitions
  become **config-driven** (`site_settings.inbox.workflow`, admin-editable).
- **D2 backfill:** preserve meaning via mapping — contacted/scheduled→in_progress,
  completed→resolved, closed/cancelled→closed; messages: read→in_progress,
  cancelled→closed. Not a literal "reset to New".
- **D3 attachments:** ready-to-render now — schema + admin preview/download; public
  form upload is a follow-up story (forms collect no files today).

## Grounding (verified in repo + live DB)

- `backend/src/routes/v1/admin/inbox.ts` (729 lines): per-kind list (`GET /admin/requests`),
  assignees directory, `export.csv` (inbox.export, rate-limited, audited), detail `:id`
  (+notes, read_pii audit), `PATCH :id` (transition-checked status, assignee_id,
  archived/is_test/closed_reason; closed_at on close; diffBeforeAfter audit),
  `POST :id/verify`, `POST :id/notes` (1..2000), `GET/PATCH /admin/messages(/:id)`.
  Constants: WORKFLOW_COLUMNS, REQUEST_KINDS spec map, MESSAGE_COLUMNS.
- `backend/src/lib/inbox-flow.ts`: hardcoded REQUEST_TRANSITIONS (new→[contacted,
  scheduled,cancelled,closed]; …; closed/cancelled terminal) + verify-before-close rule
  (`assertRequestTransition(from,to,verified)`) + TransitionError + MESSAGE_TRANSITIONS
  — to be rewritten config-driven.
- `backend/src/lib/rbac.ts`: 5 roles → CAPABILITIES incl. inbox.read/write/read_pii/
  export; booking_manager is the staff tier; viewer read-only.
- `backend/src/lib/admin-auth.ts`: requireAdmin (Supabase /auth/v1/user, is_active,
  12 h token cap, must_change_password) + requireCapability (method-aware rate bucket).
- `backend/src/lib/audit.ts`: writeAudit → `audit_log(actor,action,entity,entity_id,
  details jsonb)` best-effort; `diffBeforeAfter` top-level diff map. Append-only.
- `backend/src/lib/mask.ts`: maskPhone/maskEmail; birth_details only with
  inbox.read_pii AND consent; rows carry `pii_masked`.
- `backend/src/lib/settings-registry.ts`: code-declared keys with per-key capability;
  `checkSettingValue` (json ≤65536 chars); Settings UI renders from registry.
- `backend/src/lib/supabase.ts`: `rest(creds,path,init)`, `restList` (count=exact,
  416→empty), `storage()` for future signed URLs.
- `backend/src/routes/v1/requests.ts`: public POSTs consultation/puja (throttle,
  Turnstile, service-role insert) — auto-assign hook lands here.
- `backend/test/admin-inbox-phase2.test.ts`: installBackend fetch-mock harness
  (audit_log capture, /auth/v1/user, admin_users, spec.handle), fake JWTs, fixtures.
- Live DB (Supabase MCP read-only): `consultation_requests` & `puja_requests`
  (status CHECK new|contacted|scheduled|completed|closed|cancelled; assignee_id FK;
  is_test; archived_at; verified_*; closed_*; **no** updated_at/priority/read state),
  `contact_messages` (status new|read|closed|cancelled; no assignee), `request_notes`
  (request_kind incl. message; body 1..2000; append-only), `admin_users` (3 rows),
  `audit_log` (534 rows, no entity index), `site_settings` (key PK, value jsonb).
  Migrations end at `20261203170000_hindi_learn_articles.sql`.
- Frontend: `src/pages/admin/inbox.astro` (696 lines — tabs, toolbar, drawer
  role=dialog aria-modal, fieldsHtml truncation slice(0,120), per_page=50 no pager,
  plain assignee select, notes requests-only, deep links), `src/layouts/Admin.astro`
  (design system: pills/bulkbar/pager/toast/dialog), `src/scripts/admin/api.ts`
  (api() discriminated union, toast, esc, renderRows, fmtDate, sessionStorage keys),
  `src/scripts/admin/confirm.ts` (confirmDialog → Promise<boolean>),
  `src/pages/admin/posts.astro` (URL-state + 350 ms IME-safe debounce + sort + bulk
  exemplar), `qa/e2e-admin-posts.mjs` (credential-free route-mock e2e, CHROME_PATH).
- Email: `SEND_EMAIL` binding pattern (`src/horoscope/watchdog.ts` — inert when
  binding absent); Email Routing enable remains an open owner item (S23) —
  **resolved 2026-12-04**: zone enabled (`ready`), `SEND_EMAIL` binding declared
  (backend 5185569), `ALERT_EMAIL_TO` = vyotish@gmail.com (verified destination).

## Modern Web Guidance (D15 — frontend/AGENTS.md)

Retrieved 2026-12-03 via `DISABLE_TELEMETRY=1 bunx --bun modern-web-guidance@1.0.3`:

| Guide ID | Applies to |
|---|---|
| `responsive-table` | Unified request table: semantic thead/th, `role="region"` scroll wrapper with tabindex, stacked ≤800 px layout with header labels via CSS vars |
| `sortable-table` | Sortable columns: `<button type="button">` inside `th scope=col`, `aria-sort` on the active th only, aria-hidden direction icon; server-side sort via sort param |
| `dialog` | Drawer (details) + confirm dialogs: focus management, Escape/light dismiss, aria-modal |
| `persistent-toast-notifications` | Success/error toasts after every mutation (role=status region, existing pattern kept) |
| `copy-button` | Click-to-copy contact/ID chips: navigator.clipboard.writeText with execCommand fallback + copied feedback |

Implications recorded per frontend/AGENTS.md: keyboard-scrollable table region, aria-sort
state machine, focus trap/return in drawer, a11y announcements via existing toast region,
clipboard API with fallback. Browser support: baseline features only (dialog element,
popover where safe with fallback) — matches project Chrome/Safari baseline.

## Acceptance criteria (Given/When/Then)

1. **List unification.** Given 3 request kinds exist, when an admin opens /admin/inbox,
   then ONE table lists consultations+pooja+messages with kind column, ID, client name,
   subject, status pill, assignee, priority, created, updated; unread rows show a dot +
   bold and flip to read on open; no tabs required to reach any kind.
2. **Full detail.** Given any request, when opened, then EVERY stored field renders
   untruncated (message, topic, gotra, preferred_date/time, birth_details when consent+
   capability, closed reason), with click-to-copy chips and tel/mailto/WhatsApp links;
   Details/Notes/Activity tabs are present.
3. **Status workflow.** Given config-driven statuses/transitions, when the admin picks a
   status, then only allowed transitions are offered; invalid PATCH → 422 with the
   configured transition list; resolving/closing prompts for an optional resolution note;
   reopening requires `inbox.reopen` (super_admin/admin).
4. **Assignment.** Given an assignee directory of active admins, when assigning from row
   or drawer (incl. "Assign to me", reassign, unassign), then the change persists, is
   audited with a diff, notifies the assignee in-app, and emails when `inbox.email_notify`
   is true and the SEND_EMAIL binding exists.
5. **Priority.** Given a request, when priority is set low/normal/high/urgent from row,
   drawer or bulk, then it persists, renders as a chip, and is audited.
6. **Notes.** Given notes exist, when a writer adds (≤2000 chars, any kind), then author+
   timestamp render; author can edit/delete (soft) own notes with confirm; `@display_name`
   mentions create notifications for named active admins.
7. **Activity log.** Given any change ever made, when the Activity tab opens, then a
   chronological append-only timeline shows every event (created, status_changed
   from→to, assigned, priority_changed, reopened, note_added/edited/deleted, viewed,
   reply_sent) with actor and timestamp; notes deletion is soft and still visible in
   the audit layer.
8. **Server-side permissions.** Given the role matrix, when booking_manager calls list/
   detail/PATCH/bulk on rows they don't own (assignee ≠ self AND ≠ unassigned), then the
   API 403s (server-enforced, not just UI); viewer/content_editor 403 on all writes and
   see masked PII; reopen by booking_manager → 403.
9. **Optimistic locking.** Given two admins edit the same request, when the second saves
   with a stale `updated_at`, then the API 409 `conflict` and the UI warns + refreshes
   the row instead of silently overwriting.
10. **Bulk.** Given ≤100 selected rows, when a bulk op runs (status/assign/priority),
    then per-item results return `{succeeded, failed:[{id,error}]}` and the UI toasts a
    summary (e.g. "2 updated, 1 failed"); >100 ids → 400.
11. **Unified search/filter/sort/pagination.** Given mixed rows, when searching q across
    name/phone/email/subject/ID (phone+email terms stay inbox.read_pii-gated), applying
    combinable filters (status/assignee incl. me+unassigned/priority/kind/date range)
    with removable chips, sorting by created/updated/priority/status, and paging
    (≤100/page), then one query serves cross-kind pagination/counters.
12. **Counters.** Given rows in various states, when counters are fetched, then All/New/
    In Progress/Waiting/Resolved/Closed/Unassigned/Assigned-to-me reflect current filters'
    scope (test/archive-aware) and render as tabs that also filter.
13. **Migration & backfill.** Given pre-migration rows, when the migration applies, then
    old statuses map per D2 (nothing resets to New literally), every row gains
    updated_at=created_at, priority='normal', unread state; contact_messages gains
    assignee_id; existing rows are never deleted; a JSON backup lands in
    qa/evidence/inbox-revamp/ first.
14. **Notifications & reply.** Given inbox.email_notify=false (default), when events
    fire, then in-app notifications still record (assigned/mentioned/new_request/status)
    and GET /admin/notifications lists mine with unread first + POST …/read marks them;
    sidebar badge shows unread count; `POST /admin/requests/:id/reply` 503s honestly when
    the SEND_EMAIL binding is absent, sends+audits when present.
15. **UX contract.** Given slow/failed calls, then skeletons render, empty states are
    honest, errors offer Retry, every mutation toasts, drawer focus is trapped/returned,
    controls carry aria-labels, ≤800 px stacks to cards, 409 shows the conflict warning.

## Implementation steps

0. This story (+review) — done before any code (hard rule).
1. Backup → migration `20261204…_inbox_revamp.sql` via Supabase MCP + repo copy
   (columns, CHECK widen→backfill→tighten per D2, request_notes updated_at/deleted_at,
   request_attachments, admin_notifications, view admin_inbox_requests, indexes,
   site_settings seeds, RLS floors).
2. Backend: inbox-flow config rewrite · rbac inbox.reopen · settings-registry 3 keys ·
   unified endpoints (list/counters/detail-extensions/PATCH extensions/bulk/notes PATCH+
   DELETE/activity/notifications/reply) · auto-assign hook · stats counters.
3. Frontend inbox.astro rebuild + api.ts clipboard helper.
4. Tests: extend phase-2 suite; new admin-inbox-revamp.test.ts; qa/e2e-admin-inbox.mjs;
   gates: `bun run typecheck && bun test` (backend), biome + astro check + build (frontend).
5. Rollout: backend push (consent; CI deploys Workers) → frontend push (consent; CF
   Pages) → QA_BASE live re-runs → epics.md/CHANGELOG/evidence/memory.

## Test plan

Backend (bun:test, installBackend pattern): unified list filters/sort/pagination;
counters; unread→read + viewed audit; optimistic-lock 409; invalid transition 422;
reopen capability matrix (booking_manager 403); staff scoping list+PATCH 403; notes
author-only edit/delete + mention notification; bulk 50 mixed results; priority audit
diff; workflow validation + default fallback; auto-assign off/on; notifications
list/read; reply 503 without binding; masking regressions (viewer masked).
Frontend (playwright-core route-mock, credential-free): render+unread dot; open→read;
row+drawer status change; bulk 3 rows (2 ok/1 fail) summary; 409 message; chips;
counters; notes add/edit/delete; activity tab; skeleton/empty states.
Migration: MCP apply + read-only live checks; JSON backup first.

## Risks

- PostgREST view pagination quirks (count header on views) → verify with restList
  416-handling; fallback = per-kind counters queries (already proven).
- CHECK tighten on live data → backup first; widen→backfill→tighten in one migration;
  never delete.
- workflow config corrupt → validateWorkflowConfig + hardcoded default fallback
  (same as nav_config precedent).
- CI date-rot / test-shape TS errors (S27 lesson) → run `bun run typecheck` locally
  before any push.
- Email: binding absent → all email paths silently skip; honest 503 only on explicit
  reply endpoint.

## Definition of Done

All ACs pass locally (backend typecheck+test, frontend lint/check/build, both e2e
suites) · migration applied + live-verified + repo copy + backup evidence · BMAD
review (R1–R7 below) clean · epics.md + CHANGELOG updated · owner consent obtained
for each push · live re-runs green · memory updated. No deletions; soft deletes only.

## BMAD review (R1–R7)

| # | Reviewer lens | Finding | Disposition |
|---|---|---|---|
| R1 | Owner-ask coverage | All 10 spec sections mapped to ACs 1–15; nothing dropped | Covered — attachments render-ready per D3, public upload deferred |
| R2 | Architecture (D12 API-first) | All logic server-side; frontend thin renderer; config in site_settings; view keeps ONE PostgREST query | OK |
| R3 | Security/permissions | Capability gates server-side; staff scoping 403; PII gating unchanged; service-role RLS floors on new tables; no new secrets | OK |
| R4 | Data safety | Backup before migration; widen→backfill→tighten; append-only audit; soft-delete notes; no row deletion | OK |
| R5 | Frontend a11y/responsive | MWG IDs retrieved + implications recorded (D15); drawer/toast patterns reuse proven code | OK — verify at review gate |
| R6 | Tests/QA | New suites cover every AC incl. direct-API permission probes and conflict case | OK |
| R7 | Rollout | Backend-first, consent-gated pushes, typecheck gate, live re-runs | OK |

**Verdict: APPROVED for implementation.** (Self-review per DECISIONS.md manual-BMAD
process; per-commit review agent still reviews each commit before push.)

---

## Implementation completion (2026-12-04)

Owner consented to push both (2026-12-04). **Backend `e531e01` pushed → CI success →
Workers deployed; frontend `a43717c` pushed → CF Pages deployment `583dbf43`
`deploy:success`, live at vyotish.com.**

### What shipped

| Layer | Artifact | Verification |
|---|---|---|
| DB | `20261204120000_inbox_revamp.sql` applied via Supabase MCP (+ repo copy) | live checks: new columns/CHECKs/backfilled statuses/view/tables present; backup first |
| Backend | `lib/inbox-flow.ts` (config-driven + validated fallback), `rbac.ts` (`inbox.reopen`), `settings-registry.ts` (3 `inbox.*` keys), `lib/inbox-notify.ts` (new), `routes/v1/admin/inbox.ts` (unified list/counters/detail/PATCH/bulk/notes PATCH+DELETE/activity/reply/notifications), `admin/ops.ts`, `admin/stats.ts` (badge), `requests.ts` (auto-assign hook, OFF), `admin.ts` (gates) | `bun run typecheck` ✓ · `bun run lint` ✓ · `bun test` 794 pass / 52 files |
| Frontend | `pages/admin/inbox.astro` rebuilt (unified table, counter tabs, chips, bulk bar, drawer Details/Notes/Activity, unread dot, 409 refresh, ≤800px cards) + canonical-URL sweep (16 slash-less admin URLs in posts/learn/login/first-login/settings/Admin.astro/index.astro/api.ts/inbox.astro replaceState) | `bun run lint` exit 0 · `bunx astro check` 0 errors/0 warnings · `bun run build` Complete |
| e2e | `qa/e2e-admin-inbox.mjs` NEW (route-mocked, credential-free) · `qa/e2e-admin-posts.mjs` cross-doc-click fixes · `qa/e2e-learn-s27.mjs` slashed-URL updates | inbox **69/69** · posts **44/44** · learn admin sections green |
| Evidence | `qa/evidence/inbox-revamp/`: pre-migration backup JSON, migration-applied notes, fresh suite outputs, regression classification | 4 files |

### Regression classification (all failures non-blocking, none introduced by S29)

- **Learn suite public-section rot (22 checks):** pre-existing — identical failures against
  production (prod==dev); S27 filled the HI placeholder states the suite predates.
- **aria + contrast suites:** structurally unrunnable since the Turnstile CSP hardening
  (2026-11-26) — axe injection needs `script-src` inline; pre-existing, documented.
- **dist-sweep exit 1:** the `[Jyotishi review]` leak pattern hits the *intentional* P11
  provisional-disclosure copy (`PanchangDetail.astro:94`, live since d17863d 2026-12-02).
  Owner follow-up: allowlist the phrase or reword the copy.

### Live verification (2026-12-04)

- Backend Workers: CI `completed:success` on `e531e01` (CI-deploys-on-green);
  `/api/v1/admin/inbox`, `/admin/inbox/counters`, `/admin/notifications` all
  auth-gated 401 live; `/api/v1/learn/articles` 200 (worker healthy).
- Frontend Pages: Cloudflare API deployment `583dbf43` from `a43717c` =
  `deploy:success`, live at vyotish.com; public spot-checks /blog/ /panchang/
  /astrology/learn/ all 200; /admin/ 302 → Cloudflare Access (gate healthy).
- Authed UI verification of the inbox itself requires the owner Access session
  (same constraint as every admin live-check since S27) — suites remain the
  route-mocked credential-free evidence (69/69, 44/44).

### Per-commit review verdict (manual BMAD, QA lens)

Spot-audited the shipped diff against the risk paths:

- Migration: widen→remap→tighten order correct inside the transaction; additive only;
  `cancelled` meaning preserved (`closed_reason` annotation) — D2 honored. ✓
- Config-driven workflow: structural validation (slug regex, ≤12 statuses, transitions
  must reference declared statuses), `DEFAULT_WORKFLOW` fallback, 60s isolate cache —
  config can only break behavior into a safe shape (nav_config precedent). ✓
- Permissions: `inbox.reopen` added to super_admin/admin only; bulk reopen refuses for
  staff; PII search arms (`phone`/`email` ilike) stay `inbox.read_pii`-gated on the view
  path (existence-oracle guard kept); booking_manager list+PATCH scoped to
  `assignee_id IS NULL OR = self`; unified rows pass through `maskRequestRow`. ✓
- Optimistic locking: stale `updated_at` echo → 409 `conflict` (both PATCH sites) and
  transition races surface as 409 with the transition message. ✓
- Notes: author-only edit/delete enforced server-side (`author_id !== userId → 403`),
  soft delete (`deleted_at`) with reads filtering `deleted_at=is.null`. ✓
- Frontend XSS: 39 `esc()` call sites; every `innerHTML` sink wraps dynamic data;
  409 → conflict branch refreshes the row. ✓

**Verdict: clean — no blocking findings.** Findings carried forward as owner-visible
follow-ups (learn-suite refresh, CSP-vs-axe decision, dist-sweep allowlist/reword).
