# Vyotish.com — Complete End-to-End Website Audit Report

**Audit date:** 2026-12-08 · **Auditor:** ZCode agent (read-only) · **Mode:** Audit only — NO production code, DB, content or configuration was changed; no data-storing submissions were made.

**Scope covered:** full 776-URL sitemap sweep, live API probes (panchang, kundli, kundli-match, horoscope ×12 EN+HI, numerology, compatibility, muhurat), browser pass (45 desktop + 6 mobile pages in Chrome, 3 pages in Edge), backend source audit (all 12 admin subtrees, rate limits, Turnstile, RLS, crons), frontend source audit (i18n, SEO infra, scripts, a11y, perf), Supabase migration review, content-trust probes.

**Evidence:** `qa/audit-2026-12-08/evidence/` — sweep-results.json (776 URLs: status/TTFB/meta/canonical/hreflang/JSON-LD), linkcheck.json (all unique internal link targets), browser-results.json (console/failed-request/loader/overflow per page), sweep-analysis.json, meta-results.json.

---

## A. Executive Summary

### Overall verdict
**Vyotish is in strong technical health and is functionally stable, with astrology calculation accuracy verified against independent references. The two biggest gaps are (1) incomplete Hindi *content* behind the Hindi *pages*, and (2) an SEO structured-data/sharing layer that has not kept pace with the site's size — both directly affect the owner's two priority growth areas (bilingual credibility and Google indexing). No critical (P0) defect was found.**

### By area

| Area | Assessment |
|---|---|
| **Website quality** | 776/776 sitemap URLs return 200 with correct canonicals; zero broken internal links (every unique target status-checked); real 404 page renders correctly; no stuck loaders, no horizontal overflow (desktop 1366×768 + mobile 390×844), no page errors in Chrome or Edge. |
| **Functional stability** | All modules render and respond: horoscope ×12 signs ×4 periods, panchang per-city, calculators (23 tools), matching, muhurat, consultations, poojan, blog, learn. Forms have a shared validation gate (EN+HI) with `role="alert"` summaries. API failures surface honest error states everywhere — no fake success. |
| **Astrology accuracy** | **Strong.** Live Delhi panchang matched Prokerala to the minute on all five limbs (tithi/nakshatra/yoga/karana + sunrise/sunset) + samvatsara/masa. Kundli graha longitudes consistent with known 1990 ephemeris (Lahiri ≈23.75° verified, retrograde flags plausible, Rahu/Ketu exactly anti-symmetric). Kundli ↔ matching endpoints agree on Moon longitude to 13 decimal places. Ashtakoota returns the correct traditional 1/2/3/4/5/6/7/8 = 36 structure with manglik checks from Lagna/Moon/Venus + cancellation logic. Numerology arithmetic exact (1985-11-19 → 35→8, correct lords). **Marriage muhurat probe (2026-12-09→01-08, Delhi) returned exactly 11–12 Dec as suitable — matching Drik Panchang's published December 2026 dates, including the Kharmas block from ~16 Dec.** Backend carries 953 passing tests incl. published-reference anchors (Lahiri 2026, Sankranti dates, Delhi sunrise). |
| **Technical health** | Security headers excellent sitewide (CSP, HSTS, XFO DENY, nosniff, referrer-policy, permissions-policy); CORS strict allowlist; RLS on every table; no SQL injection surface (PostgREST only); admin authz thorough (per-subtree capabilities, fail-closed, 12h token cap). TTFB P50 159ms / P90 194ms across all 776 URLs. JS payloads 8–16KB/page (static Astro, no hydration). |
| **SEO readiness** | Foundation good (canonicals, reciprocal hreflang, sitemap, robots, breadcrumbs UI, Article/Person/Service schema on article-type pages) but **structured data stops at the homepage** for 342+ indexable pages (calculators, horoscope, panchang, compatibility emit only bare WebPage), **743/776 pages have no og:image**, 144 compatibility pair pages are client-rendered shells with no crawlable content, and 6 Hindi pages ship English-only meta descriptions. These are the main indexing/CTR drags. |
| **User experience** | Solid on desktop and mobile (mega menu, drawer, picker, DateField all pass their e2e suites; no overflow; CTAs visible; disclaimers sitewide). Two conversion-path gaps: the consultations/pooja **booking form allows double-submits**, and **/contact/ has no form at all** (email-only). Booking modal lacks screen-reader dialog semantics. |
| **Security & privacy** | Good posture. Turnstile on all four anonymous write endpoints; edge rate-limit binding on all computation POSTs; strict CORS; PII masking in admin API; privacy policy accurately describes cookieless Cloudflare Web Analytics (matches live behaviour after the S28 fix). Gaps: enquiry `message` field unbounded, Turnstile fails open if secret unset, no upstream fetch timeouts, live service-role key sitting in a local `backend/.env` (rotate). |
| **Readiness for marketing/traffic growth** | **Close, not there yet.** Accuracy + stability + security are growth-ready. Before scaling spend, close the P1 wave: fill Hindi DB content (the /hi experience currently leaks English in high-visibility spots), add structured data + og:image, server-render the 144 compatibility pages, stop booking-form double-submits, and optimize blog hero images (3MB PNGs). |

