# Remaining-task stories — enriched & BMAD-reviewed

Story-first hard rule (owner, 2026-11-20): *every epic task gets a written BMAD story,
enriched and reviewed BEFORE implementation.* `docs/plan/epics.md` stays the single
source of truth for plan/status; this file carries the HOW for everything still open.
No story → no work on that task. Implementation of each story below starts only after
its review entry (bottom of file) is recorded.

Status legend: **READY** (agent can start now) · **OWNER-GATED** (needs owner
keys/accounts/decision; agent-ready prep noted) · **BLOCKED** (not runnable in this
environment) · **PARKED** (deliberately deferred, tracked in the debt register).

---

## S1 · P3 — Self-hosted fonts — **READY** (frontend repo, LOCAL commit per D8)

**Story.** As the site owner I want all webfonts served from vyotish.com itself so
the site makes zero third-party font requests, loads faster and deterministically,
and a strict CSP (`font-src 'self'`) becomes achievable in S2/7.2.

**Grounding (verified 2026-11-20).**
- CDN links today: `frontend/src/layouts/Base.astro:115-116` (preconnect to
  fonts.googleapis.com / fonts.gstatic.com), `:118` css2 link — Cinzel:wght@600;700,
  Poppins:wght@400;500;600, JetBrains Mono:wght@500, Noto Sans Devanagari:wght@400;600
  (`display=swap`); `:122` — Material Symbols Outlined wght,FILL@100..700,0..1
  (`display=block`, icon ligatures).
- Admin surfaces link Poppins separately: `frontend/src/layouts/Admin.astro:32`,
  `frontend/src/pages/admin/login.astro:11`.
- Consumers are font-token names only — `frontend/src/styles/tailwind.css:68-73`
  (`--font-display/--font-headline: "Cinzel"`, `--font-title/--font-body/--font-label:
  "Poppins"`, `--font-data: "JetBrains Mono"`) — so swapping the source cannot break
  utility classes.
- Licenses: Cinzel / Poppins / JetBrains Mono / Noto Sans Devanagari = SIL OFL 1.1
  (redistribution permitted, license text must ship); Material Symbols = Apache 2.0
  (notice must ship).

**Acceptance criteria (Given/When/Then).**
- Given the built output, when any page loads, then zero requests go to
  fonts.googleapis.com / fonts.gstatic.com (checked by grep over `dist/**` and by the
  browser network tab on preview).
- Given the css2 API is queried with a modern Chrome UA, when its CSS is processed,
  then only the needed subsets (latin, latin-ext, devanagari) are saved as woff2 into
  `frontend/public/fonts/`, with Google's `unicode-range` blocks preserved per face.
- Given Material Symbols renders via ligatures, when icons load, then its @font-face
  keeps `font-display: block`; the four text families keep `swap`.
- Given a font file fails to load, when a page renders, then the token fallback stacks
  in tailwind.css apply (text visible, icons degrade to text glyph — acceptable
  fail-soft).
- Given OFL/Apache terms, when the fonts commit, then `LICENSE`/`NOTICE` files ship in
  `frontend/public/fonts/`.
- Given visual parity matters, when preview pages render, then home / blog article /
  admin login typography is indistinguishable from today's CDN rendering.

**Steps.**
1. `curl` css2 for the exact families/weights above with a Chrome UA; extract woff2
   URLs + unicode-range per subset.
2. Download woff2 into `frontend/public/fonts/` with flat names
   (`cinzel-600.woff2`, `poppins-400.woff2`, …, `material-symbols-outlined.woff2`).
3. Add @font-face set (unicode-range + font-display) — extend `tailwind.css` above the
   token block or a new `fonts.css` imported first.
4. Replace the three CDN link groups (Base.astro 115-122, Admin.astro, admin/login)
   with the local stylesheet; drop the now-dead preconnects.
5. Commit in frontend — **LOCAL only (D8)**; secret-scan hook runs.

**Test plan.** `bun run build` → `grep -r "fonts.googleapis\|fonts.gstatic" dist/` =
0 hits → preview + browser network tab shows only self-hosted font requests with woff2
content-type → `/hi` page renders Devanagari → `bunx astro check` + biome clean.

**Risks.** Wrong UA ⇒ Google returns TTF/legacy CSS (check Content-Type = font/woff2);
missing devanagari subset ⇒ hi pages silently fall back (test a hi page); Material
Symbols variable axes (wght,FILL) must be declared or icon weight/fill changes.

**DoD.** Zero third-party font requests on the built site; licenses committed;
astro check + biome + build green; frontend commit LOCAL; epics.md P3 line flipped
with a pointer to this story.

---

## S2 · 7.2 — Browser-side security pass (CSP / WAF / Turnstile) — **OWNER-GATED**, agent prep READY

**Story.** As the site owner I want CSP and Turnstile/WAF hardening on vyotish.com
so the browser surface resists XSS and abuse, completing what the API-side pass
already covers.

**Grounding.** Already done server-side (epics 7.2 ✅ lines): security-headers
middleware on all API responses + fixed-window rate limiter (429) on
login/newsletter/booking POSTs and /places (backend ba57577, tested); dependency
audit 2026-11-20; secret scan + 0.5b hooks. Missing: **no `frontend/public/_headers`
exists** (Cloudflare Pages headers file), no CSP anywhere in the frontend, no
Turnstile widget code. CSP verification REQUIRES a production deploy loop (each
iteration ships to vyotish.com) ⇒ D8 owner gate; Turnstile needs owner site/secret
keys + `wrangler secret put TURNSTILE_SECRET_KEY` and backend verify step.

**Acceptance criteria (agent prep, READY part).**
- Given `frontend/public/_headers`, when a page is served from Pages, then it carries
  HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, and a CSP that
  starts `report-only`-style permissive (self + inline for Astro islands' hashed
  inline scripts) and tightens in later iterations.
- Given GA4 later loads via the consent-gated loader (7.4), when CSP is active, then
  the directives list the exact hosts GA4 needs (`google-analytics.com`,
  `googletagmanager.com`) — no wildcard openers.
- Given self-hosted fonts land first (S1), when CSP is written, then `font-src 'self'`
  is valid with no third-party font hosts.

**Acceptance criteria (owner-gated part).**
- Given owner provides Turnstile site/secret keys, when a public form submits, then
  the backend verifies the token server-side and rejects failures (429-style path
  already rate-limits).
- Given CSP iterations, when production is exercised, then zero console CSP violations
  on the core flows before `enforce`.

**Steps (prep now):** create `_headers` with baseline + commented CSP; document the
iteration loop in the story. **Owner:** Turnstile keys, then D8-approved deploys per
iteration.

**Test plan (prep):** `bun run build` ships `_headers` into dist; preview server
serves them (Pages parity check documented as manual). **Risks:** CSP breaking island
inline scripts (mitigate: hash-based script-src, iterate report-only first); headers
file typos silently ignored by Pages (keep the file minimal and reviewed).

**DoD.** `_headers` committed (frontend, D8-gated deploy); Turnstile live on
forms/login/calculators once keys exist; epics 7.2 🔶→✅ with iteration log.

---

## S3 · 7.3 — Legal final drafts + DPDP + grievance — **OWNER-GATED** (agent drafts, owner reviews)

**Story.** As the site owner I want legally reviewed Privacy/Terms/Refund/Disclaimer
pages with DPDP-2023 statements and a grievance contact so vyotish.com is compliant
before launch.

**Grounding.** Pages exist: `privacy/terms/disclaimer/refund/contact/about.astro`;
**only privacy.astro currently mentions grievance/DPDP**. Content drafts were written
but never owner-reviewed (epics 7.3 ⬜ "drafts need owner review").

**Acceptance criteria.**
- Given the four legal pages, when reviewed, then each carries: data collected
  (form fields, settings like contact_email), purpose, retention, third-party
  processors (Supabase, Cloudflare, Google Places, GA4-if-enabled), DPDP rights +
  grievance officer contact, effective date.
- Given owner feedback, when drafts are revised, then changes are committed and
  epics 7.3 flips to ✅ with the review date.
- Given "contact" page, when grievance info exists, then it matches privacy.astro
  (single source: a settings key or shared component, not duplicated prose).

