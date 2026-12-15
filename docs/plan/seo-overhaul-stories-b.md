# SEO Overhaul — Stories S38–S42 (BMAD)

Part of [Epic 15 — SEO Overhaul](seo-overhaul.md). Baseline: [BASELINE.md](../../qa/seo-2026-12-15/BASELINE.md).
All paths are relative to `frontend/` unless they start with `qa/` or `docs/`.

## S38 — Sitemap `lastmod` and feeds (P1 · M)

### Description
The XML sitemap stamps `lastmod` on 48 URLs in raw database format and nothing on the 100+
pages that really change every day. The RSS feed exists in English only, links unslashed URLs
and has no self link.

### Acceptance criteria
1. `lastmod` appears **only** on pages whose content changes, in W3C date form (`YYYY-MM-DD`):
   home and panchang hub/city pages (EN + HI) = build date; horoscope period pages = the date
   their content is keyed to (daily = build date, weekly = that Monday, monthly = the 1st,
   yearly = 1 January); learn articles = content `updated_at`; blog articles = `publish_at`
   (listing rows carry no `updated_at`; no backend change).
   The horoscope hub and muhurat hub (they render today's data) = build date.
2. Static pages, calculators, pair pages, profiles and pujas carry no `lastmod` — their output
   does not change with the date.
3. `/coming-soon/` and gemstones are absent (S34); every twinned entry keeps its alternates.
4. `/blog/rss.xml` and `/hi/blog/rss.xml` both serve: absolute item links with a trailing slash,
   `<atom:link rel="self">`, `<language>` (`en-in` / `hi-in`), `<lastBuildDate>`; both parse as XML.
5. Every page's `<head>` links the feed of its own language with a localized title; the footer
   shows an RSS link per language.
6. A reader that followed yesterday's feed sees today's items after the daily rebuild. The
   rebuild mechanism is the backend horoscope cron → Pages deploy hook (set up 2026-11-24, lives
   in the Worker, not in this repo), so this is verified live the day after deploy — not locally.

### Technical notes
- `src/pages/sitemap.xml.ts:74-250` — one `lastmodFor(kind, dateKey)` helper; horoscope period
  keys follow the backend rule (`backend/src/horoscope/ist.ts:57` `periodDateKey`).
- `src/pages/blog/rss.xml.ts` → builder in `src/lib/rss.ts`; new endpoint
  `src/pages/hi/blog/rss.xml.ts`. `src/layouts/Base.astro:142` (autodiscovery),
  `src/lib/i18n/chrome.ts` (footer link), `src/components/Footer.astro`.
- Feed file hrefs must pass the file-path guard from S33 unchanged.

### Guidance
No browser-facing change besides a footer link (`html` guide).

### Dependencies · deploy
After S34 (sitemap entries) and S33 (href helper).

## S39 — Internal linking depth and HTML sitemap (P1 · L)

### Description
66 cross-sign compatibility pair pages (the 12 same-sign pairs are already linked from the hub)
and 7 blog posts have no inbound content link — only their own Hindi twin points at them. City
pages, learn articles and profiles are one link deep. There is no HTML sitemap.

### Acceptance criteria
1. Blog hubs (EN + HI) list **every** published post as a visible `<a href>` in the initial HTML
   — not inside `<details>`, not `hidden`, not behind the load-more button.
2. Compatibility hubs (EN + HI) link all 78 pair pages with descriptive anchors
   ("Aries and Taurus compatibility").
3. Each pair page links the other pairings of both of its signs and the hub.
4. `/sitemap/` and `/hi/sitemap/` exist, are indexable, are in the XML sitemap, link every
   XML-sitemap URL of their language, and are linked from the footer of every page.
5. Sweep after deploy: every XML-sitemap URL has at least one inbound link from an indexable
   content page (hub, article or related-links block) other than its own twin and other than
   `/sitemap/` / `/hi/sitemap/`. Templates that stay at "hub + twin only" (learn articles,
   profiles, city pages) are accepted as such and listed in `AFTER.md`.
6. No `content-visibility` on the new lists; tab order follows reading order.

### Technical notes
- `src/pages/blog/index.astro` + HI twin (`PAGE_SIZE 10` + client load-more stays for the grid;
  the new list is separate). `src/pages/compatibility/index.astro` + HI twin (the hub links the
  12 same-sign pairs today while its visible count already says 78).
  `src/pages/compatibility/[sign1]/[sign2].astro:109-113` (`.zc-more`) + HI twin.
- New `src/pages/sitemap.astro`, `src/pages/hi/sitemap.astro` + a dictionary in `src/lib/i18n/`.
  They reuse the hubs' data helpers (cities, tools, periods, pairs, articles, profiles, pujas).
- Footer entry: `src/lib/i18n/chrome.ts`, `src/components/Footer.astro`.
- Guide `defer-rendering-heavy-content` was considered and rejected: `content-visibility: auto`
  needs `contain-intrinsic-size` plus a keyboard-focus check per list; plain rendering is cheap
  enough for a few hundred links.

### Guidance
`search-hidden-content` (keep lists visible), `html` (lists are `<ul>` of links with real hrefs),
`breadcrumbs` n/a.

### Dependencies · deploy
After S33 and S34. The new sitemap page must not list `noindex` URLs.

## S40 — Content depth on thin templates (P2 · L)

### Description
Calculator pages have 108–207 words, panchang city pages 63–77, three hubs about 120. Google's
August 2026 spam update targeted exactly this shape: programmatic pages with no value beyond the
template. The fix is honest explanatory copy, not more pages.

### Acceptance criteria
1. Every calculator page (46) shows an "About this calculator" block — what it computes, the
   inputs it needs, how to read the result, one limitation — ≥ 120 words, visible in HTML,
   in the page language. Question-style subheads (`<h2>`/`<h3>`, e.g. "How is this calculated?")
   are used where natural.
2. Every statement about method, ayanamsha or house system matches the engine source; no
   prediction, promise or health/legal claim.
3. Panchang city pages (EN + HI) show an "About this panchang" block that names the city and
   explains tithi, nakshatra, yoga, karana and the sunrise window (≥ 120 words).
4. Horoscope hub, muhurat hub, astrology hub and calculators hub gain a 120–200 word intro (EN + HI).
5. Hindi copy is a faithful translation of the English, not transliteration; no machine filler.
6. AUD-011: the seven English UI strings on `/hi` pages become Hindi.
7. No new pages are created; word counts are re-measured on the local build.

### Technical notes
- New presentational components under `src/components/seo/` + dictionaries `src/lib/i18n/seo-*.ts`
  keyed by tool id (23 tools × 2 languages).
- Edits: `src/pages/calculators/[tool].astro` + HI twin, `src/pages/panchang/[city].astro` + HI
  twin (shared with S37 — same owner), hub pages.
- Engine facts: read `backend/src/engine` and `docs/plan/calculator-audit-inventory.md`; cite the
  file a fact came from in a code comment. Unverifiable fact → leave it out.
- AUD-011 spots: `src/scripts/site-enhancements.ts:79-82`, `:100-101`; `OfferStrip.astro:18,26`;
  `Header.astro:500`; `consultations/index.astro:58`; `calculators/index.astro:18`;
  `src/components/pages/HomePage.astro:119`; seven `aria-label="Breadcrumb"` navs
  (`blog/ArticlePage.astro:147`, `horoscope/SignPage.astro:113`, `calculators/[tool].astro:467`,
  `blog/tag/[slug].astro:38`, `consultations/[slug].astro:65`, `blog/CategoryPage.astro:82`,
  `poojan/[slug].astro:54`) plus the new panchang one (S37); the newsletter
  `home/NewsletterForm.astro:35` `aria-label="Email address"`.
- AUD-001 (bulk Hindi DB content) is **not** in this story — separate Hindi editorial review.

### Guidance
`html` (headings inside the blocks are `<h2>`/`<h3>` in order), `search-hidden-content` (visible
by default). No browser feature.

### Dependencies · deploy
None. Ships last in the release so word counts are measured with everything else in place.

## S41 — Caching headers (P1 · S)

### Description
`/turnstile.js` is served with Cloudflare Pages' default `max-age=14400, must-revalidate`, and
the new share cards, icons and manifest (S36) would get the same default. Review correction: the
baseline line "fonts served `max-age=0`" was wrong — `/fonts/*` already returns
`public, max-age=31536000, immutable` and keeps that rule.

### Acceptance criteria
1. The generated `_headers` (written by `scripts/finalize-cloudflare-output.ts`) sets:
   `/icons/*`, `/images/og/*`, `favicon.ico`, `favicon.svg`, `apple-touch-icon.png` →
   `public, max-age=604800`; `manifest.webmanifest` and `/turnstile.js` → `public, max-age=86400`.
2. Existing rules are unchanged: fonts stay 1 year `immutable`, `/*` and `/*/` keep their
   `s-maxage`/`swr` values, admin rules untouched. No rule matches an HTML route; no new
   `immutable` on a non-hashed path.
3. Live after deploy: an icon URL returns `max-age=604800`; `/turnstile.js` returns
   `max-age=86400`; the home page still returns `s-maxage=60, swr=120`; a font URL still
   returns the 1-year rule.

### Technical notes
- `scripts/finalize-cloudflare-output.ts:115-121` regenerates `dist/_headers` on every build —
  the only place a cache rule reaches production. `public/_headers` holds just the admin rules
  (stamped by the worker) and is not used for caching.
- A comment explains: rename an asset when its bytes change (names are not hashed).
- HSTS `includeSubDomains` / preload deliberately **not** added (owner-gated: needs a subdomain list).

### Guidance
`performance` guide (caching static assets); no markup change.

### Dependencies · deploy
After S36 (paths exist).

## S42 — SEO gate, runbook, owner register (P1 · M)

### Description
Nothing checks the built output for SEO regressions, and every measurement channel (Search
Console, Bing, CWV field data) needs an account the owner holds.

### Acceptance criteria
1. `bun run check:seo` scans every `dist/**/index.html` (worker-rendered routes — home,
   horoscope, panchang/place — are not in `dist/`; the live sweep covers them) and fails
   (non-zero) on: a page without exactly one
   `<title>`, description and canonical; a duplicate title, a title under 25 characters, a title
   that does not end with the brand (`Vyotish` / `व्योतिष`) or contains an ellipsis; a
   description outside 70–160 characters (under 120 is a warning, not a failure); an indexable
   page without `og:image` + `twitter:image` + `og:locale`, the four icon links (ICO, SVG,
   apple-touch-icon, manifest) or a self-referencing hreflang; a bare internal href; a JSON-LD
   parse error; a `noindex` URL inside the XML sitemap; a missing footer `/sitemap/` link;
   unparseable RSS. It prints a count per check.
2. The release build passes with 0 findings.
3. `docs/seo-runbook.md` exists and covers every row of the Epic's owner-gated table — Search
   Console Domain property (DNS TXT) including its generative-AI controls, Bing Webmaster +
   IndexNow, `sameAs` / Wikidata / bylines, the Cloudflare AI-bot toggle, HSTS
   `includeSubDomains` / preload, Google Business Profile (not eligible), link earning and
   directories, contact form / public email (AUD-023), Hindi DB content (AUD-001 and the
   AUD-002 root cause), Lighthouse on production (launch-blocker #10), Google Preferred Sources —
   plus KPIs and a monthly checklist that includes a Rich Results Test on the home page, one
   blog post, one pooja, one profile and one city page after each release.
4. `docs/plan/launch-blockers.md` gains the owner-gated SEO rows.
5. Live after deploy: the sweep is re-run and `qa/seo-2026-12-15/AFTER.md` diffs it against BASELINE.

### Technical notes
- New `scripts/check-seo-dist.ts` (parsing adapted from `qa/seo-2026-12-15/sweep.mjs`) and
  `package.json` script `check:seo`. It is **not** wired into `build` — a gate bug must never
  block a deploy; the pre-push checklist calls it.
- Dist is produced by `bun run build` + `bun scripts/finalize-cloudflare-output.ts`; run the gate
  on `dist/` after that.

### Guidance
`performance` (measuring, not guessing). No browser-facing change.

### Dependencies · deploy
Last. Its gate is the release evidence for S33–S41.

---

## Change notes — implementation (2026-12-15)

- **S38 — RSS:** item URLs are XML-escaped, an unparsable publish date omits `<pubDate>` instead of
  printing "Invalid Date", and the sitemap URL helper escapes `<` as well as `&`.
- **S39 — gemstones returns to both sitemaps** when `GEMSTONES_SITE_URL` is set (the page stops being
  `noindex` then, so leaving it out would hide an indexable page).
- **S40 — calculator meta descriptions:** 13 English and 4 Hindi descriptions were rewritten so that
  every calculator description is 70–160 graphemes in both languages and ends on a word. The Hindi
  calculator breadcrumb label, the calculators hub's language-aware featured blocks and the horoscope
  hub's unslashed sign links were fixed in the same pass. The muhurat event dropdown needs no change:
  its Hindi dictionary already covers all ten events.
- **S42 — the gate also** checks that `sitemap.xml` is well-formed XML, that the HTML sitemap pages
  link no `noindex` URL, and that every page emits `max-image-preview:large`.