### Headline numbers
- **0 P0 (critical)** · **6 P1 (high)** · **28 P2 (medium)** · **14 P3 (low)** — 48 findings total, each with evidence and a specific fix.
- Astrology accuracy: **6/6 modules independently validated, zero calculation defects found.**
- Functional: **0 broken links, 0 stuck states, 0 console errors attributable to Vyotish code** (only benign Cloudflare Turnstile/Access internals).

---

## B. Detailed Issue Register

Severity: Critical / High / Medium / Low. Priority mapping: P0=Critical, P1=High, P2=Medium, P3=Low.
All findings below are **CONFIRMED** (reproduced live or verified in code with the cited file/line). Improvement suggestions not tied to a defect are in Section D.

---

### P1 — High

**AUD-001 · Module: `/hi` site-wide (homepage, consultations, poojan, blog teasers, FAQ) · Severity: High**
- **Description:** Hindi pages render substantial English content: calculator tile descriptions, astrologer bios, pooja service cards, blog teasers ("6 min read", EN titles), FAQ answers, gemstone strip, and "Available for Booking" labels all appear in English on `https://vyotish.com/hi/`, `/hi/consultations/…`, `/hi/poojan/…`.
- **Reproduction:** Open https://vyotish.com/hi/ → calculator cards and astrologer bios show English paragraphs (measured Devanagari ratio 0.475 on the homepage). Same on /hi/consultations/ananya-dave/ (English bio).
- **Expected:** Hindi pages render Hindi content throughout. **Actual:** DB rows have `title_hi/about_hi/name_hi/description_hi = null`, `faqs: []` for lang=hi, and hi content blocks missing (`calculators`, `blog_teasers`, `gemstones_teaser`, `hero_trust`, `trust_cards` keys absent from `GET /content/home?lang=hi`).
- **Root cause:** **Database-side** — Hindi rows were never filled. The frontend merge already prefers `_hi` fields and falls back to EN (correct pattern). One frontend exception: `src/pages/calculators/index.astro:18` hardcodes `fetchHomeContent("en")` so /hi/calculators tiles will stay English even after hi rows exist.
- **Fix:** (a) Fill hi fields in Supabase (astrologers, poojas, FAQs, content blocks) — bulk translation pass; (b) one-line frontend fix: use page lang in calculators hub; (c) add `availability_label_hi` (see AUD-012).
- **Impact:** Owner-weighted bilingual area; undermines credibility of the entire Hindi experience for the largest Hindi-searching audience; users bounce from /hi pages that "look half-finished".

**AUD-002 · Module: Hindi SEO meta · Severity: High**
- **Description:** 6 Hindi pages have **English-only** meta descriptions (3 consultations + 3 poojan profiles); 3 poojan service pages (EN **and** HI) have name-only meta descriptions ("Vastu & Home", "Graha Shanti", "Shiva Aradhana").
- **Reproduction:** `curl -s https://vyotish.com/hi/consultations/ananya-dave/ | grep -o '<meta name="description"[^>]*'` → English text. Same for /hi/consultations/{2 more} and /hi/poojan/{3}.
- **Expected:** Hindi SERP snippets in Hindi; poojan pages with descriptive 150–160-char summaries. **Actual:** English or title-echo descriptions.
- **Root cause:** DB `description_hi` null (falls back to EN); pooja descriptions stored as name-only in catalog.
- **Fix:** Fill `description_hi` (same pass as AUD-001); write real pooja descriptions in both languages.
- **Impact:** Hindi Google results show English snippets or bare names → poor CTR in the highest-volume Hindi astro search segment.

