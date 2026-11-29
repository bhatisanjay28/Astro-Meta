# BMAD Code Review — S25 admin blog fixes (posts.astro)

**Date:** 2026-11-29 · **Reviewer:** QA mindset (manual BMAD process) · **Verdict: APPROVE**

## Change

`frontend/src/pages/admin/posts.astro` — two wiring fixes, no backend change:

1. **Trash**: the `data-act="trash"` branch showed the confirm dialog and then
   fell out of the click handler — the `DELETE /api/v1/admin/posts/{id}`
   (soft delete) was never sent. Now: confirm → DELETE → toast → reload.
2. **Search**: the `#f-q` debounce called `refresh()` whose default only
   resets `page` — `state.q` was never updated from the typed value, so the
   list never filtered. Now the debounce callback reads
   `refresh({ q: input.value.trim() })`.

## Traceability

- Owner bug report (2026-11-29): trash dead; search box "not taking input"
  (typed value ignored by the list).
- Backend endpoints verified complete and untouched: `DELETE /admin/posts/:id`
  soft-delete + `blog_posts.trash` audit + deploy-hook ping
  (backend/src/routes/v1/admin/posts.ts:861-883); `?q=` → `title ilike`
  (posts.ts:254). Bulk trash worked all along — consistent with a per-row
  wiring bug, not a backend fault.

## Findings

| # | Sev | Finding | Resolution |
|---|-----|---------|------------|
| R1 | info | Trash now shares the fall-through shape risk — each branch ends in `return`, so no accidental double-fire; verified by e2e (cancel fires nothing) | accepted |
| R2 | info | Search trims whitespace before matching; empty input yields no `q` param (list unfiltered) — honest behavior | accepted |
| R3 | info | URL state carries `q` on every debounce tick via `history.replaceState` — pre-existing design, now actually exercised; shareable links work (e2e asserts) | accepted |
| R4 | info | `refresh({ q })` also resets page to 1 — correct pagination semantics for a new search | by design |
| R5 | lint | `bun run lint` = same 5 pre-existing `admin/confirm.ts` warnings, none introduced | follow-up, out of scope |
| R6 | info | Non-super-admin roles: backend soft-delete has no cap check (all admins may trash) — unchanged affordance; purge remains cap-gated | unchanged, by design |

## Gates

- `bunx biome check src/pages/admin/posts.astro` — clean
- `bun run lint` — exit 0 (5 pre-existing warnings elsewhere)
- `bunx astro check` — 0 errors, 0 warnings
- `bun run build` — complete; `dist/_astro/posts.astro_*.js` contains the new
  "Moved to trash" DELETE path + `.value.trim()` search wiring
- **`qa/e2e-admin-posts.mjs` (NEW, route-mocked — no admin credentials needed):
  27/27 PASS** vs local preview — covers AC1 trash→DELETE→row-gone,
  AC2 cancel→no request, AC3 trash-tab→restore→draft-back, AC4 debounced
  `q=Sidereal` (exactly 1 request, shareable URL, clear restores),
  AC5 publish-toggle PUT + bulk POST regression
- Post-deploy: re-run the suite with `QA_BASE=https://vyotish.com` (mocks make
  it credential-free against production too)

## Post-deploy verification requirement

Suite must pass 27/27 against production; owner smoke-checks trash + search
with a real session.
