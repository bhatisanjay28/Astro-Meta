# Story — Page suites that run locally, a sweep that passes, and the script policy on the not-found page (BMAD)

**Epic:** QA follow-up to the zodiac icon release (D19) · **Priority:** P1 (one security item) · **Effort:** M
**Status:** DONE — story and code reviews approved with changes, production release and follow-up test deployed and verified on 17 December 2026.
**Consent:** the owner authorized the full release on 17 December 2026: "Continue from where the previous agent left off and complete all pending tasks in the current story using BMAD. Finish verification and review, commit, push and deploy. Check everything is fine". This includes the D8 production gate.

## Description

The owner quoted three lines from the 16 December report and asked for each to be fixed if the issue is
present. Each one was checked against the code, the built output and the live site before this story was
written.

1. **"Three repaired suites (S14, S16, place-picker) still cannot run end to end on a local dev server"** —
   present, and so is the fourth (S13). Three causes, all older than the zodiac icon change:
   - **Page addresses without the trailing slash.** The site is built with `trailingSlash: "always"`
     (`frontend/astro.config.ts:10`). The dev server answers 404 for `/kundli`; the live site redirects it.
     `qa/e2e-s16-datetime.mjs` opens twenty pages that way — twelve directly and eight through its `axe` step —
     and `qa/e2e-place-picker.mjs` nine (five directly, four in the lists it loops over). On a dev server such a
     suite starts from a 404 page and fails on its first check
     (`qa/evidence/home-main-qa-axe/baseline-s16.log`: `TypeError: null is not an object (evaluating 'st.value')`;
     `baseline-place-picker.log`: `TimeoutError: click: Timeout 30000ms exceeded`).
   - **No backend that accepts a page served from this machine.** `backend/src/app.ts:31-51` answers browsers only
     from `https://vyotish.com` and `https://www.vyotish.com`. Loopback origins are allowed only when the
     backend runs with `ALLOW_LOCALHOST_CORS=true`.
     - The deployed backend does not run so. Measured 17 December, 10:18 IST (`deployed-backend-cors.log`):
       `/api/v1/settings` with `Origin: http://127.0.0.1:4321` is answered 200 with `Vary: Origin` and no
       `Access-Control-Allow-Origin`; the same request from `https://vyotish.com` gets the header. The browser
       therefore blocks the call (16 December baseline, `qa/evidence/home-main-qa-axe/baseline-s13.log` and
       `baseline-crawl.log`: ten times "blocked by CORS policy: No 'Access-Control-Allow-Origin' header is
       present").
     - The backend started by its own `dev` command does not either (`api-call-probe.log`: the page's two calls
       to `http://127.0.0.1:8787`, settings and places, both `FAILED net::ERR_FAILED` with the same browser
       message), for the reason in the next point.

     Either way the calculators show no result. S13 ends with `7 FAILURES`, every verdict empty, while its seven
     checks that need no API pass (`local-stack-unchanged-suites.log`, 17 December).
   - **The backend's own `dev` command does not work on this workstation.** `backend/package.json` runs
     `bun --hot src/index.ts`. Under Bun 1.4.4 a file whose default export has a `fetch` function gets a second
     server, started by Bun from that default export, on the port named by `PORT`. It runs without the settings
     the file's own `Bun.serve` passes. With `--hot`, Bun's server owns the port and answers without them;
     without `--hot`, the file's own server binds first, Bun's server fails with `EADDRINUSE` and the process
     exits. Measured on the backend's own command with dummy settings (`backend-dev-before.log`): `/health` 200,
     `/api/v1/settings` 503 ("…not configured on this deployment yet"), no `Access-Control-Allow-Origin`, and
     listening on all interfaces. Three small files that copy the entry's shape show which server answers in
     each mode (`auto-server-log.txt`). An old note of mine called this "`bun --hot` strips env" — a misreading,
     repeated in the comment at `backend/scripts/dev-local.ts:2-6`.
2. **"`qa/dist-sweep.mjs` still exits with an error, on 36 older blog-image links (Supabase storage)"** —
   present, and the rule is wider than its intent. The sweep's `Supabase` rule comes from the S19 visitor-copy
   sweep: the storage provider's name must not appear in what a visitor reads. Since S24 it also fires on the
   blog's public picture addresses. On the current build: `swept 733 files`, `FINDINGS: 36`, exit 1, all 36 in
   HTML files — 36 occurrences of four distinct picture addresses on fourteen blog pages, as `<img src>`,
   `og:image`, `twitter:image` and the JSON-LD `image` (`sweep-before.log`). No page copy names the provider and
   no script file contains the word.
3. **"Prerendered pages on the live site carry no script-src in their content security policy"** — not present
   as worded; present on one other page. My 16 December note compared response headers only. Built pages get
   the script restriction as a `<meta http-equiv="Content-Security-Policy">` written into each `index.html` by
   `frontend/scripts/finalize-cloudflare-output.ts`; the header carries only the base policy. A real browser on
   the live site (17 December, 09:48 IST, `csp-live-probe-404.log`):

   | Live page | Policy in the header | Policy in the page | Injected inline script | Injected click handler |
   | --- | --- | --- | --- | --- |
   | `/calculators/moon-phase/` (built page) | base only | yes, 5 hashes | blocked | blocked |
   | `/horoscope/aries/tomorrow/` (rendered by the Worker) | with `script-src` | not needed | blocked | blocked |
   | `/this-page-does-not-exist-17-12/` (not-found page) | base only | **none** | **ran** | **ran** |

   The not-found page is the one built page without a policy of its own: the build step looks at files named
   `index.html` only, and `404.html` is not one. It is served for every unknown address as a built file,
   outside the middleware that adds the policy to Worker-rendered pages (`frontend/src/middleware.ts:52-72`).
   The page does not echo the requested address, so this is a missing safety net, not an open door; it is
   still the one page where injected script would run. All 685 other built pages carry the policy with a hash
   for each inline script (`policy-inventory.log`: 686 HTML files, 685 with exactly one policy, `404.html`
   the only exception).

## Acceptance criteria

### A. The four page suites run end to end locally and on the live site

1. **One command, local run.** Given nothing is listening on the dev-server and backend ports, when
   `VYOTISH_BACKEND_DEV_VARS=<settings file> bun qa/run-suites.mjs` runs, then it starts the backend's own dev
   server and the site's dev server, prints `PASS s13`, `PASS s14`, `PASS s16` and `PASS place-picker`, exits
   0, and stops both servers. Before: `FAIL` for all four
   (`qa/evidence/qa-cleanup-csp-17-12/local-stack-unchanged-suites.log`: exit 1 after 19 s, 36 s, 3 s, 33 s).
2. **Live run.** `QA_BASE=https://vyotish.com bun qa/run-suites.mjs` starts nothing locally and the four
   suites run against the live site. Before: S13, S14 and place-picker had the address written into the file,
   and only S16 read an environment variable (`HZ_BASE`).
3. **One name for the address, and every address slashed.** All four suites read `QA_BASE` (default
   `http://127.0.0.1:4321`); `qa/e2e-s16-datetime.mjs` stops reading `HZ_BASE`. Every address a suite opens
   ends with `/`: the 20 in S16 (12 direct, 8 passed to its `axe` step) and the 9 in place-picker (5 direct, 4
   in its lists). The one other such literal, place-picker line 261, checks the address the browser landed on
   (`page.url().includes("/panchang/mumbai")`) and is true with the slash, so it stays.
4. **A wrong address stops the suite at once, with the reason.** When a page does not answer 200, the suite
   ends with a message that names the address and the status, and says how to start the site. Proven on a
   stopped server (connection refused) and on an unslashed address (404). Before: a `TypeError` on the first
   check (S16, 3 s) or a 30-second click timeout (S14, place-picker).
5. **A refused API call is reported as such.** When the browser refuses the page's API calls, a failing S14 or
   place-picker run says so, with the browser's message. Proven once in the old setup (dev-server page calling
   the deployed backend). Before: a click timeout with no mention of the cause.