**Steps.** Agent: consolidate draft + extract grievance contact to one place →
present to owner → apply edits. **Owner:** legal review (they may involve counsel).
**Test plan:** content-only; astro check + build green; links between pages valid.
**Risks:** jurisdiction/accuracy — agent cannot certify legal adequacy; owner sign-off
is the gate. **DoD:** owner-approved drafts live on all pages; 7.3 ✅.

---

## S4 · 8.2 / P20 — Lighthouse ≥90 + budgets — **READY** (audit agent-runnable; gate is owner review)

**Story.** As the site owner I want a real Chrome Lighthouse audit of vyotish.com
key pages so performance/accessibility/budget claims are measured, not asserted.

**Grounding.** Chrome **is installed** at
`/c/Program Files/Google/Chrome/Application/chrome.exe` (verified 2026-11-20) — the
earlier "needs real Chrome" blocker no longer applies locally. `bunx lighthouse` with
`CHROME_PATH` against a preview server works on this box. Epics 8.2 ⬜; debt register
P20 = same audit.

**Acceptance criteria.**
- Given preview of the built frontend, when the audit runs, then home, one panchang
  city page, one blog article, one calculator, and one directory page each report
  Performance ≥ 90 and Accessibility ≥ 90 on mobile emulation.
- Given a score < 90, when found, then a numbered findings list with file references
  lands in the story's results section (fix-or-record per minimal-change discipline).
- Given budgets, when configured, then script/font/image byte budgets are recorded so
  future regressions are measurable.

**Steps.** build → preview server → per page:
`CHROME_PATH="/c/Program Files/Google/Chrome/Application/chrome.exe" bunx lighthouse
<url> --chrome-flags="--headless" --output=html,json --output-path=docs/plan/lighthouse-2026-11-20/<page>`
→ summarize in epics.md.
**Test plan:** the reports themselves; re-run after any fix. **Risks:** preview
environment differs from Pages CDN (document the delta; final number is post-D8-deploy);
flaky audit variance (run ×2, report both). **DoD:** reports committed (meta repo),
8.2/P20 updated, owner review noted as the gate for the production re-run.

---

## S5 · 8.3 — Device matrix — **OWNER-GATED** (agent prepares checklist)

**Story.** As the site owner I want a device/browser matrix exercise so the site is
verified on the hardware the audience actually uses.

**Grounding.** Responsive layout built on Tailwind breakpoints; no device-lab run has
happened. Owner participates (epics 8.3 ⬜).

**Acceptance criteria (agent part).** Checklist doc listing: Android Chrome (low-end),
iPhone Safari, iPad, desktop Chrome/Firefox/Edge, slow-3G sanity via devtools —
with per-page pass criteria (nav, kundli picker, chart render, forms, blog) and a
results table to fill. **Owner part:** run the matrix, record results.
**DoD:** checklist committed; 8.3 flips when owner results recorded.

---

## S6 · 8.4 — Owner review gate + launch-blocker list — **READY** (list is agent work; gate is owner)

**Story.** As the site owner I want a single launch-blocker checklist consolidating
every open owner-gated item so go-live is a deliberate, reviewable decision.

