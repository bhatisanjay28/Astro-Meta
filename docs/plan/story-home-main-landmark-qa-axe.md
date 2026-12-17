# Story — One main landmark on the home page, and axe injected where the CSP allows it (BMAD)

**Epic:** QA follow-up to the zodiac icon release (D19) · **Priority:** P2 · **Effort:** S
**Status:** DONE — released 17 December 2026: frontend `0d01d35` and `0d4074f` on `main`, live on
vyotish.com from 08:14 IST; every live check passed (see "Release" at the end).
**Consent:** the owner asked for the remaining work to be finished without waiting for them — "i am going
to sleep. continue and finish all tasks." (17 December 2026) — which is taken as consent to commit and push
this story once every gate and the code review have passed (a push to `Astro-Frontend/main` builds
vyotish.com, D8). A failed gate means that part is not pushed.

## Description

Two findings left over from the zodiac icon release (16 December 2026). The owner asked for both to be
fixed the same evening ("make these changes and continue our task").

1. **The home page has two `main` landmarks.** `frontend/src/layouts/Base.astro:240` wraps every page in
   `<main id="main-content">`, which is also where the skip link leads (`Base.astro:235`).
   `frontend/src/components/pages/HomePage.astro:190` opens a second `<main>` inside it. HomePage is
   rendered by `pages/index.astro` and `pages/hi/index.astro` only, so `/` and `/hi/` are the two affected
   routes. axe 4.14.1 reports three best-practice rules for it on both pages in both themes —
   `landmark-no-duplicate-main`, `landmark-main-is-top-level` (`#main-content > main`) and
   `landmark-unique` (`#main-content`) — which is why the dev-server run of
   `qa/evidence/zodiac-icons/verify-icons.mjs` ended at 348 ok / 4 fail (`qa/evidence/zodiac-icons/dev-verify.log`).
   No WCAG A/AA rule is involved, so the suites that scan by tag (`qa/e2e-aria.mjs`, `qa/crawl.mjs`) never
   showed it.
2. **Five QA scripts inject axe in a way the site's Content Security Policy blocks.** The policy allows
   scripts from the site itself, the Turnstile and Analytics hosts, and hashed inline scripts
   (`script-src … 'sha256-…'`, `frontend/src/lib/public-response.ts`). `page.addScriptTag({ content })`
   adds an inline `<script>`, which the browser then refuses. On the dev server the middleware sets that
   policy on every page, so `qa/e2e-s13-calculators.mjs`, `qa/e2e-s14-calculators.mjs`,
   `qa/e2e-s16-datetime.mjs`, `qa/e2e-place-picker.mjs` and `qa/crawl.mjs` fail at that line. The crawler
   catches the error and stores it as a violation named `axe-error`: its report never holds real axe
   results, and its console summary does not mention it. `qa/e2e-aria.mjs`, `qa/e2e-contrast.mjs` and
   `qa/e2e-horoscope.mjs` had the same fault and were repaired in `876ddd0`; this story lines up the
   other five.

## Acceptance criteria

1. **One main landmark.** Given the site is served, when the HTML of `/` and `/hi/` is inspected, then the
   page contains exactly one `main` element and it is `#main-content` (before: two).
2. **No layout change.** Given the layout record of `/` and `/hi/` taken before the change (360 and 1280
   wide, light and dark; the box of every section, heading, paragraph, button and link inside
   `#main-content`, the page height and width, link colours, icon count), when the same record is taken
   after the change, then every value is identical. The only intended differences are the tag name of the
   inner wrapper (from `main` to `div`), the `main` count, and the recorded `flex-grow` of the inner wrapper
   (from 1 to 0: `main { flex: 1; }` no longer matches it; no visual effect, since its parent `#main-content`
   is a block container). Every other differing value fails the criterion.
3. **axe.** `qa/evidence/zodiac-icons/verify-icons.mjs` on the dev server ends at 0 fail (before: 4), with
   the three landmark rules gone from both pages. `qa/e2e-aria.mjs` reports the same failures as before
   the change and no new one.
4. **Crawler.** Given the dev server, when `qa/crawl.mjs` runs over its first eight pages
   (`--limit 8`, the limit the scratch runner uses; the full crawl is not needed to show the repair), then
   every HTML page has an `axeViolations` field on its record — an empty list, or the violations axe
   found — and none is `axe-error`. Before: eight `axe-error` entries and no real result.