6. **No assertion is weakened.** In the four suites the diff touches only the base address, the step that
   opens a page, the path literals (a slash added) and the failure report. A suite that still fails for a
   product reason is reported as such, not adjusted.

### B. The backend's `dev` command works and the deployed bundle does not change

7. `bun run dev` in `backend/` (with the settings file named by the environment or `.env`) answers `/health`
   with 200 and `/api/v1/settings` with 200 and `Access-Control-Allow-Origin: http://127.0.0.1:4321` for a
   request from that origin. It listens on `127.0.0.1` only, and still answers after a source file changes.
   The loopback switch is set inside `scripts/dev-local.ts`, at the `app.fetch` call — not in a shell prefix
   and not in the owner's settings file. The comment at the top of that file, which repeats the wrong
   explanation, is corrected. `src/index.ts` is not modified. Before, on the old command with dummy settings
   (`backend-dev-before.log`): `/api/v1/settings` 503 with and without the origin header, no
   `Access-Control-Allow-Origin`, listening on all interfaces. `backend/README.md` names the command, the port
   and the loopback origins.
8. `bun test`, `bun run lint` and `bun run typecheck` pass in `backend/`. `scripts/dev-local.ts` lies outside
   the folders `bun run lint` reads (`src test`), so it is also checked once by hand for this change
   (`bunx biome check scripts/dev-local.ts`). The files the Worker is built from (`backend/src/**`,
   `wrangler.jsonc`) have no change, so the deployed bundle is the same.