**Grounding.** Owner-gated remainder (epics totals + handoff notes): D8 frontend push
(frontend 80976ea LOCAL, ahead 15) · setup-first-admin never run (`bun
scripts/setup-first-admin.ts --email …` from the **backend** repo) → /admin/* unusable ·
GOOGLE_PLACES_API_KEY
(optional) · S2 keys · S3 legal review · S4 owner review · S5 matrix · token rotation
(debt register) · P8/P9/P10/P17 sample-data marking · P11/P16 jyotishi sign-offs ·
vyotish.co.in GoDaddy nameserver switch (staged).

**Acceptance criteria.**
- Given the checklist, when reviewed, then every blocker has: owner/agent, repo,
  exact command or link, and the gate it satisfies.
- Given the list, when the owner ticks all items, then launch proceeds with no
  undiscovered dependencies (cross-checked against epics.md pre-launch gates section).

**Steps.** Write `docs/plan/launch-blockers.md` (meta repo) from the grounding above;
cross-check vs epics.md gates; commit. **Test plan:** coverage check = every ⬜/🔶 in
epics.md appears in the list. **DoD:** list committed; 8.4 flips when owner completes
the gate.

---

## S7 · 7.4 remainder — CF Web Analytics + error monitoring + email — **OWNER-GATED**

**Story.** As the site owner I want analytics/monitoring/email wired so operations
are observable and users get transactional mail.

**Grounding.** Already done: consent-gated GA4 loader (Accept + `ga_measurement_id`
setting), `window.vyTrack` events (kundli_generated / calculator_used /
booking_request_sent / blog_read), WhatsApp float. Missing needs owner accounts:
Cloudflare Web Analytics token, error-monitoring service choice (e.g. Sentry) + DSN,
email provider + templates. Agent-ready wiring documented per provider once chosen
(GA4 path proves the pattern: setting → consent → inject).

**Acceptance criteria.** Given owner credentials, when configured, then analytics
loads only post-consent, errors surface with source maps/versions, and booking/newsletter
emails send from the provider with designed templates. **DoD:** 7.4 🔶→✅.

---

## S8 · P19 — Docker build test — **BLOCKED** (no docker on this box)

**Story.** As the maintainer I want the backend Dockerfile verified by an actual
build so the documented container path is proven.

**Grounding.** `docker` not installed on this workstation (verified twice) — cannot
run here. Backend CI builds on Cloudflare (wrangler), so nothing is unverified except
the Dockerfile itself.

**Acceptance criteria.** Given a machine with docker, when
`docker build -t vyotish-backend ./backend` runs, then the image builds and
`docker run` serves `/api/v1/health` 200. **DoD:** result recorded in debt register
by owner on any docker-capable machine.

---

## S9 · 3.1b remainder — panchang edge-cache — **PARKED** (optional, debt register)

**Story.** As the maintainer I may want Cache-API edge caching in front of panchang
reads if traffic justifies it. **Grounding:** write-through `panchang_cache` + 00:15
UTC cron warm/prune already live (15e571d); edge-cache adds latency win only at
scale. **DoD:** stays parked unless owner asks; exit = one middleware + cache-key
tests.

---

## S10 · sade_sati.next jitter — **PARKED** (nit, debt register)

**Story.** As a maintainer I'd like the ±ms jitter in `sade_sati.next` window edges
(iterative transit search) deterministic. **Grounding:** astronomically irrelevant;
UI renders dates only (8.1b note). **DoD:** only if owner requests; fix = quantize
edge to whole minute before compare.

---

## S11 · 8.2 follow-up — a11y/SEO quick fixes from the Lighthouse audit — **READY**

**Story.** As the site owner I want the audit's contained accessibility/SEO findings
fixed so the shared chrome is crawlable and screen-reader correct on every page.

**Grounding (reports in `docs/plan/lighthouse-2026-11-20/`).** Site-wide findings,
each maps to one shared component:
1. **seo `crawlable-anchors` (all pages → seo 92):** header anchor
   `div.max-w-7xl … a.font-label` (Gemstones "Soon" chip) is an `<a>` without a
   usable href — Header.astro; make it `<span>`/button or give it a real target.
2. **a11y `aria-allowed-attr` (home/kundli):** `input#hp-place` (HomePanchang) and
   `input#hk-place` (HomeKundli) carry an aria attribute their role forbids —
   inspect PlaceField markup, correct or drop the attribute.
3. **a11y `label-content-name-mismatch`:** header brand link `a.flex`
   (Header.astro) — aria-label must contain the visible label text.
4. **a11y `heading-order` (panchang/blog/kundli):** one skipped level in shared
   components — find and fix the culprit heading.
5. **a11y `color-contrast`:** e.g. `div.consent-stub > button` — palette values are
   owner-approved (D11); propose token tweak, apply only with owner nod.

**AC.** Given the fixed components, when re-audited locally, then seo ≥ 95 on all
pages, no `aria-allowed-attr` / `label-content-name-mismatch` / `heading-order`
fails, and astro check + biome + build stay green. Contrast fix rides only on owner
palette approval (else recorded). **Test plan.** Re-run the 5-page audit; diff
scores. **Risks.** Changing the brand link label affects SEO text — keep visible
text intact. **DoD.** Scores in results doc updated; findings list shrinks; commit
LOCAL (D8).

## S12 · 8.2 follow-up — CLS font-swap mitigation — **READY**

**Story.** As a visitor I want pages not to shift while fonts load, so text doesn't
jump mid-read.

**Grounding.** Lighthouse: CLS 0.246 (panchang) / 0.267 (blog), culprit =
`main#main-content` whole-block shift (font-metric swap of display/body faces);
kundli/consultations (0.03/0.08) unaffected. Same `swap` behaviour existed with the
Google CDN (S1 preserved font-display) — not a regression, a standing nit now
measured.

**AC.** Given fallback-font metric overrides (`ascent-override`/`descent-override`/
`line-gap-override`/`size-adjust` tuned per face) or targeted font preloads on
text-heavy pages, when re-audited, then CLS < 0.1 on panchang + blog with LCP/TBT
not regressed. **Test plan.** Audit re-run ×2 per page. **Risks.** size-adjust
changes fallback rendering on slow networks; tune conservatively. **DoD.** CLS
recorded < 0.1; commit LOCAL.



| # | Check | Result |
|---|-------|--------|
| R1 | Fact-check: every file/line/state claim re-verified against the working tree 2026-11-20 | PASS — font links (Base.astro 115-122, Admin.astro:32, admin/login.astro:11), tailwind.css:68-73, no `_headers`, Chrome path present, docker absent, only privacy.astro mentions grievance — all re-grepped this session |
| R2 | Coverage: every ⬜/🔶/open debt line in epics.md has a story | PASS — 7.2→S2, 7.3→S3, 7.4→S7, 8.2/P20→S4, 8.3→S5, 8.4→S6, P3→S1, P19→S8, 3.1b remainder→S9, sade_sati→S10; token rotation + sample-data + jyotishi gates → S6 list |
| R3 | AC testability: every Given/When/Then is observable | PASS — all ACs measurable (header names, grep counts, numeric scores, fillable tables) |
| R4 | Ownership/consent: stories touching the frontend note LOCAL commit per D8; owner-gated items do not impersonate agent work | PASS |
| R5 | Risk sections present incl. failure modes (UA mismatch, CSP breakage, subset loss, deploy-vs-preview delta) | PASS |
| R6 | DoD each closes with an epics.md flip + pointer, keeping epics.md the source of truth | PASS |
| R7 | S11/S12 (added 2026-11-20 after the S4 audit): facts from report JSONs (selectors quoted from audit details), ACs numeric (seo ≥95, CLS <0.1), D8 noted | PASS |

Review verdict: **approved for implementation** — start order: S1 (frontend, LOCAL),
S4, S6 (meta docs). S2 prep (`_headers`) rides with S1's deploy only after owner's D8

---

## S13 · Owner request (2026-11-21) — 3 new calculators: Moon Phase, Sun Sign (Surya Rashi), Destiny Number (Bhagyank) — **DONE** (backend 7a7da87 committed + deployed 94225ac0, live-verified; push stalled by network, retry pending; frontend 8189e22 LOCAL push-gated; DoD details in epics.md 4.8)

**Story.** As a visitor I want three more self-serve calculators — Moon Phase (phase,
illumination, age, next/prev new & full moon for any date), Sun Sign (Western tropical
sign + Vedic Surya Rashi + Sun nakshatra), and Destiny Number (Bhagyank from the full
DOB, with Mulank + planetary lords) — so vyotish.com covers the standard calculator
trio, all computed by the backend engine (D12: API-first, frontend thin renderer).

Owner's literal ask (2026-11-21): "moon phase calculator, sun shine calculator,
destiny number calculator". Research verdict (3 web agents, 2026-11-21): **no
astrology tool named "Sunshine Calculator" exists** (exact-phrase search + checks of
prokerala/astrosage/drikpanchang/astro-seek/ganeshaspeaks); the space's standard tool
is **"Sun Sign Calculator" / "Surya Rashi Calculator"** — building that, with BOTH
tropical and sidereal output so neither interpretation is lost. Named `sun-sign`
(page + API); the naming call is flagged to the owner in the session report.

**Grounding (verified 2026-11-21).**
- Backend pattern: engine wrappers in `backend/src/engine/calculators.ts`
  (`moonPhaseName` L25–43 already bins 8 phases from tropical elongation;
  `sunSignTropical` L46–51; `numerology` L106–123 already computes Bhagyank the
  simplified-digit way), GET routes + `requireDate` in
  `backend/src/routes/v1/calculators.ts`, engine exports `engine/index.ts:21`,
  engine tests `backend/test/calculators.test.ts`, route-style tests via
  `app.request` in `backend/test/app.test.ts`.
- astronomy-engine 2.1.19 already a dep: `MoonPhase`, `Illumination().phase_fraction`,
  `SearchMoonPhase(target, start, ±limitDays)` (negative = backward; verified against
  the real npm build by research agent). New/full-moon instants cross-checked against
  timeanddate UTC tables + NASA SVS hourly files + astro-seek; systematic engine-vs-
  published offset ≤ ~1.5 min → assert ±2 min.
- Sidereal plumbing exists: `bodies.ts` `sunSiderealLon` L19–21, `kundli.ts`
  `signOf`/`nakshatraOf`; `matching.ts:232` `RASHI_LORDS` (unexported — export it).
- Frontend pattern: registry-driven `frontend/src/pages/calculators/[tool].astro`
  (TOOLS inside getStaticPaths; kinds birth/date/name/…; generic envelope renderer;
  extraFields support optional inputs — time field rides on this), hub TIER2 list
  `frontend/src/pages/calculators/index.astro:19–33`.
- Destiny policy (research-verified live on bhagyank.in + AstroTalk + GaneshaSpeaks):
  Bhagyank = digit-sum over DDMMYYYY reduced to one digit; Moolank = day reduced;
  master totals {11,22,33} surface BOTH compound and root (GaneshaSpeaks "33 = 6"
  superset display); lords 1 Sun, 2 Moon, 3 Jupiter, 4 Rahu, 5 Mercury, 6 Venus,
  7 Ketu, 8 Saturn, 9 Mars (5 independent sources concur; Indian sites use Rahu/Ketu,
  not Uranus/Neptune).

**Acceptance criteria (Given/When/Then).**
1. Moon phase: Given `GET /api/v1/calculators/moon-phase?date=2025-01-13`
   (&time=HH:MM optional, default 12:00 UTC), when valid, then `data` carries `phase`
   (8 classical names), `illumination` (0–1), `waxing`, `moon_age_days`,
   `prev_new_moon`/`next_new_moon`/`prev_full_moon`/`next_full_moon` (ISO UTC),
   Vedic moon `rashi`, `engine_version`. Instant assertions within ±2 min of
   published values for vectors: 2025-01-13T22:27Z (FM; next FM 2025-02-12T13:53Z,
   next NM 2025-01-29T12:35Z, prev NM 2024-12-30T22:27Z), 2025-06-11T07:44Z (FM),
   2025-06-25T10:32Z (NM; next NM 2025-07-24T19:11Z), 2025-11-20T06:48Z (NM; next FM
   2025-12-04T23:14Z), 2026-01-18T19:53Z (NM; next FM 2026-02-01T22:09Z).
2. Phase buckets: Given elongation exactly 22.5 / 157.5 / 337.5, when binned, then
   half-open [start,end) yields Waxing Crescent / Full Moon / New Moon (337.5° is
   the START of the New Moon bucket — edges never flip to the neighbour).
3. Sun sign: Given `GET /api/v1/calculators/sun-sign?date=`, when computed at 12:00
   UTC, then `data` carries `tropical_sign`, sidereal `rashi` + `rashi_index`, Sun
   `nakshatra` + `pada`, `lord`, `engine_version`. Sankranti cusp vectors:
   2025-01-14 → Makara (after 09:03 IST ingress), 2025-04-13 → Meena, 2025-04-15 →
   Mesha; tropical boundary 2026-04-19 → Aries / 2026-04-21 → Taurus stays green.
4. Destiny: Given `GET /api/v1/calculators/destiny-number?date=`, when valid, then
   `data` carries `destiny` (root), `destiny_sum` (compound pre-reduction), `master`
   (true iff sum ∈ {11,22,33}), `mulank`, `destiny_lord`, `mulank_lord`,
   `engine_version`. Vectors: 1970-06-19 → 6 (sum 33, master true, mulank 1);
   1947-08-15 → 8; 1950-01-26 → 6; 1869-10-02 → 9; 1950-09-17 → 5 (mulank 8);
   1985-08-15 → 1; 2004-02-29 → 1 (mulank 2).
5. Validation: Given a missing/invalid date, an impossible calendar date
   (2025-02-30 — Bun's ISO parser rolls it over to Mar 2, so routes validate with
   a UTC round-trip check), or a time not matching HH:MM, when requested, then
   400 `validation_error` in the standard error envelope.
6. Frontend: Given /calculators/moon-phase (date + optional time), /calculators/
   sun-sign and /calculators/destiny-number (date), when a visitor submits, then the
   generic renderer shows the result rows; hub lists all three in TIER2; `bun run
   build` passes; QA e2e (submit each page with a known vector, assert the expected
   value renders, light+dark, axe contrast) passes with evidence in `qa/evidence/`.
7. Commits: backend commit → push → wrangler deploy → live-verify the three
   endpoints against the published vectors (topology D2); frontend LOCAL commit
   only, push-gated (D8).

**Steps.**
1. Engine: add `moonPhaseDetails`, `sunSignDetails`, `destinyNumber` to
   `calculators.ts`; export `RASHI_LORDS` from `matching.ts`; re-export from
   `engine/index.ts`; keep `moonPhaseName` signature intact (existing consumers).
2. Routes: 3 GET endpoints (requireDate + optional-time validation for moon-phase).
3. Tests: extend `calculators.test.ts` (engine vectors incl. ±2 min instant asserts,
   bucket edges, master-number case) + `app.test.ts` (envelope shape, 400s).
4. QA gates: `bun test`, `biome check src test`, `tsc --noEmit`.
5. Backend commit → push → `wrangler deploy` → live-verify 3 endpoints.
6. Frontend: 3 registry entries + hub TIER2 rows; `bun run build`; QA e2e with
   evidence; LOCAL commit.
7. Meta: flip this story's status, add Epic-4 addendum line in `epics.md`.

**Risks.** SearchMoonPhase backward semantics at exact-event instants (prev/next may
return the event itself — documented, tests use instants ±1 min off the event);
date-only moon-phase input assumes 12:00 UTC (stated on the page + response meta);
sidereal/tropical frame mixing regression (reuse `elongation`, add no new frame
math); master-number display divergence across sites (compound+root superset chosen);
"sunshine" naming interpretation (flagged to owner; slug stays `sun-sign`).

**DoD.** All backend tests green; 3 endpoints live-verified on the deployed worker;
frontend build + e2e evidence saved; commits per D2/D8; epics.md addendum + this
story's status flipped.



| # | Check | Result |
|---|-------|--------|
| R1 | Fact-check: every file/line/state claim re-verified against the working tree 2026-11-21 | PASS — calculators.ts L25–43/46–51/106–123, routes requireDate L53–58, engine/index.ts:21, matching.ts:232, [tool].astro registry + index.astro TIER2 L19–33 all re-grepped this session; astronomy-engine 2.1.19 in backend/package.json |
| R2 | Coverage: all three owner-asked calculators have endpoints + pages + tests | PASS — moon-phase, sun-sign, destiny-number each carry AC 1/3/4, route step, page step, e2e step |
| R3 | AC testability: every Given/When/Then observable | PASS — numeric/ISO assertions with named published instants; 400s via HTTP status; e2e via rendered text |
| R4 | Ownership/consent: backend push+deploy per D2 topology, frontend LOCAL per D8; owner explicitly asked for build+test-before-commit | PASS |
| R5 | Risks incl. failure modes present (backward-search semantics, UTC assumption, frame mixing, master-number divergence, naming) | PASS |
| R6 | DoD closes with epics.md flip + pointer | PASS |
| R7 | Destiny/ sun-sign policy grounded in live-verified sources (bhagyank.in, AstroTalk, GaneshaSpeaks, DrikPanchang Sankranti tables) | PASS |

Review verdict: **approved for implementation** (BMAD review 2026-11-21) — proceed:
backend engine → routes → tests → deploy → frontend pages → e2e → LOCAL commit.
decision; owner-gated stories wait on owner inputs.

## Homepage Panchang · Epic 2.2 / 3.1 — **LIVE VERIFIED** (2026-12-01)

**Story.** As a homepage visitor, I can read today's Panchang as soon as the
page arrives and switch cities or days with clear feedback.

**Evidence.** Chrome on the live homepage received HTTP 200 from the Panchang
API and populated all values. With JavaScript disabled, the same page displayed
only dashes. The widget also formatted times in the browser timezone and omitted
the date for Today, allowing the API's UTC default to select a different date.

**Acceptance.** Both homepages include the current New Delhi values in their
initial HTML. City and day changes use the selected city's date and clock. Slow
requests show a loading message. Failed or invalid responses show a localized
fallback with the full Panchang link still available. Older requests cannot
overwrite a newer selection. Verify in Chrome using the live API, a simulated
failure, a different browser timezone, and JavaScript disabled.

**Plan review.** Use the existing request-time Astro/Cloudflare route pattern,
keep calculations and limb selection in the API, and share the response
formatting across server and browser. Bound request time and fetch homepage
content concurrently. Modern Web Guidance `accessibility`, `js`, and `spinner`
inform polite status feedback, native controls, safe text rendering, and a
text-only loading state without animation. Use established Intl and AbortController
APIs. Verify the Cloudflare build includes the homepage routes. D8 governs deploy.

**Implementation review.** Both routes render at request time and send
`Cache-Control: no-store` so a previously rendered day cannot be served as
today. The API still supplies the values and active limbs. Server and browser
use the same formatting, dates and timeout. The status is a polite live region,
the day buttons expose their pressed state, and the full Panchang link remains
available when the API or JavaScript is unavailable. [Astro on-demand rendering](https://docs.astro.build/en/guides/on-demand-rendering/)

**QA.** The generated Cloudflare routes match `/`, `/hi`, and `/hi/`.
[Chrome regression](../../qa/e2e-home-panchang.mjs) passed with built Worker
HTML and built assets, including both languages with JavaScript disabled,
New Delhi/Mumbai/London, Chicago browser time during the New Delhi year
rollover, slow/failed/malformed API responses, retry, and overlapping changes.
Separately confirmed the initial API outage fallback in both languages with
JavaScript disabled. The final build and Astro type check passed. Scoped axe
checks found no WCAG A/AA violations in the desktop English or mobile Hindi
Panchang. Following D8 approval, Cloudflare Pages deployed frontend commit
`9316b57` to production. The same Chrome regression passed on vyotish.com.

## Panchang calculation and festival review · Epics 1.2 / 3.2 — **LIVE** (2026-12-01)

Chrome reproduced long month text exceeding its card on the live city page.
The festival endpoint returned an empty result on 2026-10-29 because the
database seed covers only a few dated examples and the route ignores lunar
rules. City dates west of UTC can resolve to the wrong civil day.

- Keep card text fully readable at 320–1440 CSS px. Remove internal storage
  wording from EN/HI headings. Modern Web Guidance `css-layout` and `typography`
  call for flexible tracks, wrapping, and content-driven height.
- Source and implement a recurring Karwa Chauth rule in the backend with
  Supabase-supplied observance metadata. Resolve it for the selected city
  and retain exact-date rows. Test New Delhi and Mumbai Oct 29, New York
  Oct 28, London Oct 29, and adjacent dates.
- Correct verified civil-date boundaries, stale current-day active limbs
  from cache, Abhijit duration and leap-month rules, with focused regression
  tests. Compare the five limbs and rise/set data against published sources.
- Run backend tests, build and check the frontend, and exercise the city
  pages in Chrome with matching festival data.

**Plan review.** Keep astronomy and festival rules in Hono under D12. Use
the city's IANA zone throughout and invalidate incompatible engine cache
rows. Use Dharmasindhu moonrise priority and the later day when neither
moonrise qualifies. Record published conventions and remaining limits in
the review. Production deployment remains under D8.

**Source and implementation review.**

- Delhi's official calendar and the IMD Rashtriya Panchang list Karwa Chauth on
  October 29. The IMD's Delhi-date limb references give Krishna Chaturthi
  until 22:11 IST, Rohini until 11:12, Parigha until 00:06 the following day,
  and Bava until 11:38. Engine boundaries are within two minutes.
  [Delhi government calendar](https://wcd.delhi.gov.in/sites/default/files/WCD/generic_multiple_files/holidays_list_2026_under_gnctd.pdf#page=2)
  · [IMD Kartika table](https://packolkata.imd.gov.in/panchang/en/kartika)
- Karwa Chauth uses regular Ashwin Krishna Chaturthi (Amanta), the same
  observance in Kartika (Purnimanta). Select the Vedic day with Chaturthi
  at local moonrise. Prefer the earlier day when both moonrises qualify and
  the later day when neither does. London 2026 exercises the fallback.
  The migration stores a recurring rule in Supabase. The API evaluates it
  for `?city=` and uses New Delhi when the caller omits city. Existing fixed
  dates and their sample flags continue to work.
  [Sanskrit university's published rule](https://www.slbsrsv.ac.in/sites/default/files/Panchang_2025-26.pdf#page=80)
  · [New York almanac](https://www.drikpanchang.com/festivals/karwa-chauth/karwa-chauth-date-time.html?geoname-id=5128581&year=2026)
  · [London almanac](https://www.drikpanchang.com/festivals/karwa-chauth/karwa-chauth-date-time.html?geoname-id=2643743&year=2026)
- The astronomy engine's upper-limb and refraction convention yields New
  Delhi moonrise at approximately 20:12 IST on October 29, in agreement
  with USNO. Drik Panchang publishes 20:17. Both instants are within
  Chaturthi. The Panchang now limits rise/set events to the selected
  Vedic day and returns an unavailable response when a solar boundary
  cannot be computed. Current-day selections recompute active limbs
  from cached windows. Engine version `1.6.0` invalidates old payloads.
  [USNO calculation](https://aa.usno.navy.mil/api/rstt/oneday?date=2026-10-29&coords=28.6139,77.209&tz=5.5)
  · [Drik Panchang for New Delhi](https://www.drikpanchang.com/festivals/karwa-chauth/karwa-chauth-date-time.html?lang=en&year=2026)
- Abhijit is the middle fifteenth of daylight. The correction concerns
  the interval's duration. Activity-specific and weekday suitability
  conventions still need their own Jyotishi review. Adhika Jyeshtha
  covers May 17–June 15, including both halves under Amanta and Purnimanta.
  Regional Kshaya rules remain outside the reference coverage.
  [INSA muhurta reference](https://insa.nic.in/writereaddata/UpLoadedFiles/IJHS/Vol15_2_3_SSLishk.pdf#page=7)
  · [IMD Jyaishtha table](https://packolkata.imd.gov.in/panchang/en/jyaishtha)
  · [Intercalation in the two month systems](https://www.mypanchang.com/jyeshthamasa.php)

**QA.** All 660 backend tests passed. The city-page Chrome regression used the
local backend and the recurring rule from the migration with fixture Supabase
responses. It checked all four cities, adjacent dates, the English and Hindi
festival display, and card overflow at 320, 390, 640, 768, 1024, and 1440 CSS px.
Separate Chrome checks covered city-local date rollover, late festival responses,
and viewer-local behavior for the shared date picker's other callers.
[City-page regression](../../qa/e2e-panchang-city.mjs)

**Release scope.** The owner approved the production release under D8. The
Karwa Chauth rule shipped with the expanded festival catalog described below.

## Festival catalog and Panchang references · Epics 1.2 / 3.2 — **LIVE** (2026-12-01)

The owner chose the IMD Rashtriya Panchang as the dated festival baseline and
asked to supplement it with common, city-local vrat rules. The live catalog
started with three sample dates. The 1948 Saka edition contains many more
observances, often with regional qualifiers and occasional conflicting
web-table dates. A separate benchmark found a reproducible sidereal solar
ingress offset against the IMD Pausha table.

**Acceptance.**

- Load the sourced festival inventory from the current IMD edition into
  Supabase with provenance and a published coverage interval. Reconcile
  conflicts against the daily almanac or independent authoritative sources.
  Retire superseded sample entries and preserve regional qualifications.
- Resolve Karwa Chauth and agreed common vrats for the selected city using
  festival-specific anchors and timezones. Show India calendar dates as
  published and identify city-specific calculated observances. Display
  coverage gaps distinctly from dates with no matching observance.
- Correct the mismatch between true longitudes and mean ayanamsha. Validate
  solar ingress against multiple IMD references and recheck all existing
  Panchang fixtures and dependent engine tests.
- Browser-check the two languages, source links, location differences,
  unavailable days and dates outside the imported edition.

**Plan review.** The backend runs astronomy and rule evaluation while Supabase
stores dated entries and rule data (D3/D12). The API carries the published
range plus provenance. The UI uses native source links, plain text and polite
status announcements per Modern Web Guidance `accessibility` and `html`.
The approved scope covers the published edition and tested common traditions.
Future editions and traditions need their own source records. D8 still applies.

**Implementation review.** The import normalizes the 96 numbered lines in the
1948 Saka festival list into 156 dated entries, including Sharad Navaratri's
start from the daily Asvina page. Independent observances on the same day
have separate entries. The daily Ashadha table corrects summary conflicts for
Muharram, Jagannath Ratha Yatra and Kharchi Puja. The edition range is
2026-03-22 through 2027-03-21, with supplementary dated entries through
2027-04-19. Calendar entries retain regional qualifications and are labeled
as published India dates, including on diaspora city pages.
[IMD festival table](https://packolkata.imd.gov.in/panchang/index.php/en/festivals)
· [IMD Ashadha](https://packolkata.imd.gov.in/panchang/en/ashadha)
· [IMD Asvina](https://packolkata.imd.gov.in/panchang/en/asvina)

Six city-local rules cover Karwa Chauth, Smarta Ekadashi, Pradosh, Sankashti
Chaturthi, Purnima Vrat and Darsha Amavasya. Anchor choices use moonrise,
sunrise and Dwadashi availability, early night after sunset, the end of
Madhyahna, or maximum Aparahna overlap as appropriate. Other traditions
and Parana times are outside these rules. Polar dates with unavailable
solar boundaries still show eligible dated catalog entries and an explicit
local-calculation status. [New Delhi reference dates](https://www.drikpanchang.com/vrats/ekadashidates.html?year=2026)
· [Dharmasindhu on Darsha](https://www.kamakoti.org/kamakoti/dharmasindhu/bookview.php?chapnum=5)

**QA.** Local PostgreSQL accepted the migration chain and a second data
import introduced no duplicates. It contains 156 dated entries and six
recurring rules, with all three legacy samples promoted. Regression tests
matched 87 New Delhi vrat dates across 2026, selected New York and 2027
dates, and all 13 solar ingresses from IMD within one minute. The revised
Makara ingress is approximately 21:10:28 IST on 2027-01-14. The shared
Lahiri correction also moves the tested 2027 Saturn ingress to June 3 UTC,
consistent with the published New Delhi date and time. All 682 backend
tests passed, as did the frontend build and type check. Chrome verified the
regional labels, city-local results, source link and out-of-range notice in the
local preview. The city-page regression covers English and Hindi layouts.
[IMD solar ingress table](https://packolkata.imd.gov.in/panchang/en/transist_rasis)
· [Saturn ingress reference](https://www.drikpanchang.com/planet/transit/shani-transit-date-time.html?time-format=24hour&year=2027)

**Production release.** On 2026-12-01, Supabase accepted all four migrations
and returned 156 dated entries, six recurring rules and zero sample rows.
Backend commit `6a187ce` deployed Panchang engine `1.6.0` to Cloudflare Workers.
The live API returned published Diwali and the expected Karwa Chauth dates
for New Delhi and New York, including Hindi names. Cloudflare Pages deployed
frontend commit `bf2f2f1`. Chrome verified the four city results, published
calendar coverage and the source link, and the English and Hindi card layouts
at six widths from 320 to 1440 CSS px. The live homepage regression also passed.

## Worldwide Panchang search and festival display · Epic 3.2 — **LIVE** (2026-12-01)

**Story.** Open the full Panchang directly for any resolved place. Keep the
popular city links and remove festival sources, edition dates, and source
labels from the public interface.

**Plan.** Reuse the existing place picker, full day and month views, and Hono
calculation endpoints. Add a shared request-time page for locations outside
the popular grid. Use the existing city API for city IDs and coordinates with
an IANA timezone for provider results. Modern Web Guidance `html`,
`accessibility`, `forms`, and `css-layout` guide native navigation,
keyboard selection, accessible error feedback, and flexible calendar tracks.

**Review.** The old search only opened a result if its slug matched an
anchor in the popular-city grid. The new results page uses the resolved
place ID and shows the selected location's daily and monthly Panchang.
Festival cards show names and relevant descriptions. The API and catalog
retain provenance, and matching local and published versions of the same
festival title display once. The picker cancels superseded requests, the
monthly view starts in the selected date's month, and narrow calendar
columns wrap long text. Polar dates with no sunrise show a specific notice.

**QA.** Local Chrome verified keyboard search for Kanniyakumari and
Stockholm, daily and monthly results, reloads, missing places, Tromsø
during polar night, superseded search responses, and mobile calendar fit.
It also verified the homepage and the existing English and Hindi city
regressions. All 688 backend tests passed, including coordinates for local
vrats and invalid location inputs. Frontend build and type check passed.
The owner approved the release under D8. Backend commit `3dfa155`
deployed to Cloudflare Workers and the live API matched the expected
Karwa Chauth dates for New York coordinates.
Frontend commit `aee428c` completed the Cloudflare Pages release. Production
Chrome verified the city and homepage flows, source-free festival cards,
mobile calendar layout, and HTTP status and indexing headers for the
English and Hindi place routes.

## Muhurat finder research and rebuild · Epics 1.4 / 3.3 / 3.4 — **LIVE** (2026-12-02)

**Story.** Verify the live flow for valid locations and dates, replace the
sample finder with source-backed interval rules, and remove the internal
development notice from results.

**Plan.** Compare published almanac calculations and ritual conventions.
Store the event criteria as sourced rule data and calculate their boundaries
in the backend from the Panchang. Document the exact convention and any
factors left for personal review. Modern Web Guidance `forms` and
`accessibility` guide asynchronous status, error feedback, and keyboard
operation in English and Hindi.
The consultation invitation uses a native link after the calendar guidance,
with a visible underline and the destination in the visitor's language.

**Review.** Chrome on production loaded today's windows and submitted valid
city/date inputs. The loading and error elements were hidden after success.
The old finder showed the preceding date in New York, returned windows on
days it marked unsuitable, and exposed the sample notice after a search.
The rebuild replaces the sample rules with ten published-source profiles in
Supabase, checks every relevant Panchang transition, and handles late and
overnight intervals in local time. The shared Yamaganda table now uses the
published Wednesday and Thursday positions.

**QA.** Local PostgreSQL applied the new migration twice and retained ten
active profiles and zero active samples. All ten produced matching windows
in a New Delhi test range. Reference checks covered New Delhi and Mumbai
marriage, New Delhi Griha Pravesh, and daily Yamaganda, Brahma Muhurta,
Dur Muhurta and Varjyam. Local Chrome checked valid places, US date labels,
loading, service and range errors, Tromsø during polar night, and Hindi
results. All 687 backend tests, backend lint and typecheck, and the
frontend build and typecheck passed.

**Release.** [Rule evidence and review notes](muhurat-rule-review.md).
Chrome confirmed the invitation follows the calendar guidance, and keyboard
activation opens the Hindi consultation page. The English link targets
`/consultations`.
On December 2, 2026, the owner approved production release and reported
Vivek Sharma's verification. Supabase migration `20261202100000` activated
ten reviewed profiles with zero active sample rows. Cloudflare Pages
deployed frontend `1305fb3`, followed by backend `1c6e87d` on Cloudflare
Workers. The live API returned all ten profiles and the New Delhi overnight
marriage windows. Chrome verified the live English and Hindi finder and
consultation flows.

## S27 · Owner request (2026-12-02) — Learn CMS in Admin + bilingual Learn articles (EN↔HI twins, same slug under /hi/) — **SHIPPED & LIVE (2026-12-02)**

**Story.** As the site owner I want the Learn section managed in the Admin panel
exactly like Blog — edit existing topics, create new topics, manage English ↔ Hindi
editions — and every Learn article to expose a paired Hindi route at the SAME slug
under `/hi/` (`/astrology/learn/the-12-rashis/` ⇄ `/hi/astrology/learn/the-12-rashis/`)
so the language switcher keeps the visitor on the article. I will write the Hindi
bodies myself later, so empty-Hindi pages go live with a Hindi title + topic
highlight + honest coming-soon notice, `noindex` until filled, and auto-index with
reciprocal hreflang once a body is saved.

Owner's literal ask (2026-12-02): "1) Move learn section also in admin panel like we
have done for BLOG section to edit and create new content. 2) Create same respective
hindi link for switching from English topic (just create link and topic highlight.
I will write respective hindi content later for each topic)". Owner decisions via
AskUserQuestion: **same slug under /hi/**; **live with noindex until filled**.

**Grounding (verified 2026-12-02).**
- Bug root cause: `frontend/src/lib/i18n.ts` — `hasHiTwin()` returns `false` for
  `/astrology/learn/<slug>` (comment: "learn articles are original-language
  scholarship") and `switcherHrefs()` falls back to `/hi/astrology/learn/` for those
  paths; `Base.astro` then emits the hub fallback switch and no cross-language
  alternates. No `/hi/astrology/learn/[slug]` route exists — the hub twin
  (`pages/hi/astrology/learn/index.astro`, thin re-export) is the only HI page.
- Content source: 7 markdown articles in `frontend/src/content/learn/*.md`
  (frontmatter `title`/`description`/`order`, bodies contain root-relative internal
  links `/kundli`, `/calculators/*`, `/muhurat`, `/panchang`, `/matching`), collected
  by `content.config.ts` (`glob base ./src/content/learn`).
- Blog stack to mirror (proven in S25/Hindi-blog sessions): Supabase `blog_posts`
  schema (`lang` + `translation_group_id` + `status` + `deleted_at` + SEO columns +
  partial unique indexes), `backend/src/lib/posts.ts` helpers (`SLUG_UNICODE_RE`,
  `slugifyUnicode`, `sanitizeMarkdown`, `readingMinutes`, `canTransition`),
  `backend/src/routes/v1/admin/posts.ts` (CRUD + bulk + create-translation 409 +
  audit + deploy-hook), `frontend/src/pages/admin/posts.astro` (tabs/filters/bulk/
  row actions) + `admin/posts/edit.astro` (editor, md toolbar + live preview,
  autosave, translation panel), `frontend/src/components/blog/ArticlePage.astro`
  (published-sibling switch pattern), `frontend/src/pages/sitemap.xml.ts`
  (`hiByGroup` pairing with reciprocal `xhtml:link`).
- Admin infra reuse: capability maps (`posts.read`/`posts.write`/`posts.purge` —
  no new capabilities, so `super_admin`/`admin`/`content_editor` work immediately),
  `writeAudit()`, `pingFrontendDeployHook()`, `stats.ts` count pattern;
  `frontend/scripts/finalize-cloudflare-output.ts` auto-packs any `/admin/*` page
  into the Access-protected Worker (no extra build config for new admin pages).
- Modern Web Guidance (retrieved 2026-12-02): `dialog` (native `<dialog>` confirm,
  no role/aria-modal/focus-trap), `forms`, `accessible-error-announcement`,
  `validate-input-after-interaction`, `required-field-feedback`,
  `platform-controls-dismiss-dialog`, `accessibility` — the admin list/editor reuse
  Blog's proven markup so the guidance applies unchanged.

**Acceptance criteria (Given/When/Then).**
1. Switcher: Given `/astrology/learn/the-12-rashis/`, when the visitor clicks
   हिन्दी, then navigation lands on `/hi/astrology/learn/the-12-rashis/` (HTTP 200,
   Hindi title + Hindi topic highlight + coming-soon notice). All 7 pairs verified
   in BOTH directions; the hub switch keeps working as today.
2. Mechanical twins: Given the `hasHiTwin()` learn exclusion is removed, when any
   HI page renders, then `withLang()` rewrites deep Learn links (hub cards, "Keep
   learning" cross-links, header mega-menu Learn article links) to `/hi/astrology/
   learn/<slug>/`; on EN pages they stay unprefixed.
3. Placeholder page: Given an HI article with `has_body=false`, when published,
   then the page renders `<h1>` Hindi title + highlight + honest "हिंदी लेख शीघ्र"
   notice + a visible link to the English edition + the related-topics list, and
   carries `<meta name="robots" content="noindex, follow">` with NO hreflang
   alternates.
4. Filled edition: Given both editions `has_body=true`, when pages render, then
   reciprocal hreflang en/hi/x-default links appear and the switcher targets the
   sibling article directly.
5. Sitemap: Given the build, then `sitemap.xml` lists the 7 EN Learn articles as
   today; empty-HI twins are excluded; an HI twin with body is included with
   reciprocal `xhtml:link` alternates (page hreflang and sitemap stay consistent).
6. Public API: Given `GET /api/v1/learn/articles?lang=…`, then only published,
   non-deleted rows return, ordered `sort_order.asc, created_at.asc`, each with
   `has_body`; `GET /api/v1/learn/articles/:slug?lang=…` returns the full article
   (`content_md`, SEO fields), `translations` (published sibling `{slug, lang,
   has_body}`), and `related` (≤3 same-lang articles by sort_order); missing or
   unpublished slug → 404.
7. Admin CRUD: Given a `content_editor` session, then `/admin/learn` lists with
   status/lang/search/sort filters and All/Trash tabs, creates, edits, publishes/
   unpublishes, trashes/restores, bulk publish/unpublish/trash, and Translate
   (create or 409-jump to the existing twin); purge is `super_admin` + `posts.purge`
   with a pre-image audit; every mutation writes `audit_log` and pings the frontend
   deploy hook.
8. Publish rules: Given EN publish with empty `content_md`, then rejected (422);
   given HI publish with empty `content_md` but non-empty `description`, then
   allowed with `has_body=false`; given HI publish with BOTH empty, then rejected.
9. Slug rules: Given a duplicate slug in the SAME lang, then Blog semantics apply
   (suffix/conflict handling); given the same slug in the other lang, then allowed
   (partial unique `(lang, slug) WHERE deleted_at IS NULL`).
10. Migration idempotency: Given `0024_learn_articles.sql` applied twice, then
    still exactly 7 EN + 7 HI rows, RLS active (public read published-only, staff
    write ≥ rank 3).

**Steps.**
1. Migration `0024_learn_articles.sql` (Supabase MCP): `learn_articles` table
   (Blog-shaped: id/slug/lang/translation_group_id/title/description/content_md/
   sort_order/status/seo_*/canonical_url/og_image_url/reading_minutes/author_id/
   deleted_at/created_at/updated_at), RLS policies, partial unique + lookup
   indexes, idempotent seed — 7 EN articles VERBATIM from the markdown files
   (`status='published'`, `sort_order` 1–7, fixed group UUIDs) + 7 HI twins
   (same slug, Hindi title + description, `content_md=''`, `status='published'`).
