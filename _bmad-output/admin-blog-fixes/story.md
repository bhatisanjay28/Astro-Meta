# S25 — Admin blog fixes: single-row trash dead + title search never filters

**Date:** 2026-11-29 · **Reported by owner** (both bugs, admin panel → Blog posts)
**Scope:** frontend-only (`src/pages/admin/posts.astro`). Backend verified healthy — no backend change (fix-where-it-belongs).

## Owner report

1. "We are not able to trash any blog post. Its still showing in draft status instead of moving to trash."
2. "we are not able to search from 'search title field' box. It not taking input. It should give filtered output if we search with any keyword."

## Root causes

### Bug 1 — single-row Trash never calls the API

`posts.astro` click handler: the `data-act="trash"` branch opens `confirmDialog`, and on confirm **falls through** the `restore` / `translate` / `publish-unpublish` branches to the end of the handler — no request is ever sent. The post stays exactly as it was (draft/published). The confirm dialog itself works, which made it look like "it accepted the action and did nothing."

The backend endpoint is complete and idle:
`DELETE /api/v1/admin/posts/:id` (no `?purge`) = soft delete — PATCH `blog_posts.deleted_at=now()`, audit `blog_posts.trash`, deploy-hook ping (so a trashed published post also leaves the live site), returns `{ data: { id, deleted: true } }` (backend/src/routes/v1/admin/posts.ts:861-883). All admin roles permitted (only purge is cap-gated). Bulk trash (`POST /bulk` action `trash`) works — which is why only the per-row button is broken.

**Fix:** after `confirmDialog` resolves true, call `api("/api/v1/admin/posts/{id}", { method: "DELETE" })`, toast, `await load()`, `return`.

### Bug 2 — Search-title box never filters

The `#f-q` input listener debounces 350 ms then calls `refresh()` — whose default only merges `{ page: 1 }`. **The typed value is never read into `state.q`**, so the list request never carries `q=...` and rows never change (typing works; the list ignores it). Only pressing Apply (form submit) reads the field — the owner's as-you-type search expectation is unmet.

The backend supports it: `?q=` → `title=ilike.*term*` (posts.ts:254).

**Fix:** the debounce callback reads the field: `refresh({ q: (el("#f-q")!).value.trim() })`.

## Acceptance criteria

- AC1 Trash a draft from the row: confirm → `DELETE /admin/posts/{id}` fires (no purge) → row leaves the live list.
- AC2 Cancel in the confirm dialog → no DELETE request fires.
- AC3 Trashed row appears under the Trash tab; Restore brings it back as a draft in the live tab.
- AC4 Typing in Search-title fires a debounced list request with `q=<term>` (one request per 350 ms idle, URL stays shareable).
- AC5 Bulk trash/publish/unpublish unchanged (regression guard).
- AC6 lint + astro check + build green; e2e suite `qa/e2e-admin-posts.mjs` (route-mocked — no admin credentials needed) ALL PASS locally, re-run vs production after deploy.

## Result

- **SHIPPED & LIVE** — frontend `a0deb18` ("fix(admin): blog posts trash now calls the soft-delete API + search-title debounce carries q"), pushed `643b262..a0deb18`, CI success, CF Pages deploy `8724587d` SUCCESS.
- **Live re-run vs vyotish.com (route-mocked, credential-free): 27/27 PASS.**

## Verification approach

No admin credentials are held by the agent, so the e2e mocks the admin API at the network layer (playwright `page.route`): seeds a fake session token, answers `/admin/me`, serves two list responses (pre/post trash), one search-filtered response. This tests exactly what changed — the UI wiring — while the endpoints themselves are already covered by backend tests (trash audit + soft-delete + purge-guard) and were live-verified during the phase-3/5 programs. The same suite runs against local preview and production (only `QA_BASE` changes).