### C. The sweep passes on a correct build and still stops what it was written for

9. `bun qa/dist-sweep.mjs` on a current build prints `CLEAN`, exits 0 and states how many storage picture
   addresses it accepted (36 occurrences — four distinct addresses on fourteen pages — on the build of
   frontend `0d4074f`). Before: `FINDINGS: 36`, exit 1.
10. **The allowance is narrow.** On a scratch copy of the built output (`DIST=<copy>`): the provider's name in
    page copy is a finding; the storage host name with another bucket or path, outside quotes, or in a script
    file is a finding; the unchanged copy is clean.
11. **Every built page carries the script policy.** The sweep checks each HTML page of the built output: one
    policy, with `script-src` listing `'self'`, with `script-src-attr 'none'`, and with a hash for every
    executable inline script in the page, hashed as the build hashes it (the script text as written, line
    endings normalised, not trimmed). On a scratch copy: a page without the policy, a page with a hash
    dropped, a page whose inline script was changed after the policy was written, and a page with two
    policies are each a finding; the unmodified build is clean. The sweep keeps its own copy of the rule, so
    a mistake in the frontend's `inlineScripts` cannot hide behind it.

### D. The not-found page carries the script policy

12. After `bun run build` in `frontend/`, `dist/404.html` carries exactly one policy with a hash for each of
    its five executable inline scripts. Before: none.
13. **In a real browser**, with the built file served the way the live site serves it (status 404, base policy
    in the header):
    - the page's own scripts still run — checked on the consent button, which one of the inline scripts
      handles;
    - an injected inline script and an injected click handler do not run;
    - the browser reports no policy message about the page's own scripts.

    Before, on the live site and on the local stand-in: both injections ran (`not-found-page-before.log`).
14. **The rest of the build is unchanged.** Comparing the new build with the build of `0d4074f` taken before
    the change, `404.html` is the only file whose content differs, or every other difference is listed and
    explained. Both builds are made on 17 December, so a date-bearing file has no reason to differ; if a
    generated file does differ (the sitemap, `_worker.js` or `index.js`), its diff is read before it is
    accepted.
