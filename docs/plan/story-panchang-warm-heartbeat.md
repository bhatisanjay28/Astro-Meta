# Story 3.1c — Restore the Panchang cache-warming heartbeat (BMAD)

**Status:** DONE — deployed and verified on 17 December 2026.

## Diagnosis

Production `/health` returned `panchang_warm.last_run: null` and `stale: true` on 17 December. Cloudflare confirms the `15 0 * * *` warm trigger and `50 0 * * *` watchdog trigger both exist. At 00:15 UTC the warm invocation produced 101 individual cache-write error logs (all in `storePanchang`/`fetchWithTimeout`) and no completed-run log. At 00:51 UTC the watchdog logged `no panchang warm run recorded` and `panchangStale=true`. The existing job fetches the population-ordered city list and makes a separate external REST request for every city, up to 1,000, followed by pruning and a heartbeat insert. This exceeds the [Workers Free external subrequest limit](https://developers.cloudflare.com/workers/platform/limits/) of 50 per invocation. The horoscope publisher already runs in Bun on GitHub Actions for the same class of Worker resource constraints.

## Acceptance criteria

- Run the same population-ordered city warming, local-date calculation, upsert and seven-day cache pruning from a dedicated backend GitHub Actions job at 00:15 UTC (05:45 IST), with manual dispatch and a run when warm-job code changes on `main`. Use existing repository secrets and serialize the jobs. Remove the old Worker warming trigger while retaining the 06:20 IST watchdog.
- A successful run records the actual city count, warmed count, completed prune and elapsed duration. A failed or incomplete run records an honest status where the database is reachable and exits nonzero. A heartbeat insert failure must also fail the job.
- `/health` and the watchdog agree on a missing, unreadable, failed, partial, incomplete, or over-30-hour heartbeat. An empty city list cannot be reported as successful. Public API health remains available.
- Regression tests cover actual success, incomplete writes, city-list/prune/heartbeat errors and watchdog/health agreement. Backend unit tests, lint and typecheck pass. Verify GitHub Actions, Worker trigger configuration, actual production warm result and `/health` reporting.

## Design review

Reuse the existing engine, cache and Supabase REST helpers, plus the Bun publisher workflow pattern. Keep the warm scope, retention and city-local dates. No schema changes are necessary. The production database is accessed only through backend code. The scheduled job has a concurrency group and the watchdog retains its alerts. The new push trigger permits immediate recovery after warm-job code changes.

## Implementation and review

- `Astro-Backend` commit `521eb60`: a Bun warm entry point and `panchang-warm.yml` schedule/run-on-change workflow use existing backend secrets. The old Worker warm trigger is retired. The watchdog trigger remains, and the health route and watchdog share the same heartbeat evaluation, including an explicit reason when unhealthy. Database and calculation contracts remain compatible.
- BMAD code review checked city ordering, per-city dates, existing cache upsert, pruning, failure and missing-log paths, and trigger separation. A failed log insert now rejects the job, while known write/list/prune failures produce a real unsuccessful heartbeat. Empty city lists cannot pass. No blocking findings remain.
- Unit/contract tests: 1,000 pass across 61 files (13 new tests), zero failures. Backend lint, typecheck and separate Biome check of the new Bun entry point passed.
- During production cache-hit verification, observed legacy cache rows whose `computed_at` still held their initial insert time. `storePanchang` now supplies the computation timestamp explicitly on every insert/upsert, so subsequent warm runs refresh this reporting field. A two-write regression test proves it changes on a repeated upsert without changing the existing hit-only behavior. Follow-up commit `2355124` passed 1,001 tests, lint and typecheck.

## Release

Backend `521eb60` pushed to `main`. [Worker deployment CI](https://github.com/bhatisanjay28/Astro-Backend/actions/runs/50095863442) succeeded and Cloudflare deployment `c2f32b20` serves version `928c7a1d` at 100%. Cloudflare confirms only `50 0 * * *` remains. The [first production warm workflow](https://github.com/bhatisanjay28/Astro-Backend/actions/runs/50095863387) succeeded: live `/health` recorded `2026-12-17T21:35:29.333096+05:30`, `success`, 1,000/1,000 warmed, `pruned_ok: true`, `duration_ms: 73733`, `stale: false`, `reason: null`. The service remained healthy and horoscope generation succeeded. New Delhi, Mumbai, London and New York city endpoints returned cache hits.

The timestamp-reporting follow-up `2355124` deployed as Cloudflare Worker version `af9f17a5` (deployment `0aed8875`, 100%). [Deploy CI](https://github.com/bhatisanjay28/Astro-Backend/actions/runs/50096650889) and [second production warm](https://github.com/bhatisanjay28/Astro-Backend/actions/runs/50096651296) succeeded. `/health` recorded `2026-12-17T21:39:11.68961+05:30`, `success`, 1,000/1,000 warmed, `pruned_ok: true`, `duration_ms: 68959`, `stale: false`, `reason: null`. New Delhi, Mumbai, London and New York all returned cache hits with fresh `computed_at` values between 21:38:05 and 21:38:08 IST. Worker service health and horoscope publishing both report success. All acceptance criteria are complete.