5. **S13 contrast step.** Given the dev server, when `qa/e2e-s13-calculators.mjs` runs, then it reaches
   step 8, prints one contrast line per page and theme (six) and writes `qa/evidence/s13-calculators.json`.
   Before: it stops at the injection line with the CSP error and writes nothing.
6. **The other three scripts.** Given the dev server, when the axe block of `qa/e2e-s14-calculators.mjs`,
   `qa/e2e-s16-datetime.mjs` and `qa/e2e-place-picker.mjs` is run exactly as it stands in the file, then it
   no longer throws the CSP error and returns axe results. These three suites cannot be run end to end on
   today's dev server — see "Older failures, not part of this story".
7. **Nothing else regresses.** `bun run lint` and `bun run check` in `frontend/` report the same result as
   before the change, `bun run build` succeeds, and the seven failing result cases of s13 are the same
   seven as before the change — no more.

## Technical notes

**Modern Web Guidance** (per `frontend/AGENTS.md`; guides retrieved 17 December 2026, copies in the
gitignored folder `qa/evidence/home-main-qa-axe/mwg/`):
- `accessibility` — "Use one `<main>` landmark per page … Avoid using multiple `<main>` elements on a
  single page. (1.3.1 Info and Relationships (Level A))".
- `html` — do not use more than one `banner`, `main` or `contentinfo` landmark per page.
- `security` — `script-src` is the core CSP directive against cross-site scripting; static inline scripts
  may pass through hashes. Read for context only: the QA scripts change, the policy does not.

**Fix 1 — `HomePage.astro`.** Line 190 `<main>` becomes `<div>`; line 704 `</main>` becomes `</div>`.
Nothing else depends on that element being a `main`: the only element rules for `main` in `frontend/src`
are `base.css:18` (`main { flex: 1; }`) and `base.css:83` / `:86` (`main a`, `main a:hover`); the file
has no `<style>` block; no script queries a `main` element. The inner element sits in a block container,
so `flex: 1` never had an effect on it (computed before the change: `display: block`, `flex-grow: 1`), and
the two link rules still match through `#main-content`. The change is expected to leave the layout as it
is; criterion 2 proves that instead of assuming it.

**Fix 2 — one line in each of five scripts.** Replace `await page.addScriptTag({ content: axeSrc });` with
a one-line comment and `await page.evaluate(axeSrc);` at `qa/crawl.mjs:166`,
`qa/e2e-place-picker.mjs:337`, `qa/e2e-s13-calculators.mjs:159`, `qa/e2e-s16-datetime.mjs:501` and
`qa/e2e-s14-calculators.mjs:241`. `page.evaluate` hands the source to the browser's debugging protocol,
which a page's CSP does not govern. axe's build assigns `window.axe`, so the calls that follow
(`window.axe.run(…)` in four scripts, `axe.run(…)` in s16) stay as they are. This is the statement the
three suites repaired in `876ddd0` already use.

`qa/e2e-kundli-revamp.mjs` and `qa/e2e-puja-picker.mjs` load axe by URL (`addScriptTag({ url })`), which
`'self'` may already allow. They are a different case, are not part of this story and were not checked.

**Older failures, not part of this story.** Baseline runs of the five scripts on the unchanged code
(`qa/evidence/home-main-qa-axe/baseline-*.log`, dev server on `http://127.0.0.1:4321`) show that three of
the four suites stop before their axe step, for reasons that date from 2 December 2026, when the Phase 1
audit fixes landed (frontend `d17863d`, backend `ca83196`):
- **Trailing slash.** `trailingSlash: "always"` makes the Astro dev server answer 404 for `/kundli` and
  `/matching`, the URLs `qa/e2e-s16-datetime.mjs` and `qa/e2e-place-picker.mjs` open. s16 stops at D-01
  (`st` is null); place-picker waits for `#k-place`. The headers of all four suites say they were written
  for the static preview server (`bun run preview`), where those URLs resolve.
- **CORS.** The backend now allows the site's own origins only, unless `ALLOW_LOCALHOST_CORS=true`.
  Measured against the live backend: a GET with `Origin: http://127.0.0.1:4321` is answered 200 with
  `Vary: Origin` and no `Access-Control-Allow-Origin`. The browser therefore blocks every API call from a
  local page: s14 stops in `submitBirth` waiting for the place list, and all seven result cases of s13
  return an empty verdict — four of them on pages that have no place field. `frontend/.env.example`
  documents the intended setup (a local backend behind `PUBLIC_API_BASE_URL`).