15. **Proof now, permanent unit test later.** The policy is proven on the built output — by the sweep's
    independent check (criterion 11) and in the browser (criterion 13). The unit test of the new build-step
    function (`bun test scripts/public-response.test.ts`) follows the project's timing rule, as the unit test
    of the home-page change did: it is written after the owner has confirmed the not-found page on the live
    site. Its scope is fixed here so it is not re-decided: the policy is written once, right after the
    charset meta, where every page has it; an existing policy is replaced, not duplicated; scripts with a
    `src` and JSON-LD blocks are not listed; the script text is passed on untrimmed. Hashing is not covered
    by that test — it stays in the build script (`node:crypto`), and the sweep's check covers it on every
    real build.
16. After the release (owner-gated), the live probe on a missing page shows the same result as criterion 13.
    Until then the Release section below says "not released".

### E. Records

17. `CHANGELOG.md`, `docs/plan/epics.md` and `docs/seo-runbook.md` §1 say how to run the suites and what the
    sweep now checks. The wrong 16 December statement — built pages carry no script policy — was never
    written into a tracked file. It is corrected in my session notes outside the repositories; within them,
    the Description above holds the measured position. For context, the audit record VY-004
    (`docs/plan/story-audit-phase-1.md:39`: "Each HTML document has a script policy with hashes") becomes
    fully true with this change; the older story is not rewritten.

## Technical notes

**Frontend guidance (frontend/AGENTS.md).** Modern Web Guidance was searched ("content security policy",
"inline script hash") and the `security` guide retrieved (17 December). It names SHA-256 script hashes as the
policy form for static HTML, which is what this project already does; the change extends the existing
mechanism to one more file and adds no browser API, HTML, CSS or visible behaviour. No other guide applies,
so no fallback or browser-support requirement arises from the guides.

**Why the not-found page is fixed in the build step.** The middleware cannot see this answer: the file is
served as a static asset. `frontend/scripts/finalize-cloudflare-output.ts` already writes the policy into
every `index.html`. The same step now also writes it into `404.html`. The three lines that build the `<meta>`
move, unchanged, into one function `pageWithScriptPolicy` in `frontend/src/lib/public-response.ts`, next to
`inlineScripts` and `scriptPolicy`, so the build step uses it for both kinds of file and a unit test can
reach it. Hashing stays in the build script (`node:crypto`), so the Worker's bundle gains no Node import.

**Risk.** The policy also forbids inline event-handler attributes (`script-src-attr 'none'`), as on the other
685 pages. The not-found page has none (`grep -o ' on[a-z]*="' dist/404.html` is empty) and uses the same
layout as every other page. If the build ever produces no `404.html`, the build step stops with a clear
message, like the existing check for the admin login page. The live not-found answer was `cf-cache-status:
DYNAMIC` with `Cache-Control: public, max-age=0, must-revalidate`, so no edge cache holds the old file after
the release; Pages propagation itself can take a few minutes, as on earlier releases.

**Local proof of the not-found page.** `bun run preview` needs Node for `wrangler pages dev`, which this
workstation does not have. The proof uses a scratch static server that serves the built `404.html` for an
unknown address with status 404 and the base policy from `dist/_headers` — the form the live site returned —
and the same browser probe as for the live site. The live probe is repeated after the release.

**Backend.** `scripts/dev-local.ts` has been in the backend since 28 November 2026: no default export, one
explicit server on loopback. It is not imported by the Worker entry, so it is not part of the deployed bundle.
`dev` now runs it under `--hot`, and it passes `ALLOW_LOCALHOST_CORS: "true"` with the other settings at the
`app.fetch` call. `bun --hot` is safe on this file: with no default export Bun starts no server of its own,
and a change re-evaluates the module in the same process on the same port (`hot-reload-log.txt`). The dead
local block at the end of `src/index.ts` is left as it is, so that this story changes nothing the Worker is
built from; its removal is a follow-up. `backend/test/app.test.ts` already covers the loopback switch; the
dev script itself starts a server when run, so it is verified by running it (criterion 7), not by a unit test.

**Why not the one-word fix.** `bun --watch src/index.ts` keeps the file's own server answering, so it would
cure the settings and the origin rule. But `src/index.ts` binds all interfaces, and the process carries the
full settings file, service-role key included. `dev-local.ts` binds loopback for exactly that reason, and it
already exists; the change is one line in `package.json`.

