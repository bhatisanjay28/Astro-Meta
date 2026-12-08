# Website audit fix batch 2 (S31) — 2026-12-08

## BMAD story

As a Vyotish visitor, I get one booking per click, read compatibility readings
directly in the page source, and share pages that preview properly. As an
operator, my public APIs resist bursts, fail fast when upstreams hang, keep
enquiry payloads bounded, and my credentials stay out of shared folders.

Owner-approved subset of the 2026-12-08 audit register
([AUDIT-REPORT.md](../../qa/audit-2026-12-08/AUDIT-REPORT.md)). AUD-001, 002
(Hindi DB content), 007 (og:image), 009, 011 (i18n strings), 023, 024, 025,
027, 029, 033–046 are explicitly deferred by the owner ("we will do remaining
later"). See [project decisions](../DECISIONS.md), the [epic plan](epics.md),
and [frontend instructions](../../frontend/AGENTS.md).

| Story | Register IDs | Acceptance checks |
| --- | --- | --- |
| Form integrity | AUD-003 | BookingForm disables its submit button between submit and settle (in-flight text, `finally` re-enable), mirroring BookingModal; one POST per click. |
| Compatibility SSR | AUD-004 | All 144 pair pages bake the full reading (facts + narrative) into prerendered HTML; `curl` shows content without JS; client script becomes progressive enhancement only. |
| Blog media weight | AUD-005 | Blog hub image bytes drop from ≈6 MB to ≤1 MB; every bucket image >300 KB recompressed or transformed at render; originals preserved. |
| Secret hygiene | AUD-006 | Service-role key rotated: new key staged on the Worker, live traffic verified, old key deleted, local `.env` updated; no key values echoed anywhere. |
| Structured data | AUD-008 | BreadcrumbList JSON-LD on every page that renders a breadcrumb UI (calculators, horoscope, panchang city, compatibility, kundli, matching, muhurat, consultation/pooja hubs + details, learn Article); FAQPage only where FAQs render on-page. |
| Link + label hygiene | AUD-010, 012 | Footer category links point at final slugs (no 308 hop); `/hi` pages prefer the Hindi dictionary availability strings over the EN-only `availability_label`. |
| Icon transfer | AUD-013 | CMS-selected icons outside the build subset no longer pull the 1.14 MB full face; subset covers icons actually served from the API, or unknown icons fall back in-subset. |
| API resilience | AUD-014, 015, 016, 017 | Horoscope responses carry public `Cache-Control`; panchang lat/lng + month endpoints clamp dates (±2 y; month ≥1900) and cache lat/lng compute; DB-backed GET groups are rate-limited without breaking SSR bursts; every upstream Supabase fetch has an `AbortSignal.timeout`. |
| Abuse + validation | AUD-018, 019, 032 | Enquiry `message` capped at 2000 chars; unset Turnstile secret logs once and surfaces in `/health`; blog search `%`/`\` wildcards stripped via the shared sanitizer. |
| DB + cron ops | AUD-020, 021, 028, 030 | `horoscopes(period, lang, status, date_key)` index live; panchang warm orders by population desc; watchdog resolves cleared alerts and prunes resolved ones; panchang warm writes a run log surfaced in `/health` with staleness alerting. |
| Dialog semantics | AUD-022 | BookingModal uses the native `<dialog>` + `showModal()` per Modern Web Guidance `dialog`: no hand-rolled trap/aria-modal, Esc + light dismiss, `dialog:modal`/`::backdrop` scroll containment, focus handled by the platform. |
| Admin + perf polish | AUD-026, 031 | Admin identity cached 30–60 s per token hash in isolate; font paths served immutable 1 y and primary faces preloaded. |

Modern Web Guidance guides applied: `dialog` (native `<dialog>` Rule 1,
`closedby`/light-dismiss fallback, scroll-containment CSS), `forms` (disable
submit after valid submission only), `optimize-image-priority` (lazy thumbs,
eager hero, explicit dimensions), `html` (resource priority). Search:
`bunx modern-web-guidance search "dialog focus trap"`; retrieves `dialog`,
`forms`, `optimize-image-priority`. Baseline notes: `<dialog>`/`showModal()`
widely available; `closedby` limited (Chrome/Edge 134+, Firefox 141+,
no Safari) → keep `closedby="any"` as enhancement with the guide's
pointer-position fallback so backdrop click still closes everywhere;
overscroll-behavior progressive (no overflow:hidden fallback per guide).

Deploy order: backend first (Workers), then DB migrations (Supabase MCP),
then frontend (Pages), then key rotation and media pass. BMAD review section
appended after implementation.

## BMAD review & live-verification record (2026-12-08)

### 1. Backend (`bhatisanjay28/Astro-Backend`) — SHIPPED & LIVE
- **Commit:** `a978b60` (`42d6205..a978b60`, branch `codex/gun-milan-release` → `main`)
- **Review:** Pre-commit BMAD review **APPROVED**; 971 tests passing (incl. `test/audit-batch2.test.ts`).
- **Supabase migration:** `20261208100000_audit_batch2_ops.sql` (`audit_batch2_ops`) applied via MCP and verified live (`astrologers.availability_label_hi`, `horoscopes_public_grid_idx`, `panchang_warm_log` + `panchang_warm_log_ran_at_idx`, RLS enabled).
- **Live deploy:** CI deploy to Cloudflare Workers `astro-backend.vyotish.workers.dev` **SUCCESS**.
- **Live probes:** `/health` returns `turnstile_configured: true`, `horoscope.content` 24/24/24/24, `open_alerts: []`, `panchang_warm` surfaced; `/api/v1/horoscope` returns `Cache-Control: public, max-age=300, stale-while-revalidate=600`.

### 2. Frontend (`bhatisanjay28/Astro-Frontend`) — SHIPPED & LIVE
- **Commit:** `80916b1` (`ef36995..80916b1`, branch `codex/gun-milan-release` → `main`)
- **Review:** Initial BMAD pre-commit review returned **BLOCK** with 5 findings:
  1. `[P1]` `src/pages/compatibility/[sign1]/[sign2].astro` — SSR skip could invoke `window.vyTrack` before `site-enhancements.ts` loaded. Fixed by deferring to a `DOMContentLoaded` one-shot listener when `window.vyTrack` is not yet defined; verified with an `addInitScript` recorder (fires once, 0 client pair fetches).
  2. `[P2]` `src/components/home/BookingModal.astro` — single-click backdrop dismiss fallback risked closing when dragging text selection out. Fixed with MWG `dialog` feature-detected (`!("closedBy" in HTMLDialogElement.prototype)`) `pointerdown` + `pointerup` outside-rect guard.
  3. `[P3]` `src/components/home/BookingModal.astro` — added `autofocus` to `#bk-name` so modal focus starts on the first input.
  4. `[P3]` `src/layouts/Base.astro` — added `(Astro.response.status ?? 200) < 400` to `structuredData` BreadcrumbList guard.
  5. `[P3]` `src/pages/consultations/index.astro` — removed `breadcrumbs` prop and unused `Crumb` import (page renders no visible breadcrumb trail).
- **Re-review verdict:** **APPROVE** (Biome clean, `astro check` 0 errors/0 warnings across 189 files, production build green).
- **Live deploy:** `Frontend CI` (#48043117307) **SUCCESS**; Cloudflare Pages deploy `c1fe5c4f-bae6-40af-baac-6f6102d6410f` **SUCCESS**.
- **Live verification (`https://vyotish.com`):**
  - `qa/e2e-s24-bilingual.mjs`: **133 pass, 0 fail**
  - `qa/e2e-zc-compatibility.mjs`: **ALL PASS** (prerendered `data-zc-ssr="1"` HTML, raw-HTML score/tips, 0 client fetch, Hindi axe, 78+78 sitemap)
  - `qa/e2e-booking-modal.mjs`: **ALL PASS** (native `<dialog>`, double-click lock, failure paths, no-email)
  - `qa/e2e-s22-horoscope.mjs`: all EN+HI functional checks pass (stops only at pre-existing CSP-blocked `axe` inline injection)
  - Live HTTP probes: `AUD-003` `aria-busy` lock in deployed `BookingForm` bundle; `AUD-008` `BreadcrumbList` live on visible-breadcrumb routes & absent on `/consultations/` and `404`; `AUD-010` old `/blog/category/basics` and `/blog/category/panchang-guides` slugs gone; `AUD-012` `/hi/consultations/` localized; `AUD-013` no full 1.14 MB icon font request; `AUD-022` native `<dialog id="booking-modal" closedby="any">` + `#bk-name autofocus`; `AUD-031` `/fonts/cinzel-600-latin.woff2` served `Cache-Control: public, max-age=31536000, immutable` with latin/devanagari preloads.

### 3. Blog media recompression (AUD-005) — SHIPPED & LIVE
- All 4 originals archived byte-identical in private Supabase bucket `media-originals` (`3.01 MB`, `473 KB`, `2.55 MB`, `2.49 MB`).
- Optimized `.webp` files uploaded to public bucket `media`: `156 KB`, `167 KB`, `220 KB`, `235 KB` (every object ≤ 235 KB, zero >300 KB).
- `public.media` (4 rows) and `public.blog_posts` (6 rows) updated atomically to `.webp` (`0` `.png` refs across `media`, `blog_posts`, `content_blocks`).
- After frontend `80916b1` went live on Cloudflare Pages, the 3 unreferenced `.png` objects were deleted from public bucket `media`.
- Live page-1 blog hub unique image transfer: **378.0 KB** (`/blog/`) and **316.0 KB** (`/hi/blog/`) — down from ~6 MB (≤ 1 MB AC met).

### 4. Service-role key rotation (AUD-006) — SHIPPED & LIVE
- Blast radius verified (0 hardcoded keys in repos/qa; Cloudflare Pages and the other two GitHub repos hold no Supabase keys): (1) Cloudflare Worker `astro-backend` secret `SUPABASE_SERVICE_ROLE_KEY`, (2) GitHub Actions `bhatisanjay28/Astro-Backend` secret `SUPABASE_SERVICE_ROLE_KEY` used by `.github/workflows/horoscopes.yml`, (3) local `backend/.env` (`sb_secret_` format, len 41 — independent rotation causes zero user sign-outs).
- Created new named secret key `vyotish_worker_2026_12` in Supabase Dashboard (`owgszyhxvyomxyxhoeed`), verified direct Supabase PostgREST `200`, staged to Cloudflare Worker `astro-backend` (`PUT` `200`) and encrypted via libsodium sealed box to GitHub Actions `bhatisanjay28/Astro-Backend` (`PUT` `204`).
- Verified live Worker endpoints (`/health`, `/api/v1/blog/posts`, `/api/v1/horoscope`, `/api/v1/content/home?lang=hi`, `/api/v1/astrologers?lang=hi`) all returned `200`, and dispatched `horoscopes.yml` via `workflow_dispatch` (run `#48051368556` → `success`).
- Deleted old `default` secret key in Supabase Dashboard (publishable key left untouched), proved old key now returns `401 Unauthorized` while all 5 post-revocation live Worker probes remain `200 OK`.
- Removed `backend/.env` from the Downloads repo tree, relocated dev credentials outside the repo tree (`~/.zcode/secrets/vyotish-backend.dev.vars`, `0600`), deleted all temporary key/crypto files, and verified zero `.env`/`.dev.vars` files and zero `sb_secret_` literals remain anywhere under `Astro-Meta/`. No key values were echoed anywhere.