2. Backend: `src/lib/learn.ts` (validation + `has_body` rule per AC 8),
   `src/routes/v1/learn.ts` public API, `src/routes/v1/admin/learn.ts` admin API,
   `stats.ts` learn counts, mounts in `app.ts` + `admin.ts`; tests
   `learn-public.test.ts` + `admin-learn-route.test.ts`; `bun test` + `bun run lint`.
3. Frontend public: `content.ts` loaders (`fetchLearnArticles(lang)`,
   `fetchLearnArticle(slug, lang)`); remove the i18n learn exclusion; placeholder
   strings in `lib/i18n/learn.ts`; hub rewrite onto the API; shared
   `components/learn/LearnArticlePage.astro`; EN `[slug].astro` rewrite + NEW
   `hi/astrology/learn/[slug].astro`; sitemap pairing; delete the static
   collection + `content.config.ts` once verified.
4. Frontend admin: `admin/learn.astro` list + `admin/learn/edit.astro` editor
   (Blog patterns incl. S25 fixes: confirm→api→toast→load→return, `q` passed
   explicitly to `refresh()`), `Admin.astro` NAV entry, dashboard stat card +
   quick action.
5. Verification per the test plan below; BMAD code review before any commit;
   commits only inside the owning repos, only with owner consent (D8/D2).