**The runner starts the backend the same way.** `qa/run-suites.mjs` (untracked, written on 17 December) starts
the backend with `--hot src/index.ts` today, the broken command, and its comment repeats the wrong
explanation. It now starts `scripts/dev-local.ts` exactly as `dev` does, with the same settings file. Without
this, criterion 1 cannot pass.

**Settings and secrets.** The runner passes the settings file to the backend process only (`--env-file`) and
never reads, prints or writes it. The service-role key stays in that file and in Worker secrets.

**Shared suite helper.** `qa/suite-page.mjs` holds the base address, the page-opening step and the
refused-API note, so the four suites do not each carry a copy. No shared helper existed in `qa/` before.

**Sweep rule for the storage host name.** In HTML only, the sweep accepts the provider's name inside a quoted
public picture address of this project (`https://owgszyhxvyomxyxhoeed.supabase.co/storage/v1/object/public/media/…`),
counts what it accepted, and reports every other occurrence. Script files are unchanged.

**Tracked files that test runs rewrite.** `qa/evidence/s13-calculators.json` is tracked and is written by
every S13 run. It is restored to the committed version before any commit, and the same check is made for
`qa/report.json` and the screenshot folders the other suites write.

**Not in this story (follow-ups).** The unit test named in criterion 15; the dead local block in
`backend/src/index.ts`; CI runs no unit, sweep or policy gate; the share image of four blog articles points at
storage addresses instead of `/images/og/`.

## Test plan

| # | Check | Before | After (to be filled from the logs) |
| --- | --- | --- | --- |
| 1 | `bun qa/run-suites.mjs`, local | four FAIL (19 s, 36 s, 3 s, 33 s) | PASS all four (21 s, 65 s, 56 s, 128 s), exit 0, servers stopped |
| 2 | `QA_BASE=https://vyotish.com bun qa/run-suites.mjs` | not possible for three suites | PASS all four (39 s, 66 s, 51 s, 125 s), exit 0 |
| 3 | wrong address: stopped server; unslashed address | TypeError / 30 s timeout | PASS, explicit connection and 404 diagnostics |
| 4 | refused API call, old setup (S14) | click timeout, no cause | PASS, refused URL and browser CORS message |
| 5 | backend `bun run dev`: health, settings with loopback origin, loopback only, after a change | 503, no allow header, all interfaces | PASS, real settings 200, loopback only, same process after change |
| 6 | backend `bun test`, `bun run lint`, `bun run typecheck`, `bunx biome check scripts/dev-local.ts` | | PASS, 987 tests, zero failures, all gates exit 0 |
| 7 | `bun qa/dist-sweep.mjs` on `frontend/dist` | `FINDINGS: 36` | CLEAN, 733 files and 686 HTML policies, 36 allowed URLs (4 distinct, 14 pages) |
| 8 | sweep mutations on a scratch copy (storage rule, four policy cases) | | PASS, 17 cases including two clean controls and four review regressions |
| 9 | built `404.html`: policy present; browser: own script runs, injected blocked | live: injected ran | PASS, HTTP 404, one policy, consent and theme work, zero own-script errors, both injections blocked |
| 10 | new build against the build of `0d4074f` | | PASS, five differences explained below |
| 11 | frontend: `bun test` (existing unit tests), `bun run lint`, `bun run check`, `bun run check:icons`, `bun run check:seo` | | PASS, 73 tests, lint exit 0 (20 warnings), Astro 0 errors/0 warnings/7 hints, icons passed, SEO 0 failures/320 warnings |

## Review — story (17 December 2026, independent review agent)

**Approve with changes.** The reviewer checked the story against the code, the built output and the running
site, with read-only probes of their own, and confirmed all three diagnoses and the fix directions. Thirteen
findings, all applied to this text before any code changed:

1. *Blocker.* The story did not say that its own runner, `qa/run-suites.mjs`, starts the backend with
   `--hot src/index.ts` — the broken command — so criterion 1 could not pass as written. Now stated in
   Technical notes: the runner starts `scripts/dev-local.ts` as `dev` does, and its comment is corrected.
2. The counts of unslashed addresses were too low (12 and 5). Measured with `unslashed-addresses.mjs`: 20 in
   S16 (12 direct, 8 passed to `axe`) and 9 in place-picker (5 direct, 4 in its lists); a tenth literal there
   (line 261) is an assertion on the resulting address and stays. Criterion 3 now names the mechanism — every
   literal gets its slash.
3. The CORS evidence named `api-call-probe.log`, which shows a local backend started the old way, not the
   deployed one. The deployed backend was measured again (`deployed-backend-cors.log`) and the two cases are
   now described separately.
4. Criterion 15 claimed more than a unit test can check ("hashed as written" — hashing stays in the build
   script), placed the policy "first in `<head>`" (it goes right after the charset meta), and ignored the
   project's timing rule for permanent tests. Rewritten: proof now from the sweep and the browser; the unit
   test follows after the owner has confirmed the not-found page on the live site.
5. Criterion 2's "before" named two suites; three had the address written into the file (S13, S14,
   place-picker). Corrected.
6. Criterion 9 now says "36 occurrences — four distinct addresses on fourteen pages".
7. Criterion 17's "corrected wherever it was written down" named no target. The wrong statement is in no
   tracked file; the target is now named (my session notes outside the repositories), with VY-004 for context.
8. Said where `ALLOW_LOCALHOST_CORS` is set, and that the stale comment at `scripts/dev-local.ts:2-6` is
   corrected (criterion 7).
9. `qa/evidence/s13-calculators.json` is a tracked file that S13 rewrites on every run. Recorded: it is
   restored to the committed version before any commit.