These need a QA clean-up of their own (slashed URLs; a local backend or the preview server to run against).
They are reported to the owner and left untouched here.

## Test plan

Permanent tests follow the project's timing rule: implementation first, tests after the owner has confirmed
the change works on the live site. Until then the evidence is scratch tooling in the gitignored folder
`qa/evidence/home-main-qa-axe/`:
- `layout-check.mjs` — the layout record of criterion 2 (`before`, `after`, `compare`).
- `run-five.sh <label>` — the five scripts one after another on the dev server, one log each, with exit
  codes.
- `axe-blocks.mjs` — criterion 6: cuts the axe block out of each of the three scripts as the file stands on
  disk and runs it on the dev server, where every page enforces the policy. The harness supplies the
  helpers the block needs, and its `open()` adds the trailing slash the suites omit (their slash-less URLs
  are a 404 on the dev server): the statement under test is the axe injection, not the suites' URL style.

Each run is made on the unchanged code first and repeated after the change, so that "no new failure" is a
comparison of two logs and not an impression.

## Review — story (17 December 2026, independent review agent)

**Approve with changes** — the reviewer checked the plan against the code and against the running dev
server, with a read-only probe of their own.

- *Blocker (story text only), applied:* `base.css:18` is `main { flex: 1; }`, so the inner wrapper's
  recorded `flex-grow` changes from 1 to 0 when it becomes a `div`. Criterion 2 claimed two intended
  differences and would have failed on its own comparison; it now names the third (no visual effect — the
  parent is a block container, which the reviewer confirmed live: computed `display: block` on the
  wrapper, `display: block` on `#main-content`).
- *Should fix, applied:* `qa/crawl.mjs:173` reads the axe result inside `if (axe)`, so a missing
  `window.axe` would leave no key and no error. Criterion 4 now requires an `axeViolations` field on every
  record, and states the crawl limit.
- *Note, applied:* the test plan now says that `axe-blocks.mjs` supplies its own helpers and adds the
  trailing slash.
- *Confirmed as planned:* `page.addScriptTag({ content: axeSrc })` is blocked by the policy and
  `page.evaluate(axeSrc)` leaves `window.axe` set (so the bare `axe.run` of s16 works); the three repaired
  suites already use that statement; only three `<main` tags exist in the frontend and `Admin.astro:61` is
  a document of its own; nothing in `frontend/src` queries a `main` element; the three landmark rules and
  their selectors; the trailing-slash and CORS causes of the older failures and their dates; s13 prints
  six contrast lines from one write at the end; the deploy note's cache values.

## Change notes — implementation (2026-12-17)

Both fixes are as the technical notes describe; nothing else in the product changed.

- **Fix 1** — `frontend/src/components/pages/HomePage.astro`: the inner `<main>` (line 190) and
  its closing tag (line 704) are a `<div>`, and the doc comment at the top of the file says why.
  Five lines added, two changed.
- **Fix 2** — one statement and one comment in each of the five scripts: `qa/crawl.mjs`,
  `qa/e2e-place-picker.mjs`, `qa/e2e-s13-calculators.mjs`, `qa/e2e-s14-calculators.mjs`,
  `qa/e2e-s16-datetime.mjs`. No other line of the four suites changed. No `addScriptTag({ content`
  is left under `qa/`.
- **Crawler, one branch more after the code review** — `qa/crawl.mjs` wrote the axe result only
  when `window.axe` had answered. A page where it never answered got no `axeViolations` field at
  all, which reads in a report like "nothing to report". An `else` branch (three added lines) now
  writes an `axe-error` entry with its reason, so a missing result cannot pass as a clean one.
- **Scratch harness, one adjustment:** `axe-blocks.mjs` found each block by the old injection
  line. It now finds it by either statement, so the same harness serves the before and the after
  run.

### Verification (after the change, on the dev server; before values from the baseline runs)

Logs in `qa/evidence/home-main-qa-axe/` (gitignored): `after-*.log`, `layout-after.log`,
`layout-compare.log`, `layout-shot-diff*.log`.