**Test plan.** Backend `bun test` + `bun run lint`. Frontend `bun run lint` +
`bun run check` + `bun run build`, then inspect `dist/sitemap.xml` and the
generated HTML under `dist/astrology/learn/` and `dist/hi/astrology/learn/`.
Playwright E2E against `bun run preview` (astro preview is dead on the cloudflare
adapter): AC 1 switch on all 7 pairs both directions; AC 3 noindex + notice on
empty HI; AC 5 sitemap shape; hub + mega-menu deep links on HI pages; route-mocked
admin CRUD E2E (list/search/filter/create/edit/translate/confirm-trash/restore)
with `dialog` guide semantics (native dialog, Escape cancel, focus return).

**Risks.** Removing the static collection can break `content.config.ts` consumers
(grep before delete); sitemap URL count changes (S25 CI sitemap check tolerates
additions — verify); migrated markdown renders differently than the scoped-CSS
prose styles expect (keep the existing `:global()` prose block in the shared
component verbatim); empty-HI pages are new 200 routes that must never leak into
search (noindex + sitemap exclusion + hub "highlight only" pill all three enforced);
learn deploy-hook pings could spam Pages rebuilds on bulk edits (hook ping is
already idempotent per save — acceptable, matches Blog).

**DoD.** Migration applied + verified (14 rows, RLS); backend tests green;
frontend lint/check/build green; E2E evidence in `qa/evidence/`; switcher bug
fixed live-paths verified in build; epics.md 4.5 addendum + this story's status
flipped; commits/pushes only with explicit owner consent.