10. The Bun evidence rested on files that copy the entry's shape, and one sentence had the actors the wrong
    way round. `backend-dev-before.log` (the backend's own command) is now the primary evidence and the
    experiment the explanation; the sentence is corrected.
11. Recorded why not the one-word fix `bun --watch src/index.ts`, and that the dev script is outside what
    `bun run lint` reads.
12. Added the residual-risk lines (build comparison and date-bearing files; the 404 answer's cache headers;
    `--hot` on the no-default-export shape).
13. Wording: "dev server", and the long sentences in criterion 13 and the Description are split.

## Change notes — implementation (17 December 2026)

**What changed, by repository.**

- Backend: `scripts/dev-local.ts` (sets `ALLOW_LOCALHOST_CORS: "true"` at the `app.fetch` call; the comment
  at its top no longer repeats the wrong explanation), `package.json` (`dev` runs
  `bun --hot scripts/dev-local.ts`), `README.md`. Nothing under `backend/src` and not `wrangler.jsonc` is
  touched, so the Worker's bundle is the same.
- Meta, suites: `qa/suite-page.mjs` (new: `BASE`, `gotoPage`, `watchRefusedApiCalls`), `qa/run-suites.mjs`
  (starts `scripts/dev-local.ts` exactly as `dev` does, with the settings file passed to that process only),
  the four suites on the helper (S16 no longer reads `HZ_BASE`), `qa/dist-sweep.mjs`.
- Frontend: `src/lib/public-response.ts` (`pageWithScriptPolicy`, new) and
  `scripts/finalize-cloudflare-output.ts` (uses it for every `index.html` and for `404.html`, and stops the
  build when `404.html` is missing).

**Beyond criterion 6: what else the suites' diff holds.** Criterion 6 allows four kinds of change in the suites.
With only those, three of the four still fail on the local stack — on expectations that later product changes
had made untrue, and once on a defect in the suite itself. Each such expectation is updated, with a comment
at its place that names the change:

| Suite | Check | Was | Now | Why |
| --- | --- | --- | --- | --- |
| S13 | FM-2 rows; destiny-33 chips and rows; destiny-1947 chips | `has("A") && has("B")` | `all(has("A"), has("B"))` | A defect in the suite, not a product change: `has("A")` is a function, so the chain was only ever its last member and the earlier expectations were never checked. `all` evaluates every one. Stricter. |
| S14 | mangal-dosha MD2, verdict | `includes("Manglik")` | `=== "Dosha cancelled"` | frontend `d17863d` (2 December 2026): a cancelled dosha reads "Dosha cancelled"; "Manglik" only when it stands. The case's input cancels it. Stricter. |
| S16 | D-08 | hidden value `11:30` | hidden empty, field invalid, message "Select AM or PM." | frontend `ccf66b1` (22 November 2026, the owner's find): a 12-hour time without AM or PM is incomplete. D-22a and D-28a of the same suite already pin this rule. |
| S16 | D-20 | time `10:30` | PM clicked before the submit; time `22:30` | Same change: the form no longer submits without AM or PM. The check now also proves the 24-hour conversion. |
| S16 | D-20 (the route) | glob `**/api/v1/kundli` | a pattern that allows a query string | frontend `1f3832c` (3 December 2026): the request is `POST /api/v1/kundli?lang=…&report=full`. A `**/…` glob does not match a query string, so nothing was intercepted and the body read `null`. |
| S16 | D-32, D-35 | fields read from the query string | fields read from a JSON body | frontend `1f3832c`: calculators send their fields as a JSON body. |
| S16 | D-13, D-14 | year `2026`; `1` disabled month | both computed from the day of the run | The calendar follows today's date: D-14 failed today (no month left after December) and D-13 would have failed from 1 January. |
| place-picker | P-04 | blur to `h1` | blur to `#kundli-title` | Dev server only: Astro's dev toolbar adds its own heading elements — `h1` resolved to five, and the click was refused. The page's own heading id is unambiguous on both servers. |
| place-picker | P-05 | `[data-k-error]` hidden | `[data-k-error]` empty | frontend `1f3832c`: the kundli error element is an always-present empty live region, without `hidden`. "Stays empty" still proves the page's handler never ran; it writes its place error there. |

None of these is easier to pass than the line it replaces; two are stricter (the S13 chains, the S14 verdict)
and one proves one thing more (D-20). The `check` step of S13 and S14 is as it was. S16 takes only the
page-opening step from the helper, not the refused-API watch: its API calls are answered by routes the suite
sets itself, so there is no call the browser could refuse. The runs that led here are in the evidence folder:
`local-stack-suites-stale-expectations.log` (address, slash and CORS repaired: S13 passes, S14 one check,
S16 five, place-picker stops at P-04), `local-stack-suites-run2-two-stale-checks.log` (D-20 and P-05 left).

## Review — code (17 December 2026)

BMAD code review by the resuming agent, using the reviewed story, the project decisions and the frontend's Modern Web Guidance `security` guide already retrieved for this change. The suite assertion changes were checked against the implementation notes and passing local/live runs. The local backend binds loopback, receives its settings only in its own process and leaves Worker sources unchanged. The finalizer reuses the same policy and hash mechanism for `index.html` and `404.html`.

Review found four ways the sweep could incorrectly accept an unsafe policy: a duplicate directive whose first occurrence controls the browser, an overriding `script-src-elem`, `'none'` mixed with other event-handler sources, and an inline script with `data-src` mistaken for an external script. The sweep now rejects each of these, using actual attribute matching for `src` and `type`. All four planted cases are detected, and all earlier cases and clean controls still pass. This is a QA-only correction. No other blocking code findings remain.

Evidence is under `qa/evidence/qa-cleanup-csp-17-12/` (local): `backend-dev-after.log`, `backend-gates.log`, `local-stack-suites-final.log`, `live-suites.log`, `helper-proofs.log`, `build-after.log`, `frontend-gates.log`, `sweep-after.log`, `policy-inventory-after.log`, `sweep-mutations-after.log`, and `not-found-page-after.log`.

**Build comparison (criterion 14).** The original and final fingerprints differ in five files. Removing the new CSP meta from `404.html` reproduces the original SHA-256 exactly. The two RSS files reproduce their original SHA-256 exactly when only `lastBuildDate` is replaced with the recovered UTC build times (02:37:28 and 02:37:44); the shared RSS builder uses the time of the build, including seconds. Replacing the manifest import in `astro-entry.mjs` with its original filename also reproduces its original SHA-256 exactly. The original manifest bytes were no longer retained. Rebuilt the baseline source `0d4074f` in the same frontend directory and inspected the serialized manifest field by field: only the generated AES-GCM key and hashed entry/asset names differed. Astro generates a fresh key on each build unless `ASTRO_KEY` is supplied. After normalizing those generated fields, all manifest data is identical and both manifests list 989 assets. The original fingerprint comparison confirms all other asset files have identical bytes, so the changed manifest name and paired entry import are expected build output. Proofs: `build-comparison.log`, `manifest-comparison.log`, `dist-fingerprint-before.txt`, `dist-fingerprint-after.txt`.

## Dependencies · deploy

- `Astro-Backend`: `package.json` (`dev` script), `scripts/dev-local.ts`, `README.md`. A push deploys a
  Worker whose bundle is unchanged.
- `Astro-Frontend`: `src/lib/public-response.ts`, `scripts/finalize-cloudflare-output.ts`. A push builds
  vyotish.com (D8).
- Meta: `qa/suite-page.mjs`, the four suites, `qa/run-suites.mjs`, `qa/dist-sweep.mjs`, this story,
  `CHANGELOG.md`, `docs/plan/epics.md`, `docs/seo-runbook.md`.

## Release

Backend `c75ae4b` pushed to `main`, CI run [50016949442](https://github.com/bhatisanjay28/Astro-Backend/actions/runs/50016949442) succeeded. Cloudflare Worker deployment `6705f8c1` serves version `276f5323` at 100% and production `/health` returns status `ok`. The health endpoint also reports `panchang_warm.last_run: null` and `stale: true`, which is a separate operational finding for follow-up.

Frontend `44d2bae` pushed to `main`. Production Pages deployment `f737ce0c-cd9f-4d9a-a1e2-04132d0f2123` succeeded, as did [Frontend CI run 50017259528](https://github.com/bhatisanjay28/Astro-Frontend/actions/runs/50017259528). The first browser check during edge propagation still served the earlier 404. On a fresh missing URL at 14:41 IST the page returned HTTP 404 with one meta CSP, dark theme and consent dismissal working, zero errors or policy messages for its own scripts, and both injected scripts and handlers blocked. Evidence: `not-found-page-live-release.log`.

Criterion 15 follow-up: after the verified live result, the owner's authorization to complete the story covers the permanent test of policy placement, replacement/idempotence, external and JSON script exclusion, and preserving inline script text with normalized line endings. `scripts/public-response.test.ts` adds four passing tests (77 total frontend tests, 0 failures); its individual Biome check passed. Follow-up frontend commit `9ca74e8` contains only this test. Pages deployment `45dd1709-5077-4721-8f83-9b26b8bc16ce` and [Frontend CI run 50018371951](https://github.com/bhatisanjay28/Astro-Frontend/actions/runs/50018371951) both succeeded.

All four live E2E suites were rerun on the released site: S13 (27 s), S14 (63 s), S16 (48 s, 59 checks), place-picker (119 s, 28 checks), all exit 0 (`live-suites-release.log`). The release-generated screenshot and JSON files were saved under local evidence and restored in the tracked working tree before the Meta commit. Astro check, icon and SEO gates were rerun after the test-only commit, with zero failures.

Final production browser proof after the follow-up deployment at 14:47 IST confirms HTTP 404, one script policy, working theme and consent, no own-script errors, and both injections blocked (`not-found-final.log`). Worker health remains `ok`, horoscope publishing reports success, and the local QA ports are free. All acceptance criteria are complete.