| # | Check | Before | After |
|---|-------|--------|-------|
| 1 | `main` elements on `/` and `/hi/` | 2 | **1**, and it is `#main-content` |
| 2 | Layout record: 12,191 values over eight page records (both pages × 360 and 1280 wide × light and dark) | — | **26 differ, all intended** — the record's label and time (2), and on each record the `main` count (from 2 to 1), the wrapper's tag (from `MAIN` to `DIV`) and its `flex-grow` (from 1 to 0). Every box, page height (17,660 / 16,326 / 7,591 / 7,217 px), section count (12), link count (44), link colour and icon count (12) is identical |
| 2 | Full-page screenshots of the same eight records | — | The four 360-px shots are byte-identical. The 1280-px shots differ in 1–2 pixels (English) and 249–257 pixels (Hindi — 0.003 % of the page, at most 7 levels of 255). A control, the changed code photographed twice, differs the same way (1 / 2 / 258 / 1 pixels): rendering noise, not a layout change |
| 3 | `qa/evidence/zodiac-icons/verify-icons.mjs` (eleven places, both themes, axe on each) | 348 ok, 4 fail | **352 ok, 0 fail**; the three landmark rules are gone from `/` and `/hi/` |
| 3 | `qa/e2e-aria.mjs` | 3 failures (combobox assertions) | the same 3; nothing new |
| 4 | `qa/crawl.mjs --limit 8` | eight records with `axe-error`; eight CSP "inline script" console errors | **no `axe-error`**; every record holds an `axeViolations` list (all empty — no WCAG A/AA violation on the eight pages); no CSP error; console errors from 28 to 20; every other recorded value identical |
| 4 | Does the repaired crawler report a violation? (`crawl-proof-server.mjs`) | — | Yes. On a scratch page with an image without `alt` and low-contrast text, served behind `script-src 'self'`, the report holds `image-alt` (critical) and `color-contrast` (serious) |
| 4 | Does the crawler fail closed when axe does not answer? (`crawl-failclosed.ts`, added after the code review) | — | Yes. A copy of the crawler whose injection line sets no `window.axe` records `axe-error` on **8 of 8 pages** ("axe did not run: window.axe is missing after the injection"). The unchanged crawler on the same pages: no `axe-error`, a field on 8 of 8, 0 violations, no CSP error, and every recorded value equal to the 00:41 run (timings left out) |
| 5 | `qa/e2e-s13-calculators.mjs` | stops at the injection line; writes no file | reaches step 8: **six contrast lines, all pass**; `qa/evidence/s13-calculators.json` written; the same seven result cases fail (empty verdicts — CORS, below) and no more |
| 6 | The axe block of s14, s16 and place-picker, as the files stand (`axe-blocks.mjs`) | three blocks threw | **ALL BLOCKS RAN**: s14 eight results (four calculator pages, both themes), s16 nine (D-48 … D-56), place-picker P-13 — all clean |
| 7 | `bun run lint` / `bun run check` / `bun run build` in `frontend/` | 20 warnings + 4 infos / 0 errors, 7 hints / exit 0 | the same / the same / exit 0 |

Notes from the runs:

- The s14 log shows one Playwright line more than its baseline ("waiting for navigation to
  finish"): the click at line 67 waited while a navigation was still pending. Same line, same
  cause — a timing difference only.
- The crawler's console summary still does not print axe findings; they are in `qa/report.json`
  only, as before this story.
- Every run of these scripts overwrites tracked files (`qa/report.json`, `qa/evidence/*.png`,
  `qa/evidence/s13-calculators.json`). They were restored after the runs, with copies kept in the
  evidence folder; the S13 file committed on 28 November 2026 (all pass, against a working
  backend) is left as it is.

## Review — code (17 December 2026, independent review agent, before any commit)

**Approve with changes.** The reviewer read the home page change, the five script repairs, the
zodiac icon gate and the generator that were waiting for this release
([zodiac-icons.md](zodiac-icons.md), "Tests"), and ran mutations of their own
(`scratch-review-code/` in both evidence folders, gitignored). Findings and what was done:

| # | Finding | What was done |
|---|---------|---------------|
| 1 | The icon gate did not go far enough. It compared three of the seven attributes the component writes (`fill`, the viewBox, line caps and joins were not looked at); a pair page that drew nothing passed; an icon that had lost its class was simply not counted | The gate reads each icon's attributes into a map and compares all seven; a pair page that draws nothing fails ("draws nothing, expected …"); an icon without the class is not an icon, so the pair page reports what it draws against what its address says |
| 2 | An icon could point at another file or element (`href`, `<use>`, `<image>`, `url()`) without the gate seeing it — the "no extra request" claim rested on a one-off check | Every icon is checked for a reference in its opening tag and in its children ("an icon carries a reference to another file or element") |
| 3 | The generator carried the Tabler version as constants inside the script and did not check its arguments | `bun scripts/prepare-zodiac-icons.ts <folder> <tag> <commit of that tag>`. A missing or malformed tag or commit is a usage error (exit 2, nothing read or written); a version other than v3.59.0 prints a reminder that the unit test pins v3.59.0 |
| 4 | The generator wrote the list to disk and formatted the file afterwards — an unformatted file was on disk in between — and would have let `bun x` fetch a formatter when none is installed | The list is formatted through the repo's formatter by standard input before the first byte is written; when the formatter is not installed the generator stops (exit 1, nothing written) |
| 5 | The gate's page address was derived by stripping `index.html` loosely, so a file named `…-myindex.html` lost its ending | The address now comes from the path with its separators normalised and `index.html` removed only where it is a folder's index (`/(?<=\/)index\.html$/`) |
| 6 NIT | `qa/crawl.mjs` gave a page where `window.axe` never answered no `axeViolations` field at all | The `else` branch in the change notes, and the fail-closed row in the verification table |

**Re-proof after the fixes** (the harnesses are the ones above, extended):

- *Gate* — `gate-mutation-17-12.log`: **28 of 28 broken cases caught, 2 controls green** — the
  nine of the first proof and, for the findings above, a pair page that draws nothing, an icon
  that loses its class, each of the four new attributes altered and removed, `<use`, `<image>`
  and a `url()` inside an icon. The controls (another SVG on the page that carries an `href`; an
  icon whose attributes come in another order) are not flagged.
- *Generator* — `generator-proof-17-12.log`: **10 of 10** — the clean run reproduces both
  committed files byte for byte; three dirty copies, four malformed command lines and a missing
  formatter are refused with nothing written; another tag and commit change exactly one line in
  each file.
- *Crawler* — `crawl-failclosed.log`: **3 of 3** (the fail-closed row above).

Three things happened on the way, kept here because they are the kind that repeat:

- **A review suggestion that was wrong, caught by the gate itself.** For finding 5 the reviewer
  proposed `/(?:^|\/)index\.html$/`. Applied, the gate failed on the untouched build — `hubs 0/4`
  — because that expression swallows the slash before `index.html`: `horoscope/index.html` became
  `horoscope`, no address kept its closing slash, and no hub matched. Checked after the fact on
  the build (`route-regex-debug.log`): the proposed form gives `horoscope`, the look-behind in
  the file gives `horoscope/`. The gate's own hub check is what turned it into a visible failure.
- **Two "not caught" cases in the first re-proof were the harness, not the gate.** The hubs draw
  their icons 20 px wide and a pair page 22 px; two size cases looked for `22` on a hub page, so
  they changed nothing. Moved to a pair page, both are caught.
- **Two new scripts failed Biome's formatter** (lines over 100). `bun run lint` covers `src/`
  only, so nothing had said so. Both were formatted with `bun x biome format --write` (checked
  against copies taken before: formatting only), and `bun x biome check` on the three new scripts
  is clean. Every proof was run again afterwards.

### Second review — the six fixes above (17 December 2026, same independent review agent)

**Approve with changes.** Every fix above was confirmed correct and every proof figure was
reproduced by the reviewer's own runs (gate 28 with 2 controls, generator 10, crawler 3, unit test
73, the untouched build's counts). Three findings, and what was done:

| # | Finding | What was done |
|---|---------|---------------|
| R1 | *Should fix (minor).* The gate was glad of any positive square size — an icon at 21 px on a pair page passed | The size is pinned per page family: pair pages and compatibility hubs 22 px, horoscope hubs 20 px — the sizes the render sites give their icons; a page outside these families may draw any square size. Message: `an icon is 21 x 21, expected 22 x 22`. When the design changes a size, one value changes in the gate |
| R2 | *Nit.* An icon could hold a child that was not a path (`<title>`, `<desc>`, text, another shape) and pass | After the empty path elements are removed, anything left inside an icon is reported: `an icon holds <title>, not only its paths` — or another tag, or `text`. The class is still matched by token, on purpose: `class="zodiac-icon extra"` is an icon |
| R3 | *Nit, no action.* The generator's two writes are not one step: a crash between them would leave the new list beside the old licence | Left as it is. It is a tool run by hand, it refuses bad input before the first write, and its clean run is proven to reproduce both files; the next run repairs the pair |

Two more gaps came to light while the fixes were being proven, neither from the review:

- **The source half of the gate skipped six tracked text files.** It decided what is a text file by
  a list of extensions, and `.env.example`, `bun.lock`, `nginx.conf`,
  `public/manifest.webmanifest`, `scripts/subset-material-symbols.py` and `wrangler.jsonc` were
  not on it. Proven before the change: a glyph planted in `wrangler.jsonc` was not reported — the
  gate passed (`source-definition-before.log`: exit 0, 249 files). A file is text by its bytes
  now, no NUL byte in its first 8 KB and valid UTF-8, because a font or an image can hold the same
  byte pairs by coincidence. 255 files are read; of 296 tracked, the 41 that are not text are
  skipped. After: the same glyph is reported at `wrangler.jsonc:15`, exit 1
  (`source-definition-after.log`).
- **A bad value could hide behind the tail of an attribute name with a digit.** The reviewer's
  harness rebuilt an icon's opening tag with a doubled `>` (`…aria-hidden="true">>` — the text it
  kept ends in `>` and the rebuild adds another), and the gate, with R2 in place, rightly reported
  the stray `>` as text. But the case's real question — is `class` still found after an attribute
  name with a digit in it, as Astro writes (`data-astro-cid-pfkjl4rb`)? — turned up a way for the
  gate to pass something bad. The attribute reader took names of letters and dashes only, so from
  `data-x9aria-hidden="true"` it read `aria-hidden="true"`, and that hid a real `aria-hidden="false"`
  written before it. Proven before (`attr-name-before.log`: the gate passed, exit 0) and after
  (`attr-name-after.log`: `an icon has aria-hidden="false"`, exit 1). A name may hold digits now.
  Contrived, but it was the gate failing open, and the fix is one character class.