| # | Check | Result |
|---|-------|--------|
| R1 | Fact-check: every file/line/state claim re-verified against the working tree 2026-12-02 | PASS — i18n.ts exclusion + switcherHrefs fallback, hub `[slug]` route absence, content collection files, Blog stack files, capability names, stats pattern, finalize auto-pack all re-read this session |
| R2 | Coverage: both owner asks (admin CMS + bilingual twins) have endpoints, pages, and tests | PASS — backend public+admin+stats, frontend public routes + admin list/editor, unit + route + E2E steps |
| R3 | AC testability: every Given/When/Then observable | PASS — HTTP status/headers (noindex, hreflang), rendered text, sitemap XML, API envelopes, DB row counts |
| R4 | Ownership/consent: migration via MCP, backend-before-frontend deploy order, no commit/push without owner consent | PASS — matches D2/D8 and the agent operating rules |
| R5 | Risks incl. failure modes present (collection removal, sitemap drift, prose styling, empty-HI leak, hook spam) | PASS — each carries a mitigation |
| R6 | DoD closes with epics.md flip + pointer | PASS |
| R7 | Modern Web Guidance consulted and cited (`dialog`, `forms`, `accessible-error-announcement`, validation guides) | PASS — retrieved 2026-12-02, applied to admin editor/list reuse |

