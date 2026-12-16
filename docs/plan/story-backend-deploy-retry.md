# Story — Backend deploy retries and verifies (BMAD)

**Epic:** infrastructure follow-up to the 15 December 2026 sync audit · **Priority:** P1 · **Effort:** S
**Status:** SHIPPED 2026-12-16 — backend `b2d3161`; its own pipeline run succeeded and the script
verified version `a470c3e3` as serving 100 % of traffic (deployment `a9ca8a4d`).

## Description

The backend's "Deploy Backend (Cloudflare Workers)" pipeline failed twice in a row on
15 December 2026 (commit `bd6f62a`) at the step `bunx wrangler deploy --var ENV:production`:

```
A request to the Cloudflare API (/accounts/…/workers/scripts/astro-backend/deployments) failed.
An unknown error has occurred. [code: 10013]
```

Error `10013` is Cloudflare's catch-all server-side error; it has no documented cause and Cloudflare's
status page showed no deploy incident. The new Worker **version was uploaded both times** — only the
"create deployment" call was rejected. Wrangler exits 1, so the pipeline goes red although the deployment
may or may not exist. That evening the deployment was created by hand through the API (it answered
500/10013 again, yet the deployment appeared), leaving a failed run on `main` and no automatic path back.
A second deployment on 8 December also carries `source: api`, so this has happened before.

## Acceptance criteria

1. **Given** the deploy call fails with a transient Cloudflare error, **when** the new version is not yet
   serving traffic, **then** the pipeline retries (up to 4 attempts, 15 s apart) instead of failing at once.
2. **Given** a failed call whose deployment was nevertheless created, **when** the pipeline checks the
   deployments list, **then** it reports success and stays green.
3. **Given** wrangler exits 0, **when** the deployments list is readable, **then** the pipeline still
   confirms that the newest version serves 100 % of traffic before it reports success.
4. **Given** the deployments list cannot be read with the pipeline's token, **then** the pipeline falls
   back to wrangler's exit code and says so in the log.
5. The production flags are unchanged: `--var ENV:production` (AUD-033) and the same two secrets.
6. A unit test covers the "is the newest version live" decision, including the exact failure state of
   15 December (newest version uploaded, older version still serving).
7. The pipeline run for the commit that ships this story is green, and the live Worker serves the
   newest version.

## Technical notes

- New `backend/scripts/deploy-worker.ts` (same shape as the other Bun scripts): runs
  `bunx wrangler deploy --var ENV:production`, then reads
  `GET …/workers/scripts/astro-backend/versions?per_page=1` and `GET …/workers/scripts/deployments`
  and treats the deploy as done when the newest version is at 100 % in the newest deployment.
  The decision is a pure exported function so `bun test` can pin it; the deploy only runs when the
  file is the entry point (`import.meta.main`). `--check` only reports the live state (used for
  read-only verification).
- `.github/workflows/deploy.yml`: the deploy step calls the script; condition, secrets and
  `--var ENV:production` stay as they are.
- Not done here: pruning old Worker versions (80 stored); reporting the error to Cloudflare
  (needs the owner's console authorisation).

## Change notes — implementation (2026-12-16)

- **The deploy is verified against the exact version, not just "the newest".** The self-review
  caught a false-success path in the first draft: had wrangler failed *before* uploading anything
  (a bundling error, for instance), the previously deployed version would still have been the live
  one and "newest version is live" would have passed. The script now takes the version id wrangler
  prints (`Current Version ID: …`) and requires that id to serve 100 %. When wrangler reported no
  id (its deploy call failed), a version *other than the one live before the attempt* must be
  serving; without that baseline the result is "unverified", never "live".
- **The independent review could not run**: the review agent stopped on the account's usage limit.
  The change was reviewed by the author against the same checklist (control flow, CI behaviour,
  secret handling, retry safety, test coverage), then proven by one real run from a developer
  machine (version `a5dcdf40`) and by the commit's own pipeline run.

## Dependencies · deploy

Backend only. Ships as its own backend commit; its own pipeline run is the verification.