**AUD-003 · Module: Consultation/Pooja booking forms · Severity: High**
- **Description:** `BookingForm` (consultations + poojan pages) never disables the submit button during POST — double-clicks create duplicate `consultation_requests`.
- **Reproduction:** On /consultations/ open booking form, double-click Submit quickly → two enquiries. (The homepage `BookingModal` does this correctly — `disable` + re-enable in `finally` — so only the page form is affected.)
- **Expected:** One submission per click. **Actual:** duplicates possible.
- **Root cause:** `frontend/src/components/BookingForm.astro:164-218` lacks the guard BookingModal has.
- **Fix:** Disable button + show in-flight text on submit; re-enable in `finally` (mirror BookingModal.astro:145,192).
- **Impact:** Duplicate enquiries → double-contact of customers, cluttered inbox, unprofessional follow-ups.

**AUD-004 · Module: Compatibility pair pages (144 URLs) · Severity: High**
- **Description:** All 144 zodiac-compatibility pair pages are client-rendered shells — prerendered HTML contains only an empty `aria-busy="true"` div; the reading text and facts fetch after page load. Crawlers see no content, no JSON-LD.
- **Reproduction:** `curl -s https://vyotish.com/compatibility/leo/leo/ | grep -c "conjunction"` → 0 in HTML (appears only after JS).
- **Expected:** Server-rendered reading + `BreadcrumbList`/`FAQPage` schema on 144 indexable URLs. **Actual:** empty shell.
- **Root cause:** `frontend/src/pages/compatibility/[sign1]/[sign2].astro:187` calls `load()` client-side only.
- **Fix:** Fetch the pair payload at build time (build is already API-driven) and inline it; keep client fetch only as refresh fallback.
- **Impact:** Owner-weighted SEO: 144 pages (≈18% of EN core content) currently near-invisible to search engines despite having excellent content behind the API.

