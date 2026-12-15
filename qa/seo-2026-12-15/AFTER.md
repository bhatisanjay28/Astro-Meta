# AFTER — production measurement after Epic 15 (2026-12-15)

Baseline: [BASELINE.md](BASELINE.md) (same morning, before the release).
Release: frontend `dff733c` (93 files, stories S33–S42) + follow-up `42c8002` (worker-rendered
links, Hindi home description); Cloudflare Pages production deployments `0e3db195` and `740bd975`,
both successful on vyotish.com. One database change: `content_blocks` `legal.privacy` (en) title.
Backend untouched.

How measured: `sweep.mjs` over the live `sitemap.xml` (776 URLs, GET only) →
`evidence/sweep-after.json`; `after-probe.mjs` for the worker-rendered routes, cache headers,
robots, feeds and index control; `after-report.mjs` for the table below (titles and descriptions
counted in graphemes, numeric entities decoded). Evidence: `evidence/sweep-after.json`,
`evidence/sitemap-after.xml`, `evidence/inbound-links.json`.

## Result

| Metric (all sitemap URLs) | Before | After |
|---|---|---|
| URLs returning 200 | 777 | 776 (3 `noindex` pages and gemstones left the sitemap; 2 HTML sitemaps joined) |
| Final URL equals the requested URL | 777 | 776 |
| Titles with an ellipsis | 192 | **0** |
| Titles under 25 graphemes | 22 | **0** |
| Titles not ending with the brand | 6 | 2 (home EN + HI — brand-first by design) |
| Descriptions outside 70–160 graphemes | 266 | **0** |
| Canonical not self-referencing | 0 | 0 |
| Pages with `og:image` / `twitter:image` / `og:locale` | 34 / 0 / 0 | **776 / 776 / 776** |
| Pages with a reciprocal en/hi hreflang pair | 776 | 776 |
| Bare internal links (total) | 57,573 | 12 (see residual) |
| Pages with any bare internal link | 777 | 12 |
| Pages with a BreadcrumbList | 408 | 740 |
| Article nodes without an `@id` | 48 | **0** |
| JSON-LD parse errors | 0 | 0 |
| Sitemap URLs with no inbound content link (own twin and `/sitemap/` excluded) | 66 pair pages + 7 posts | **0** |

Word counts of `<main>` (min–max): calculators EN 108–203 → **278–417**, HI 112–207 → **265–421**;
panchang city pages EN 63–66 → **311–323**, HI 74–77 → **340–352**; horoscope hub 119 → **248**;
muhurat hub 106 → **230** (astrology hub 253, calculators hub 467 EN / 307 HI on the local build).

Targeted probe on production (`after-probe.mjs`, 74 checks): home EN + HI (brand share card,
`og:image` 1200×630 with alt and type, `twitter:card=summary_large_image`, `og:locale` +
alternate, four icon links, manifest, `max-image-preview:large`, self hreflang, footer sitemap and
feed links, Organization with `@id`/logo/`contactPoint`/`alternateName`, WebSite with
`inLanguage` + publisher reference, no "verified scholars" or lab-certified wording, home cache
`s-maxage=60`), horoscope period pages EN + HI, cache headers (`/icons/*`, `/images/og/*`,
`favicon.ico`, `favicon.svg`, `apple-touch-icon.png` → `max-age=604800`; manifest and
`/turnstile.js` → `max-age=86400`; font → `immutable`), manifest JSON, `noindex, follow` with no
JSON-LD on `/coming-soon/`, `/gemstones/`, `/hi/gemstones/`, robots.txt (14 AI-crawler groups,
`/admin` disallowed, sitemap), both RSS feeds (self link, language, last build date, absolute
slashed item links), sitemap (776 URLs, no `noindex` URL, W3C `lastmod`), both HTML sitemaps.
**74 passed, 0 failed.**

Browser suites against production with the new code: bilingual site, booking modal, zodiac
compatibility, panchang city, muhurat — all pass; mega menu and newsletter guard pass on the local
build. Horoscope: structure 72/72 and lucky card pass; its axe step is blocked by the site's CSP
(pre-existing — the same injection fails on any build).

Local gates before each push: `bun run lint` (0 errors), `bun run check` (0 errors), `bun test
scripts` (66 tests), `bun run build`, `bun scripts/check-links.ts --build` (776 URLs),
`bun run check:seo` (0 failures, 685 pages), `qa/dist-sweep.mjs`.

## Residual and accepted

- **12 "bare" links, all `/cdn-cgi/l/email-protection/`:** injected by Cloudflare's email
  obfuscation on the six pages that show an e-mail address. Not site markup; it disappears only if
  that feature is switched off in the Cloudflare dashboard.
- **Home titles start with the brand** ("Vyotish — Authentic Vedic Astrology, Panchang & Kundli",
  EN and HI) instead of ending with it. Left as the owner wrote it.
- **Templates at "hub + twin only" (story S39 AC5):** learn articles (6 URLs), astrologer profiles
  (6) and panchang city pages (314) each have exactly one distinct inbound content page — their
  hub. Every sitemap URL has at least one inbound link besides its twin and the HTML sitemaps.
- **dist-sweep: 36 `[Supabase]` findings** (was 26): the public storage host appears in blog image
  URLs. The ten new ones are `twitter:image` and JSON-LD `image` on the five posts whose hero is
  at least 1200 px wide and is therefore used as the share image. Same class as the accepted ones.
- **Gemstones header tab** still links a `noindex` page — a product placeholder the owner chose
  to show (story S33 change notes).
- **Database content** (Hindi blog and learn copy, sample astrologer and pooja rows) is owned by
  the separate Hindi editorial review; pages fall back to templates until then.
- **Suites with stale expectations, failing identically on the old code:** `e2e-blog-redesign`
  (percent-encoded category hreflang) and `e2e-learn-s27` (expects highlight-only placeholders
  that have bodies since 2026-12-02). The API-driven suites (s13/s14 calculators,
  home-panchang) cannot run from a local origin — the production API allows vyotish.com only.
- **RSS `enclosure length="0"`:** image byte size is unknown at build time; readers tolerate it.
- **Owner-gated:** everything in [seo-runbook.md §2](../../docs/seo-runbook.md) — Search Console,
  Bing/IndexNow, `sameAs`/Wikidata, Cloudflare AI-bot toggle, HSTS preload, link earning, contact
  mailbox, Hindi database content, Lighthouse on production.

## Not verifiable on the day

- S38 AC6 — "yesterday's feed shows today's items": depends on the nightly backend cron → Pages
  rebuild; check both feeds the next morning.
- Search-engine effect (indexing, impressions, Core Web Vitals field data): needs the owner's
  Search Console property (runbook row 1).