Review verdict: **approved for implementation** (BMAD review 2026-12-02) — proceed:
migration → backend (lib → routes → tests) → frontend public (i18n fix first) →
admin UI → verification → owner-consent gate for commits.

**BMAD Code Review & QA Verification (2026-12-02).**
- **Database & RLS:** Migration `20261202120000_learn_articles.sql` applied live to Supabase (`owgszyhxvyomxyxhoeed`) and verified: 14 published rows (7 EN verbatim with `has_body=true`, 7 HI highlight-only twins with `has_body=false`, matching slugs and `translation_group_id` UUIDs), RLS active with public published read + staff `admin_role_rank >= 3` write policies, per-language unique slug partial index (`(lang, slug) WHERE deleted_at IS NULL`) and per-group unique language index.
- **Backend API & Security:** Public `/api/v1/learn/articles` and `/api/v1/learn/articles/:slug` expose only published non-deleted rows with `has_body`, `translations`, and same-language `related`. Admin `/api/v1/admin/learn*` reuses `posts.read`, `posts.write`, `posts.purge` capability gates, enforces `validateLearnPublishable` (EN requires body; HI allows highlight-only publish, rejects both empty), sanitizes markdown on write, records audit entries (`learn_articles.*`), and triggers `"learn_save"` deploy hook pings. `GET /api/v1/admin/stats` additively returns `learn: { published, draft, trashed }`. `bun run lint` (144 files, 0 issues) and `bun test` (**707/707 pass**, 7,973 assertions across 50 files) green.
- **Frontend Public & SEO:** Removed `/astrology/learn/*` exclusion from `hasHiTwin()` / `switcherHrefs()`. Shared `LearnArticlePage.astro` renders full sanitized markdown with language-preserving internal links when `has_body=true`, or an honest Hindi coming-soon notice with counterpart link when `has_body=false`, setting `noindex={!article.has_body}`, omitting `hreflang` and JSON-LD until both editions have body prose, and excluding highlight-only pages from `sitemap.xml`. Static collection (`src/content/learn/*.md`, `src/content.config.ts`) removed with zero remaining references.
- **Frontend Admin & Modern Web Guidance (D15):** Added `Learn articles` sidebar link, dashboard stat card + quick action, `/admin/learn/` list, and `/admin/learn/edit/` editor (automatically packed into `dist/_worker.js/admin-pages.mjs`). Verified `dialog` (native `<dialog>` via `confirmDialog()`, Escape cancel without API mutation), `forms` (explicit labels, live preview XSS sanitization, immediate dropdown filtering + debounced `q` search, unsaved-changes guard), and `accessible-error-announcement` (`role="alert"` `#form-error`, `aria-invalid="true"`, explicit focus transfer to `#title`, `#content_md`, or `#description` on invalid submit).
- **Verification Results:** Frontend `bun run lint` (180 files, 0 errors), `bun run check` (0 errors, 0 warnings), full static `bun run build` against live Supabase via local backend (all 7 EN + 7 HI pages generated, `sitemap.xml` clean, Worker admin bundle verified), and Playwright E2E `qa/e2e-learn-s27.mjs` (**93/93 pass**, 0 console errors, 0 page errors).
- **Code Review Verdict:** **APPROVED — SHIPPED & LIVE (2026-12-02).**
- **Production Deployment & Live Verification (2026-12-02):**
  - **Database (Supabase `owgszyhxvyomxyxhoeed`):** Migration `20261202120000_learn_articles.sql` live (14 published rows: 7 EN full + 7 HI highlights).
  - **Backend (`Astro-Backend` `main`):** Pushed `bcf0810` + `2ab4dc2` (typecheck fix for test response shapes). GitHub Actions `Deploy Backend (Cloudflare Workers)` run `46932332338` succeeded (`707/707` tests, Biome 0 issues, `tsc --noEmit` 0 errors). Live Cloudflare Workers verified: `200` on `/api/v1/learn/articles?lang=en|hi` (7/7 EN `has_body=true`, 7/7 HI `has_body=false`), `200` on `/api/v1/learn/articles/the-12-rashis?lang=en|hi` with reciprocal translations, `401` unauthenticated on `/api/v1/admin/learn`.
  - **Frontend (`Astro-Frontend` `main`):** Pushed `fbe0f71`. GitHub Actions CI run `46932487527` succeeded and Cloudflare Pages deployed live to `https://vyotish.com`.
  - **Live E2E (`https://vyotish.com`):** `QA_BASE=https://vyotish.com QA_SKIP_ADMIN=1 bun qa/e2e-learn-s27.mjs` passed **72/72** (0 console errors, 0 page errors — all 7 EN ↔ HI article pairs, bidirectional language switcher clicks, Hindi mega-menu deep links, `noindex` + no-`hreflang` on highlight-only HI articles, and `sitemap.xml` with 7 EN / 0 HI Learn URLs). `/admin/learn/` and `/admin/learn/edit/` confirmed live behind Cloudflare Access (`302`).