**Re-proof, second pass** (logs in `qa/evidence/zodiac-icons/`):

- *Gate* — `gate-mutation-17-12-d.log`, on the fresh build of the release: **44 of 44 broken
  cases caught, 5 controls stay green.** The cases of the earlier passes and, for this pass: a
  pair page's icon at 21 px and a Hindi pair page's at 24 px; a horoscope hub icon at 22 px and 24
  px; compatibility hub icons at 20 px and 21 px, each message naming the expected size; `<title>`,
  `<circle>`, text and `<script>` inside an icon; `aria-hidden="false"` behind a digit-bearing
  name's tail; a glyph planted in three tracked files — one with a listed extension
  (`scripts/nav-path.test.ts`), two without (`wrangler.jsonc`, `bun.lock`). The controls: the two
  of the first pass, `class="zodiac-icon extra"`, a digit-bearing attribute with a value before the
  class, and a scratch page outside the families drawing a 30 px icon (green, and gone afterwards).
  The harness also recounts the tracked files by the byte rule itself — 296 tracked, 255 text —
  against the gate's own count.
- *The reviewer's harness, run unmodified* (`delta-mutation-17-12-b.log`): its 21-px case and its
  `<title>` case now fail as they should (the size message also names the expected size); its
  thirteenth-icon case gives the two failures the reviewer predicted; cases 6 to 8 pass. Its cases
  2 and 4 carry the harness faults described above (20 px icons copied from a hub onto a 22 px
  pair page, which the gate now reports along with the signs; the doubled `>`), so they read FAIL
  there.
- *Unchanged:* generator 10 of 10, unit test 73, dist sweep 0 glyph findings (the 36 `[Supabase]`
  findings of 16 December remain), lint, check, build, link check (776 URLs), SEO gate (0 failures).

### Third review — the last three lines (17 December 2026, same independent review agent)

**Approve.** Three lines changed after the second review, so they went back before anything was
committed. The reviewer read each in place and ran the proofs again (the gate harness twice: 45 of
45 and 5 controls each time; generator 10 of 10; strict TypeScript on the three scripts: both
complaints gone).