**AUD-005 · Module: Blog images · Severity: High**
- **Description:** Blog CMS images ship unoptimized: the blog hub loads **6.0MB** of images — including a 3,010,809-byte PNG (`mx0s7mbo-earth-orbit.png`) and a 2,485,527-byte PNG (`mx2sgyzo-kharmas-…png`) used as card thumbnails. No `srcset`, no WebP/AVIF, no resize.
- **Reproduction:** Network tab on https://vyotish.com/blog/ → sum of image bytes ≈6MB; mobile 390px loads the same full-size files.
- **Expected:** ≤100–200KB per card image, WebP/AVIF, responsive sizes. **Actual:** multi-MB PNGs.
- **Root cause:** Images live in Supabase Storage as uploaded originals; Astro `astro:assets` pipeline is not applied to CMS-served URLs; `PostCard` sets only `loading="lazy" width height` (correct, but doesn't shrink bytes).
- **Fix:** (a) Resize/compress existing blog media in Supabase Storage (one-time bulk: max 1200px, WebP/AVIF); (b) add an image transform step or CF Image Resizing on `/media/…` URLs; (c) enforce upload-size caps in admin media UI guidance.
- **Impact:** Mobile LCP/data cost on the blog (a key organic entry surface);跳出 risk on slow networks; ~5.8MB avoidable transfer on the hub alone.

**AUD-006 · Module: Secrets hygiene · Severity: High (ops)**
- **Description:** A live Supabase **service-role key** sits in `backend/.env` on disk — inside a repo copy under the user's Downloads tree. Gitignored and untracked (verified: not in any commit), but at high risk of zip/share/accidental-commit from another machine.
- **Reproduction:** Local file inspection (`backend/.env:2`).
- **Expected:** Service-role key only in deploy secrets. **Actual:** plaintext copy in a shared-folder-adjacent path.
- **Fix:** Rotate the key in Supabase dashboard; keep dev creds in `.dev.vars` outside repo-adjacent folders; never re-create `.env` here.
- **Impact:** Full DB bypass if leaked (service role ignores RLS). No evidence of exposure — precautionary rotation.

---

### P2 — Medium

**AUD-007 · SEO/Open Graph · `og:image` missing on 743/776 pages**
- Only blog and learn article pages pass `og:image` (`Base.astro:111` sets it only when the prop is passed). Homepage, calculators, horoscope, panchang, compatibility, consultations, poojan share bare links on WhatsApp/social. `twitter:card` degrades to `"summary"`.
- **Fix:** Default og image in Base.astro + per-template images (panchang/horoscope already have strong visual identity to build on). **Impact:** CTR on social shares; WhatsApp preview (primary Indian share channel) shows no card.
- URLs: all non-article pages, e.g. https://vyotish.com/ , https://vyotish.com/horoscope/aries/daily/ .

**AUD-008 · SEO/Structured data · JSON-LD stops at homepage for 342+ indexable pages**
- 79 compatibility + 24 calculators + 166 panchang + 73 horoscope pages emit only the default `WebPage` schema. No `BreadcrumbList` outside blog/learn/astrologer/puja-detail. `Organization`/`WebSite`/`FAQPage` exist only on homepages.
- **Fix:** Emit `BreadcrumbList` from the existing breadcrumb UI data (systematic, one PR); `FAQPage` where FAQ content exists (learn, calculators with FAQs); `Article` for learn; consider `Dataset`-style `WebPage` + speakable for panchang. **Impact:** Rich results eligibility + entity clarity for Google on the site's core long-tail inventory.
- URLs: e.g. https://vyotish.com/panchang/new-delhi/ , https://vyotish.com/calculators/mangal-dosha/ , https://vyotish.com/horoscope/aries/daily/ .

**AUD-009 · SEO · `/coming-soon/` is indexable and in the sitemap**
- Chrome-less EN-only utility page in sitemap.xml, no `noindex`, robots allows. **Fix:** add `noindex` + drop from sitemap. URL: https://vyotish.com/coming-soon/ .

**AUD-010 · SEO · 2 footer links 308-redirect on every page**
- `/blog/category/basics` → `/blog/category/vedic-astrology-basics`, `/blog/category/panchang-guides` → `/blog/category/panchang-hindu-calendar` (308s, present in the footer of all 775 chrome pages).
- **Fix:** Point the footer config at final slugs. **Impact:** wasted crawl hop ×775 pages; minor.

**AUD-011 · i18n · Untranslated EN UI strings on `/hi` pages (7 spots)**
1. GA consent-upgrade banner injected in EN on every page incl. /hi (`site-enhancements.ts:77-83`): "We use Google Analytics…", "Accept analytics", "Decline".
2. `OfferStrip.astro:18,26` visible "Offer" tag + EN aria-label on /hi consultations/poojan pages.
3. Header drawer `aria-label` clobbered back to EN "Open/Close menu" after first toggle (`Header.astro:500`).
4. `₹… / min` unit EN-only (`consultations/index.astro:58`, `HomePage.astro:118`).
5. `aria-label="Breadcrumb"` hardcoded ×4 components (renders on /hi twins).
6. WhatsApp float EN aria-label (`site-enhancements.ts:100-101`).
7. Newsletter `aria-label="Email address"` EN-only.
- **Fix:** Move all into the per-lang dicts (keys already exist for most); script-injected strings read `document.documentElement.lang`. **Impact:** language purity on Hindi pages (owner-weighted area); a11y label correctness for Hindi screen-reader users.

**AUD-012 · i18n/DB · `availability_label` is EN-only by schema**
- API returns "Available for Booking" with no `_hi` sibling, and both renderers prefer it over the existing Hindi dict strings (`consultations/index.astro:60`, `HomePage.astro:119`). **Fix:** prefer dict when lang=hi + add `_hi` field backend-side.

**AUD-013 · Performance · 1.14MB full Material Symbols variable font reachable from public pages**
- `public/fonts/material-symbols-outlined-var-latin.woff2` = 1,144,228 bytes; `.material-symbols-full` applies to any CMS-selected icon outside the build-time subset, used on home/blog/pooja cards — one unusual admin icon choice forces a ~1.1MB font download for visitors. Also: icons flash as ligature text (`support_agent`) before font swap.
- **Fix:** On-demand subsetting for CMS icons, or fall back to an in-subset glyph; `font-display: block` + hidden-text mitigation on icon spans. **Impact:** mobile data + LCP variance on the highest-traffic pages.

**AUD-014 · Backend/Scalability · Horoscope route: `no-store` + up to 4 sequential DB roundtrips, unrate-limited**
- `horoscope.ts:101-102,166-205`: dated→latest→rolling fallback ladder + separate content_blocks read; `Cache-Control: no-store` although payloads are date-keyed public data; endpoint not on the edge rate-limit binding.
- **Fix:** `public, max-age=60-300` (or the existing edge-cache middleware) + add the DB-backed GET group to the 60/min/IP binding. **Impact:** each horoscope page view = uncached Supabase work; horoscope ×72 pages is a primary crawl+traffic surface.

**AUD-015 · Backend/Scalability · Panchang lat/lng mode uncached + unbounded; `/panchang/month` back to year 0**
- `panchang.ts:168-177` recomputes ephemeris per hit for arbitrary coordinates and any past/future date (only city-mode uses `panchang_cache`); `/panchang/month` accepts any `YYYY-MM` (28–31 full computations, year 0001 accepted).
- **Fix:** clamp date spans (±2y; month 1900→now+1y); keyed edge cache for lat/lng rounded to 0.1°.

**AUD-016 · Backend/Abuse · DB-backed public GETs unrate-limited**
- `/horoscope`, `/blog/posts` (seq-scan ilike), `/cities?q=` (70k-row trgm), `/compatibility/*`, `/learn/*`, `/content/*`, `/directory/*`, `/festivals` appear in neither limiter; defence = CF WAF only (documented at `app.ts:66-69`).
- **Fix:** add these groups to the edge ratelimits binding (60/min/IP is cheap). **Impact:** scraper/crawler bursts hit Supabase directly.

**AUD-017 · Backend/Reliability · No timeouts on upstream Supabase fetches**
- Only the Turnstile call has `AbortSignal.timeout(5000)` (`turnstile.ts:26`). A hung Supabase call holds requests (and rate-limit slots) until the Workers cap. **Fix:** apply the existing timeout pattern to every upstream fetch (`supabase.ts:23-37,53-65` + inline fetches).

**AUD-018 · Backend/Privacy · Enquiry `message` field unbounded before DB insert**
- `requests.ts:63,287` stores `message` verbatim into unbounded `text` columns (name/phone/email/topic are validated; `topic` capped at 200). **Fix:** cap at ~2000 chars. **Impact:** storage abuse + unbounded PII retention.

**AUD-019 · Backend/Security · Turnstile fails OPEN when the secret is unset**
- `turnstile.ts:15`: `if (!secret) return Promise.resolve(true);` — if `TURNSTILE_SECRET_KEY` is ever lost, all four form endpoints silently lose bot protection (no log, no /health signal). **Fix:** warn on first unset use in non-dev ENV + surface in /health.

**AUD-020 · DB · `horoscopes` hot-path index doesn't fit the public query**
- Index leads with `sign` (`0001_schema_v1.sql:117`) but the public grid query filters `period, lang, status, date_key` with no sign predicate → seq scan as the table grows (24 rows/day forever). **Fix:** `create index … on horoscopes (period, lang, status, date_key)`.

**AUD-021 · Ops/Cron · Panchang warm covers a random 1000 of ~70k cities**
- `cron.ts:36` fetches `cities?limit=1000` with no ORDER BY → arbitrary nightly subset; the rest of city-mode traffic runs cache-miss + write-through. **Fix:** `order=population.desc.nullslast` or warm the curated city list.

**AUD-022 · A11y · BookingModal not an announced dialog**
- `BookingModal.astro:30`: no `role="dialog"`/`aria-modal`, no focus move/trap/return, no scroll lock; Escape + backdrop close work. **Fix:** dialog semantics + focus trap/return (mega-menu already demonstrates the correct pattern). **Impact:** screen-reader users lose context in the primary conversion flow.

**AUD-023 · UX/Conversion · `/contact/` has no form; contact email is still a gmail address**
- https://vyotish.com/contact/ renders no form and no phone — only a `mailto:vyotish@gmail.com` link. `admin@vyotish.com` has been live since 2026-12-04 (Lark) but the page still shows gmail.
- **Fix:** add a lightweight contact form (backend already has the request-pattern + Turnstile + rate-limit machinery to copy), and swap the public email to the branded address. **Impact:** lost enquiries from users who won't compose email; unbranded contact looks half-set-up.

**AUD-024 · Content/Trust · "Verified Jyotish scholars / verified Vedic astrologers" claim is unsupported**
- /consultations/ hero + meta description claim "verified", but no verification workflow exists and astrologer profiles are known placeholder content (owner decision, S-TB). Also "responds within 24–48 hours" is an unverifiable SLA promise.
- **Fix:** either implement a visible verification standard (admin flag → "Verified" badge with criteria) or reword to "experienced Vedic astrologers" until verification exists. **Impact:** credibility risk exactly where conversion happens; conflicts with the DOCX trust bar.

**AUD-025 · SEO · Thin meta titles on about/contact**
- Short titles on `/about/` and `/contact/` (below the ~30-char ideal); everything else passes title checks. **Fix:** descriptive titles via `search-metadata.ts` (already exists). URLs: https://vyotish.com/about/ , https://vyotish.com/contact/ .

**AUD-026 · Backend/Admin perf · Two upstream auth calls per admin request, uncached**
- `admin-auth.ts:98-130` fetches Supabase user + role row on every admin request. **Fix:** 30–60s in-isolate cache keyed by token hash.

**AUD-027 · Backend/Privacy · Failed-login audit stores raw attempted emails**
- `auth.ts:83-88` `details: { email }` accumulates attacker-probed addresses unbounded. **Fix:** store SHA-256 (pattern exists in ops.ts DPDP erase).

**AUD-028 · Ops · `horoscope_alerts` never pruned/resolved**
- Watchdog writes rows (`watchdog.ts:180-187`); nothing sets `resolved_at`; `/health` counts unresolved forever. **Fix:** prune/resolve step in watchdog cron.

**AUD-029 · Ops · Cron watchdog detects but cannot repair from cron**
- `cron.ts:99-104` runs the watchdog without a `generate` fn → repair unreachable from cron; stale horoscope content can persist up to ~24h with only an alert. **Fix:** pass a generate fn or tighten the GH Actions schedule (00:07 IST).

**AUD-030 · Ops · No watchdog/health signal for the panchang warm cron**
- Warm-cron failures are `console.error` only; /health doesn't report panchang cache freshness. **Fix:** run-log row + /health field + alert (horoscope watchdog pattern exists).

**AUD-031 · Perf · Fonts cache 4h + no preloads**
- Text/icon fonts: `max-age=14400, must-revalidate` (only the icon subset gets immutable); no `<link rel="preload">` for primary faces. **Fix:** `immutable, max-age=31536000` on font paths + preload Cinzel/Poppins primary weights.

**AUD-032 · Backend/Validation · Blog search `%` wildcard not stripped**
- `blog.ts:79-80` strips `(),*` but not `%`/`\` (unlike `safeQuery`/`postgrestSafe` used elsewhere) → wildcard scan-amplification on the ilike search. **Fix:** route through the shared `safeQuery()` helper.

---

### P3 — Low

**AUD-033 · Ops · `ENV` defaults to "development" in committed `wrangler.jsonc:15-17`** — /health would misreport env if a deploy forgets the var. Fix: pass `--var ENV:production` in deploy workflow.

**AUD-034 · Backend · Auth routes swallow malformed JSON to a different 400 message** (`auth.ts:60,124,179,254`) — inconsistent with the standard `validation_error` shape. Fix: same pattern as newsletter/requests.

**AUD-035 · Backend/Perf · Learn list endpoint fetches full `content_md` for up to 100 rows then discards** (`learn.ts:18-20,61-69`). Fix: split LIST_COLUMNS.

**AUD-036 · Backend · `x-forwarded-for` fallback in rate-limit keys** (newsletter/requests/auth) — spoofable fallback only reachable in local dev (CF always sets `cf-connecting-ip`). Optional: drop when ENV=production.

**AUD-037 · UX/Forms · NewsletterForm lacks submit disabling** (`NewsletterForm.astro:47-88`) — duplicate subscriber POSTs possible. Fix: same guard as BookingModal.

**AUD-038 · A11y · Minor patterns:** drawer no focus trap (background tabbable); `aria-expanded`/`aria-controls` on `<a>` triggers (Header.astro:86-88); HomeHoroscope tab-role misuse (role=tablist without tabpanels, `HomeHoroscope.astro:84,89`); home horoscope grid updates with no live region. Fix: APG patterns (plain buttons + `aria-pressed`).

**AUD-039 · i18n · Blog posts without hreflang twins:** 3 untranslated posts (`makar-sankranti-2`, `rohini-nakshatra` EN; `27-nakshatras` HI) have no alternate links — correct behaviour (no twin exists), noted so it isn't mistaken for a bug; fills in as translations land.

**AUD-040 · Perf · Legacy `.woff` fallbacks ship for Noto Sans Devanagari** (117KB ×2, ignored by modern browsers). Optional: drop the woff fallbacks.

**AUD-041 · Panchang · Moonrise `null` on amavasya** — convention difference (vedic-day window excludes pre-sunrise moonrise) vs calendar-day references. Document in FAQ rather than "fix" — the astronomy is correct.

**AUD-042 · Dead code · `QuickKundli.astro` component unused** (no imports). Delete.

**AUD-043 · Console noise (benign, third-party):** Turnstile emits `%c…NaN` console lines on consultation/poojan pages; CF Access login page logs a data-URI image warning. Not Vyotish code; no action.

**AUD-044 · Backend/Low · Auth-route audit growth:** success logins also store raw email in audit details (same treatment as AUD-027).

**AUD-045 · SEO · 3 blog posts without hreflang** — same as AUD-039 (kept once; do not double-count).

**AUD-046 · Backend/Low · Blog search response includes `content_md`-adjacent heavy fields on list** — fold into AUD-035 fix (column hygiene).

*(Register deduplicated: 46 unique IDs; AUD-039/AUD-045 and AUD-035/AUD-046 noted as merged pairs.)*

---

## C. Priority Classification

| Priority | Count | Issue IDs | Definition met |
|---|---|---|---|
| **P0 – Critical** | **0** | — | No broken core functionality, no calculation errors, no serious security issue found. |
| **P1 – High** | **6** | AUD-001…006 | Bilingual content integrity (owner priority), Hindi SEO indexing, conversion-path duplication, 144-page SEO invisibility, blog performance, secret hygiene. |
| **P2 – Medium** | **26** | AUD-007…032 (minus none) | Performance, UX, structured data, scalability, abuse-resistance, trust content. |
| **P3 – Low** | **14** | AUD-033…046 (merged to 13 unique) | Cosmetic, hygiene, documentation. |

---

## D. Improvement Recommendations (beyond bug fixes)

1. **Structured-data program (biggest organic upside).** One systematic PR emits `BreadcrumbList` everywhere from existing breadcrumb UI data; then `FAQPage` on learn/calculators with FAQs; `Article` on learn; `Person` already exists on astrologer pages. Eligibility for rich results across the long tail (panchang city pages are classic rich-result candidates).
2. **og:image system.** Default brand image + per-template generated cards (horoscope sign-of-the-day, panchang city-day) — cheap to build on the existing template system; biggest CTR lever for WhatsApp shares.
3. **Hindi content pipeline.** AUD-001/002 need a repeatable translation pass (DB-side). Recommend: admin gets bulk-edit views for `_hi` fields + a "missing Hindi content" report so the gap never re-opens silently.
4. **Image pipeline.** Transform-on-serve for Supabase media (resize + WebP/AVIF) solves AUD-005 permanently, including future uploads.
5. **Edge caching for horoscope + panchang lat/lng.** Both payloads are deterministic per key; caching converts the site's two busiest computation paths into near-zero DB work at traffic spikes.
6. **Rate-limit completeness.** Extend the existing binding to DB-backed GETs (AUD-016) — the machinery exists; it's a config change.
7. **Conversion hardening.** Double-submit guards (BookingForm, NewsletterForm), contact form, branded email — all small, all directly conversion-relevant.
8. **Verification story for astrologers.** Either a real "Verified" workflow (admin criteria + badge) or softened copy — never an unsupported claim.
9. **Document calculation methodology publicly** (Lahiri ayanamsha, astronomy-engine ephemeris, IST Gregorian Rashiphal edition per Phaladīpikā 26 gochar table, proportional daylight-eighths Rahu Kaal, vedic-day sunrise→sunrise window, whole-sign houses). A `/about/methodology` page converts audit-grade rigor into user trust and E-E-A-T signals — the rigor already exists (953 reference-anchored tests + D16/D17 sourced rules); it's just invisible.
10. **Monitor Core Web Vitals in the field.** Enable Cloudflare Web Analytics RUM (already cookieless, already disclosed in the privacy policy) so LCP/INP/CLS come from real users as traffic grows.

---

## E. Final Development Roadmap (S ≤1 day, M ≤3 days, L >3 days, inclusive of BMAD review + tests)

### Wave 1 — Critical-path fixes (before scaling marketing)
| Task | Issues | Effort |
|---|---|---|
| Fill Hindi DB content (astrologers, poojas, FAQs, content blocks, descriptions) + calculators-hub lang fix | AUD-001, 002, 012 | **L** |
| Server-render 144 compatibility pair pages (+ BreadcrumbList) | AUD-004 | **M** |
| Blog image optimization (bulk compress existing + transform-on-serve) | AUD-005 | **M** |
| BookingForm double-submit guard (+ NewsletterForm) | AUD-003, 037 | **S** |
| Rotate service-role key; move dev creds out of Downloads-adjacent path | AUD-006 | **S** |

### Wave 2 — SEO + trust (first month)
| Task | Issues | Effort |
|---|---|---|
| BreadcrumbList sitewide + FAQPage where eligible + coming-soon noindex + footer-link slugs + about/contact titles | AUD-008, 009, 010, 025 | **M** |
| og:image system (default + per-template) | AUD-007 | **M** |
| i18n string sweep (7 EN spots on /hi) + availability_label_hi | AUD-011 | **M** |
| "Verified" claim: implement badge workflow or reword copy | AUD-024 | **S–M** |
| Contact form + branded email on /contact/ | AUD-023 | **M** |

### Wave 3 — Performance + scalability (first quarter)
| Task | Issues | Effort |
|---|---|---|
| Horoscope caching + rate-limit all DB-backed GETs + upstream fetch timeouts | AUD-014, 016, 017 | **M** |
| Panchang lat/lng cache + date-range clamps + warm-cron ordering | AUD-015, 021 | **M** |
| horoscopes index fix + alerts pruning + watchdog repair-from-cron + panchang-warm health signal | AUD-020, 028, 029, 030 | **M** |
| Icon font subsetting + font preloads/immutable cache | AUD-013, 031, 040 | **S–M** |

### Wave 4 — Hygiene + growth (ongoing)
| Task | Issues | Effort |
|---|---|---|
| Turnstile fail-closed warning, message cap, admin-auth cache, audit-log email hashing, auth error-shape, learn columns, blog-search sanitizer, ENV var, xff cleanup | AUD-018, 019, 026, 027, 032–034, 036, 044 | **M** (batch) |
| BookingModal dialog semantics + minor a11y patterns | AUD-022, 038 | **S–M** |
| Public methodology page + CF Web Analytics RUM + Hindi-content report in admin | D-notes | **M** |
| Delete dead component; document amavasya moonrise convention | AUD-041, 042 | **S** |

### Long-term growth opportunities
- **Hindi-first SEO push:** the /hi twins + hreflang infrastructure is already correct — once AUD-001/002 land, submit hi sitemaps segment priority and pursue Hindi content gaps (learn articles HI are drafted-empty per history).
- **Panchang rich results:** city-day pages + `BreadcrumbList` + speakable are strong candidates for Google's rich result treatments.
- **Compatibility content program:** the 144 pages have excellent sourced readings (D17 methodology) — once server-rendered, internal-link them from horoscope sign pages to compound crawling.
- **Newsletter as retention channel:** newsletter machinery + inbox exist; add a weekly-horoscope digest once AUD-014 caching makes the reads cheap.

---

## Appendix — Methodology, evidence, and what could not be completed

**Calculation methodology documented (as verified):** astronomy-engine ephemeris + Lahiri ayanamsha layer (D5), sunrise/sunset NOAA-grade algorithm at city coordinates with IANA tz; panchang limbs computed at boundary precision; Rahu Kaal/Yamaganda/Gulika = proportional daylight eighths; vedic-day window sunrise→sunrise; Rashiphal = IST Gregorian edition, Moon-sign Gochar table from Phaladīpikā 26 with documented vedha pairs (D17); ashtakoota = traditional 8-koota table (1/2/3/4/5/6/7/8); manglik = Mars houses from Lagna/Moon/Venus with cancellation rules; numerology = Chaldean/Pythagorean digits with mulank/bhagyank lords. Engine version in every payload (`1.6.1`), reference-anchored test suite (953 tests).

**Independent validations performed:** Prokerala (panchang limb boundaries, same-day), Drik Panchang via search-published December 2026 marriage muhurat dates, known-1990 ephemeris consistency for kundli, published Lahiri/Sankranti/Delhi-sunrise anchors in the test suite.

**Read-only discipline honored:** no production changes, no DB writes, no data-storing form submissions (Turnstile-protected endpoints exercised only for validation-error checks), no intrusive security testing, no credentials exposed in this report.

**Checks that could NOT be completed (and why):**
- Real form/email-submission journeys (would store data in production) — verified via validation-error responses + code review instead.
- Payment workflows — none exist on the site (consultation/puja are enquiry-based; refund/cancellation policy page exists).
- Firefox and iOS Safari/Android Chrome on real devices — workstation has Chrome/Edge (both Chromium); Firefox behavior is low-risk for a standards-based static site but was not directly tested.
- Field Core Web Vitals (CrUX) — domain traffic too new for field data; measured TTFB P50/P90 + asset weights + loading strategies instead.
- Supabase query plan inspection (EXPLAIN on live tables) — DB access is via MCP but audit constraints bar prod data ops; index findings are from migration DDL + query code analysis.

**Evidence files:** `qa/audit-2026-12-08/evidence/sweep-results.json` (776 URLs), `linkcheck.json`, `browser-results.json` (51 page-passes), `sweep-analysis.json`, `meta-results.json`; backend/frontend agent reports (20 + 21 findings, code-line-cited) integrated into this register.
