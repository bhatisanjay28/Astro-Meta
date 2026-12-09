# Website audit fix batch 3 (S32) — 2026-12-09

## BMAD story

As a Vyotish visitor, my newsletter submit cannot be double-fired, the mobile
drawer keeps my keyboard focus, the horoscope period switcher announces itself
to assistive tech, and Hindi and English blog articles cross-link as true
hreflang twins. As an operator, my auth audits never store raw attempted
emails, malformed JSON gets a clean 400, rate-limit keys cannot be spoofed via
`x-forwarded-for`, the horoscope pipeline self-heals after a missed 00:07 run,
the Worker knows it runs in production, and the learn list API stops shipping
full article bodies to list views.

Owner-approved subset of the 2026-12-08 audit register
([AUDIT-REPORT.md](../../qa/audit-2026-12-08/AUDIT-REPORT.md)) — "Fix below
for now, we will do remaining later": AUD-027, 029, 033, 034, 035, 036, 037,
038, 040, 041, 042, 043, 044, 045, 046 plus AUD-039 with two explicit owner
directives: (1) create the translation link between `rohini-nakshatra` (EN)
and `27-nakshatras` (HI); (2) create the Hindi link (twin row) for
`makar-sankranti-2` — owner writes the Hindi content later ("Just create
hindi link and transfer image for hindi link"). Still deferred and untouched:
AUD-001, 002, 007, 009, 011, 023, 024, 025. See [project
decisions](../DECISIONS.md), the [epic plan](epics.md), and [frontend
instructions](../../frontend/AGENTS.md).

Live-data facts established during recon (evidence in
[qa/audit-2026-12-08/evidence/](../../qa/audit-2026-12-08/evidence/)):
`rohini-nakshatra-star-of-growth-and-creativity` (EN, published) already holds
translation group `e0789e72-f66f-4144-a070-538d4262e173` — a singleton; the HI
`27-nakshatras` post (`अश्विनी-से-रेवती-तक-27-नक्षत्रों-का-स्वरूप-और-ज्योतिषीय-प्रभाव`,
id `8bd402fd-42a3-49f8-9c19-58e370f86d66`, published) holds singleton group
`c9310c99-6a64-48d2-9327-91c79d289ed1`; `mathematics-of-makar-sankranti-2`
(EN, published, id `f3277f56-fb1c-4779-b60e-811c3a3f8fb9`) has
`translation_group_id NULL` and no HI twin. A soft-deleted HI draft
(`95e18172…`) also carries the rohini EN group — it stays untouched (inert).
Blog table has no unique `(translation_group_id, lang)` constraint (plain
index only). `faq_items` (section `home`) currently holds 3 EN sample rows
(sort 0–2) and zero HI rows; the table has no `deleted_at` column.

| Story | Register IDs | Acceptance checks |
| --- | --- | --- |
| Audit privacy | AUD-027, 044 | `auth.login_failed` and `auth.login` audit rows store `details: { email_sha256 }` (SHA-256 of trim+lowercased email via a shared `sha256Hex` exported from `lib/audit.ts`, pattern from ops.ts DPDP erase); no raw email in any auth-route audit. The admin `users.create` audit keeps the owner-entered email (not attacker-controlled, covered by an existing test). |
| Auth JSON strictness | AUD-034 | All four auth routes (login, logout, change-password, refresh) parse the body strictly: malformed JSON → 400 `{ error: { code: "validation_error", message: "Body must be JSON" } }`, the newsletter/requests pattern. |
| Rate-limit keys | AUD-036 | New `lib/client-ip.ts` helper: `cf-connecting-ip` first; when `ENV === "production"` the `x-forwarded-for` fallback is dropped (returns `"unknown"`); dev keeps xff for local testing. Wired into all call sites (auth, newsletter, requests ×2). |
| Horoscope self-heal | AUD-029 | `horoscopes.yml` gains a second schedule shortly after the 06:20 IST watchdog (06:35 IST) so a missed 00:07 generation re-runs within hours. The Worker cron stays generation-free — passing `generateHoroscopes` into the Worker watchdog is rejected (S23 free-plan CPU-cap history: in-Worker generation died every firing). |
| ENV in production | AUD-033 | Deploy workflow runs `bunx wrangler deploy --var ENV:production`; `wrangler.jsonc` keeps its committed `development` default for local dev. |
| Learn list payload | AUD-035, 046 | Supabase migration adds `has_body boolean generated always as (btrim(content_md) <> '') stored` on `learn_articles` (column is `not null default ''`, so trim-check, not null-check); public learn list drops `content_md` from `LIST_COLUMNS`, reads `has_body`; detail translations/related queries select `has_body` instead of `content_md`. Blog list columns verified already lean (AUD-046 fold — no code change). |
| Newsletter double-submit | AUD-037 | NewsletterForm gets the BookingModal guard: `inFlight` flag, submit disabled + `aria-busy` during flight, `finally` restore — including the `VyotishTurnstile.getToken()` rejection path so a failed token fetch cannot leave the button disabled. |
| Drawer + tabs a11y | AUD-038 | Mobile drawer gets a focus trap (Tab/Shift+Tab cycle within the drawer, `offsetParent`-filtered so accordion `[hidden]` panels are skipped, focusout redirect, inert when drawer hidden; Escape-close + focus-return already exist). Desktop mega triggers keep `aria-expanded`/`aria-controls` on the `<a>`s — valid ARIA on `role="link"`, axe-clean in S31, and pinned by `qa/e2e-megamenu.mjs` M2 — documented as verified-no-change. HomeHoroscope period switcher becomes plain buttons + `aria-pressed` (tablist/tab roles dropped), grid gains `aria-live="polite"`; `qa/e2e-s22-horoscope.mjs` selectors updated from `[role="tab"]` to `[data-period]`. |
| Fonts audit | AUD-040 | Verified no legacy `.woff` fallbacks exist anywhere (0 in repo, 0 in dist, live 404); fonts.css ships woff2-only for all faces incl. Noto Sans Devanagari — no change, documented. |
| Amavasya moonrise | AUD-041 | New `faq_items` rows (section `home`, published, `is_sample=false`): EN at sort 3 documenting the vedic-day sunrise→sunrise window (pre-sunrise moonrise belongs to the previous day; calendar-day references may differ), plus the first HI row at sort 0 with equivalent Hindi copy. |
| Dead code | AUD-042 | `frontend/src/components/QuickKundli.astro` deleted (zero imports verified). |
| Console noise | AUD-043 | Turnstile `%c…NaN` + CF Access data-URI warnings are third-party; no action, documented. |
| Hreflang twins | AUD-039, 045 | (a) HI `27-nakshatras` row's `translation_group_id` → `e0789e72…` (joins rohini EN; one UPDATE). (b) New group uuid set on BOTH rows of the makar pair + insert of the published HI twin for `mathematics-of-makar-sankranti-2`: Devanagari slug `मकर-संक्रांति-का-गणित`, title `मकर संक्रांति का गणित`, honest short Hindi placeholder body (full content comes later from the owner), featured + og image = the EN row's `media/2026-11/mx0s7mbo-earth-orbit.webp` URL (same-URL reuse, no storage copy needed), `author_name` "Sagar Waters", `publish_at` mirrored from EN, `seo_title`/`seo_description` NULL (HI-row gotcha), `reading_minutes` 1. After a Pages rebuild, `/sitemap.xml` carries reciprocal `xhtml:link` alternates for both pairs and each article page emits hreflang twins. |

Modern Web Guidance (CLI `bunx --bun modern-web-guidance@1.0.3`): guides
retrieved — **`accessibility`** (§5 keyboard/focus: focus moves into overlays
and is contained; §8 live regions: `aria-live="polite"` for content refreshes;
§12 custom overlays: trap required for script-built dialogs; §2 ARIA must match
behavior) and **`dialog`** (native `<dialog>` forbids manual traps, but the
drawer is a custom overlay, so the trap is required); **`forms`** guidance
(disable submit while in flight only) re-applied for the NewsletterForm guard
mirroring the shipped BookingModal pattern. Baseline notes: focus-trap via
plain listeners (no dependencies); `aria-pressed` toggle buttons universally
supported; generated columns need PostgreSQL 12+ (Supabase ✓); GH Actions cron
jitter tolerated by scheduling 06:35 IST — the watchdog at 06:20 IST still
alerts first if the morning run failed, and the second run heals it without a
Worker CPU risk.

Deploy order: backend first (Workers), then DB changes (Supabase MCP migration
+ blog/FAQ data — the migration file is also committed to the backend repo so
the migration history stays in git), then frontend (Pages build picks up the
new blog twins + FAQ + code fixes). BMAD review section appended after
implementation.

## BMAD review (2026-12-09, pre-commit)

Per-commit QA review over the full diffs (backend 8 files + 3 new, frontend
4 files). **APPROVED with 2 findings, both resolved:**

1. **F1 · P2 · horoscopes.yml cron mismatch** — the self-heal cron was
   `'35 1 * * *'` = 01:35 UTC = **07:05 IST**, not the documented 06:35 IST,
   and the comment claimed "~28 min after the watchdog" (06:20 → 06:35 is
   15 min). Fixed to `'5 1 * * *'` (01:05 UTC = 06:35 IST) + comment. Still
   fires after the watchdog either way, so it would have worked — but the
   schedule must match its documented intent.
2. **F2 · cleared · learn reading_minutes fallback removal** —
   `reading_minutes: hasBody ? storedMin : null` drops the client-side
   `readingMinutes(content_md)` fallback. Verified against live data: 0
   published learn rows have a body without stored minutes, and the admin
   save path writes the value on every body change. Safe.

Verified in review: strict JSON parse (400 `Body must be JSON`) on all four
auth routes with the newsletter/requests error shape; `email_sha256` on both
the failed and the successful login audits (`body.email` is a validated
string before `.trim().toLowerCase()`); `clientIp()` drops the spoofable
`x-forwarded-for` fallback only when `ENV === "production"` (dev harness
keeps it) and is wired into all four rate-limit call sites; `--var
ENV:production` only on the main deploy leg; learn list/detail/translations/
related all read the DB-generated `has_body` (migration applied to Supabase
BEFORE this code deploys, so the old code never breaks); NewsletterForm
guard has no early-return leak — the form has no client-side validation
return, every path ends in `releaseGuard` (fetch chain `.finally`, getToken
rejection catch), and empty-email still goes to the server 400 as before;
HomeHoroscope `role="group"` + `aria-pressed` (script sync included) +
`aria-live="polite"` grid; Header drawer trap pinned by megamenu T7/T7b/T8
at 375/768/1280; QuickKundli deletion has zero references and the build is
green.

Test evidence: backend 980/980 + lint + typecheck clean; frontend lint
clean (20 pre-existing warnings, none in edited files), astro check 0
errors/7 hints, production build green; suites — megamenu all pass (M13
preview-only waiver), s22 32/32 (after the axe CSP-injection rot fix),
newsletter-guard 7/7 (new), e2e-horoscope vs live 84 ok with 1 pre-existing
unrelated `mantra has lang=hi` fail, dist-sweep clean of new findings (26 =
P11 blog-media baseline). Preview-only `h1=5` flakes in e2e-horoscope are a
transient wrangler-pages-dev SSR artifact (curl probes 6/6 clean, live run
clean) — waived.