| # | Change | Why | Proof |
|---|--------|-----|-------|
| 1 | Gate, attribute names: a name must begin after a space, tab or line break — `/\s([a-zA-Z_][-\w:.]*)="([^"]*)"/g` | The reviewer's optional remark of the second round: a name read with no boundary could begin in the middle of another, so `aria-hidden="false" 9aria-hidden="true"` passed — the tail of `9aria-hidden` was read as `aria-hidden` | `attr-name-before-2.log`: the gate passed, exit 0. `attr-name-after-2.log`: `an icon has aria-hidden="false"`, exit 1. The `data-x9aria-hidden` case still fails, and a digit-bearing attribute with a value before the class stays green |
| 2 | Gate: `pair?.groups?.a` and `pair?.groups?.b`, read once into `a` and `b` | Strict TypeScript: `pair` may be null, and `bun run check` does not look in `scripts/` — so `bun x tsc --strict` was run on the three scripts by hand | No behaviour change: both groups exist on every page the pair pattern matches. The harness's pair cases are caught as before |
| 3 | Generator: `i.paths.map((d) => q(d))` | `q` is `JSON.stringify`; handed straight to `map` it was given the index and the array as its second and third arguments | Output identical; `generator-proof-17-12-e.log`: 10 of 10, both committed files reproduced byte for byte |

**Re-proof, third pass:** `gate-mutation-17-12-e.log` — **45 of 45 broken cases caught, 5 controls
stay green** (the new case is the digit-start name); `generator-proof-17-12-e.log` — 10 of 10;
unit test 73; `bun x biome check` on the three scripts clean; `bun run check:icons` passed
(255 / 0 / 686 / 160 / 336 / 4 of 4).

- *A limit the reviewer named, not a finding:* an attribute written with no space before it
  (`width="20"height="20"` — a construct Astro does not emit) is not read by the gate. Every
  attribute the gate compares must be present with its exact value, so one that is not read fails
  as a missing one. Left as it is.
- *For whoever re-runs the proof:* it plants a glyph in `frontend/wrangler.jsonc`, and the Astro
  dev server restarts when that file changes. On 17 December such a restart met a scratch page the
  harness had just removed, and the server stopped (`ENOENT … other.html` in the
  `astro:server:setup` hook; nothing listens on 4321 afterwards). Run the proof with no dev server
  running, or restart the server afterwards.

## Dependencies · deploy

- The product change is one file. A push to `Astro-Frontend/main` builds vyotish.com (D8), so it waits for
  the owner's consent. `/` and `/hi/` are worker-rendered and cached at the edge for 60 seconds
  (`s-maxage=60, stale-while-revalidate=120`), so they switch within about a minute of the deploy.
- The five script repairs live in the Astro-Meta repo and go into the same release's meta commit.

## Release (17 December 2026)

With the consent recorded at the top of this story. The pre-push checklist of the
[runbook](../seo-runbook.md), section 1, was run first on the tree that was then committed — the
three new scripts were staged, as their count among the 258 shows
(`qa/evidence/zodiac-icons/release-17-12-*.log`): lint 0 errors (20 warnings, 4 infos — as before);
`astro check` 0 errors, 7 hints; unit test 73 pass; build exit 0; 776 sitemap URLs in the build;
SEO gate passed (320 warnings); **icon gate passed — 258 tracked text files, 0 glyphs; 686 public
HTML pages, 160 with icons, 336 icons, 4 of 4 hubs** (the three new scripts count now); dist sweep
733 files, 0 glyph findings (the sweep still exits 1 on the 36 `[Supabase]` findings of
16 December, none of them a glyph).