## S28 · Owner issue report (2026-12-02) — Disclose cookieless Cloudflare Web Analytics in cookie banner & Privacy Policy — **SHIPPED & LIVE (2026-12-02)**

**Story.** As the site owner I want the cookie notice banner and Privacy Policy (both English and Hindi) to accurately disclose Cloudflare Web Analytics (`static.cloudflareinsights.com/beacon.min.js`) as cookieless aggregate traffic measurement, rather than making a blanket "does not load analytics or tracking yet" claim while Cloudflare edge injects its cookieless beacon.

**Grounding (verified 2026-12-02).**
- Live `https://vyotish.com/` HTML includes Cloudflare's edge-injected `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js/..." data-cf-beacon=...>` (cookieless, no GA4 loaded, CSP in `frontend/src/lib/public-response.ts:27` explicitly allows `https://static.cloudflareinsights.com`).
- `frontend/src/lib/i18n/chrome.ts:64-73` (`BASE_CHROME.en.consent`, `BASE_CHROME.hi.consent`) still claims `"Vyotish does not load analytics or tracking yet..."`.
- `frontend/src/lib/i18n/privacy.ts:36,68,177,209` and the live Supabase override `public.content_blocks` (`block_key = 'legal.privacy'`, consumed by `frontend/src/pages/privacy.astro` via `resolveLegalDoc`) still claim `"Nothing analytics-related loads before you explicitly accept."`.
- `frontend/src/layouts/Base.astro:171` ships an inline HTML comment with the same stale wording; `frontend/src/scripts/site-enhancements.ts:7` and `frontend/src/styles/base.css:163` carry matching comments.
- Modern Web Guidance (D15): copy-only change — no HTML structure, CSS layout, or client JS behavior changes; existing accessible `<div role="region" aria-label=...>` banner and `localStorage` dismiss behavior preserved.

**Acceptance criteria.**
- **AC 1 (Banner EN + HI):** On all EN and HI pages, `[data-consent-stub]` explicitly names cookieless Cloudflare Web Analytics for aggregate traffic (no cookies or cross-site tracking) and states consent will be asked before any cookie-based analytics run.
- **AC 2 (Privacy Policy EN + HI + DB):** `/privacy/` (from Supabase `legal.privacy` override + `privacy.ts` fallback) and `/hi/privacy/` (`privacy.ts`) distinguish cookieless Cloudflare Web Analytics from consent-gated cookie-based GA4, and list cookieless Web Analytics under Cloudflare in "Who we share data with", with updated date `2 December 2026` / `2 दिसंबर 2026`.
- **AC 3 (No stale claims in `dist/`):** Zero occurrences of `"does not load analytics or tracking yet"` or `"Nothing analytics-related loads before you explicitly accept"` anywhere in built `frontend/dist/`.
- **AC 4 (Visual & layout integrity):** Banner renders cleanly with zero clipping or overflow at desktop (`1366×768`) and mobile (`390×844`) in both EN and HI, and `Got it` / `ठीक है` still dismisses and persists `vyotish.consent.v1`.

**BMAD Story Review (2026-12-02):** PASS — grounded in live HTML + repo + Supabase DB override; minimal copy-only scope; testable ACs; owner consent gate before commit/push.

**BMAD Code Review & QA Verification (2026-12-02).**
- **Copy & DB Consistency:** Updated `frontend/src/lib/i18n/chrome.ts` (EN & HI cookie banner), `frontend/src/lib/i18n/privacy.ts` (EN & HI Privacy Policy Analytics + Cloudflare sharing bullets + `2 December 2026` / `2 दिसंबर 2026` updated date), stale HTML/CSS/JS comments (`Base.astro`, `site-enhancements.ts`, `base.css`), and the live Supabase `public.content_blocks` `legal.privacy` override (which wins over the in-repo fallback at build time).
- **Verification:** `bun run lint` (180 files, 0 errors), `bun run check` (0 errors, 0 warnings), full `bun run build` (exit 0), `dist/` sweep (`0` stale matches across all built pages), and Playwright verification across EN/HI desktop (`1366×768`) + mobile (`390×844`) + `/privacy/` + `/hi/privacy/` (**40/40 pass**, banner fits viewport cleanly, ≥44px dismiss target, persistence across reload, 0 page errors).
- **Modern Web Guidance (D15):** Copy-only change; no HTML/CSS/JS behavioral changes; existing `role="region"` landmark and dismiss controls verified intact.
- **Code Review Verdict:** **APPROVED — SHIPPED & LIVE (2026-12-02).**
- **Production Deployment & Live Verification:**
  - **Supabase DB (`owgszyhxvyomxyxhoeed`):** `public.content_blocks` (`block_key = 'legal.privacy'`) updated live.
  - **Frontend (`Astro-Frontend` `main`):** Pushed `4d2c0e6`. GitHub Actions CI run `46939816360` succeeded and Cloudflare Pages deployed live to `https://vyotish.com`.
  - **Live Verification (`https://vyotish.com`):** Playwright checks passed **26/26** across `/` and `/hi/` at desktop (`1366×768`) + mobile (`390×844`) and `/privacy/` + `/hi/privacy/` (cookieless Cloudflare Web Analytics disclosed in EN & HI banner + Privacy Policy, zero stale claims, banner fits viewport and dismisses cleanly, 0 page errors).