| What | Result |
|------|--------|
| Frontend, pushed to `main` at 08:10 IST | `0d01d35` — one main landmark on the home page (one file). `0d4074f` — zodiac icon tests: unit test, build gate, generator, `check:icons` (four files; nothing in `src/`) |
| Frontend CI for `0d4074f` | success — [run 49961211184](https://github.com/bhatisanjay28/Astro-Frontend/actions/runs/49961211184) |
| Cloudflare Pages production deployment | `75868a4f-942f-41c8-8d79-7ed17a80527e` for `main @ 0d4074f`, created 08:10:12 IST, successful |
| When it went live (`release-wait-deploy.log`, in `qa/evidence/home-main-qa-axe/`) | From 08:14:08 IST `/` and `/hi/` hold one `<main>`; until 08:13:47 they still held two — the "before" value, read on production. The control page held one throughout |
| Live probe — `live-main-check.mjs` (`release-live-main-check.log`) | **21 ok, 0 fail.** `/`, `/hi/` and the control: exactly one `<main>` in the served HTML (plain and with a cache-busting query) and in the rendered page; no console error; axe 4.14.1, all rules, 0 violations on all three; 12 sections and 44 links inside `main` of each home page, and 12 zodiac icons on the page, as before |
| Icons — release sweep (`release-17-12-live-sweep.log`) | **306 of 306 pages pass**, 2,232 icons, 0 glyphs; no page answered from a stale cache copy |
| Icons — every place (`verify-icons.mjs release-17-12`, `release-17-12-verify-icons.log`) | **352 ok, 0 fail** — eleven places, both themes, 1280 and 360 wide: count and order, exact path data, attributes, stroke contrast, no glyph, no horizontal overflow; axe, all rules, at 1280 only: 0 violations |
| Astro-Meta | This story, the changelog entry, the 2.6b note in `epics.md`, the runbook, the five script repairs, the sweep pattern in `qa/dist-sweep.mjs` and the frontend pointer — the Astro-Meta commit made after the frontend push (the story is part of that commit, so it cannot name it) |

The same probe on the dev server before the push (`final-dev-main-check.log`): 18 ok — one `<main>`
and axe 0 violations on all three pages. Its three "fail" lines are the console errors of a local
page calling the live backend, which the CORS policy of 2 December blocks ("Older failures" above);
they do not occur on production, where the probe found no console error.

## Review — record (17 December 2026)

Before the meta commit, the record of this release — this story, the "Tests" section of
[zodiac-icons.md](zodiac-icons.md), the changelog entry, the 2.6b note in `epics.md` and the
runbook's `check:icons` paragraph — went to a second independent reviewer, with the evidence logs
and the source. **Approve with changes:** every figure, commit, deployment id, time and log
citation it checked traces to evidence (its table lists 40 of them), and the six script changes
match their descriptions; nine findings, all about wording, each applied:

| # | Finding | What was done |
|---|---------|---------------|
| 1 | *Wrong.* The 2.6b note said "Astro-Meta commit of the same morning" — a commit that did not exist while the note itself was still uncommitted | The clause is dropped; the note names the frontend commits only |
| 2 | *Overstated.* The Astro-Meta row of the release table above read the same unmade commit as done | The row now says the commit was made after the frontend push |
| 3 | *Overstated.* The changelog said "every finding was applied" — the generator nit R3 of the second review was left as it is | "…except one nit the reviewer marked as needing no action". The message of frontend commit `0d4074f`, already pushed, carries the shorter sentence; it stays as pushed, and this line is the correction |
| 4 | *Overstated.* "12 zodiac icons inside `main`": the probe counts icons on the whole page (`document.querySelectorAll('svg.zodiac-icon')`); only the sections and the links are counted inside `main` | "12 sections and 44 links inside `main`, and 12 zodiac icons on the page" |
| 5 | *Overstated.* The icon check runs axe at 1280 only, and the sentence placed it among the checks made at 1280 and 360 | "axe, all rules, at 1280 only: 0 violations" |
| 6 | *Missing.* The release summary gave the dist sweep's 0 glyph findings without its exit code | Added: the sweep still exits 1 on the 36 `[Supabase]` findings of 16 December |
| 7 | *Incomplete.* The strict TypeScript note in `zodiac-icons.md` listed five of the eight names it complains about | `ImportMeta`, `node:path` and `node:url` added |
| 8 | *Wrong count.* "An `else` branch (four lines)": the change adds three | "three added lines" |
| 9 | *Wording.* Arrow notation for "from … to" in the new text of this story | Written in words. The project rule is plain English; arrows remain in older entries, which quote workflows and page characters, and those were not touched |

Three things it could not check, none of them claimed beyond their source: the owner's messages
(quoted from the chat, which is in neither repo), the CI run and the Pages deployment (read from
the APIs into local logs, which is how the record cites them), and the Modern Web Guidance copies
against today's online text. One figure had no log of its own — the unit test's 168 assertions —
so the test file was run alone and its output kept (`qa/evidence/zodiac-icons/unit-single-file-17-12.log`:
7 pass, 168 expect() calls).
