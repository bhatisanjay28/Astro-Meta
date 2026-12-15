# SEO baseline — vyotish.com (read-only crawl, 2026-12-15)

Measured against production before any change. Scripts in this folder: `sweep.mjs`
(crawls every sitemap URL), `probe.mjs` / `probe2.mjs` (targeted GETs), `assets.mjs`,
`analyze.mjs` + `report.mjs` (aggregations). Raw output in `evidence/` (`sweep-results.json`,
`sweep-analysis.json`, `probe.json`, `assets.json`, copy of `sitemap.xml` + `robots.txt`).

Re-run after the overhaul with the same scripts and diff against this file.

## Method

- 777 URLs (whole sitemap + `/hi/` twins), GET only, one desktop user agent, 2026-12-15 00:35–00:52 IST.
- Per page: status, final URL, `<title>`, description, canonical, hreflang, OG/Twitter tags, icon
  links, JSON-LD (parsed), headings, word count, internal/external links, robots meta, response headers.
- Follow-ups in `probe.mjs`: raw meta tags (the sweep regex stops at apostrophes), 18 blog categories,
  third-party scripts, DNS TXT, contact signals, real status codes for error/redirect paths, sitemap `lastmod`.

## What is already right (keep, do not touch)

| Area | Evidence |
|---|---|
| Availability | 777/777 sitemap URLs return 200 with content |
| Canonical | every page self-canonical on `https://vyotish.com/…/`; `www` and `vyotish.co.in` 301 to apex; bare paths 301 to trailing slash |
| Errors | unknown URL → real 404 page; `/admin/` → 302 to Cloudflare Access |
| Language | `<html lang>` correct on EN and `/hi/` pages; one `<h1>` and one `<main>` everywhere |
| hreflang | 776 pages emit en + hi + x-default, all reciprocal, 0 mismatches (388 twinned pages × 2) |
| JSON-LD syntax | 0 parse errors on 776 pages |
| Analytics | Cloudflare Web Analytics beacon present on every template, including the on-demand home page |
| Turnstile | loads only on pages that render a widget (self-hosted lazy loader) |
| Blog media | AVIF/WebP variants, hero `fetchpriority="high"` with width/height |
| Meta descriptions | EN horoscope, panchang and calculator descriptions are unique and well-formed (the sweep's "Today" / "The Moon" values were a regex artefact; see `probe.json → rawMeta`) |
| Security headers | HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` on every page |

## Gaps found (what the overhaul fixes)

### Search presentation
- **Titles cut mid-word** by the 60-grapheme cap in `search-metadata.ts` (`shorten()`), e.g.
  `Kundli Matchi… | Vyotish`, `Aries & Taurus Compatibility — Sun Sign Match…`, `Doshas in the Chart — Mangal, Sade Sati, Kaal Sarp and…` (brand suffix lost).
- **Short titles** (AUD-025): `About Vyotish` (13), `Contact Vyotish` (21), also privacy, terms, refund, panchang hub, gemstones.
- **Pooja descriptions are the category name only**: "Vastu & Home", "Graha Shanti", "Shiva Aradhana" (EN + HI).
- **6 Hindi pages with English meta** (AUD-002): 3 `/hi/consultations/*`, 3 `/hi/poojan/*` — DB `description_hi` / `about_hi` empty, falls back to EN.
- `/calculators/sade-sati/` description ends mid-word: "…computed live by the…".

### Index control
- `/coming-soon/` is indexable, in the sitemap, chrome-less, has no h2, and carries no hreflang (AUD-009).
- `/gemstones/` (`Coming soon..!`, 41–46 words) is indexable and in the sitemap, EN + HI.
- All 18 blog category pages are `noindex, follow` (no category has ≥ 3 published posts, `MIN_INDEXED_POSTS`), yet the mega menu links two of them from all 776 chrome pages.
- Tag archives are `noindex` and linked from 2 articles.

### Internal linking
- **Every header, mega menu, drawer and footer link is bare** (`/consultations`, `/horoscope/aries/daily`) and 301s to the slashed URL: ~40 wasted hops per page × 776 pages.
- **EN compatibility pair pages (78) have 0 inbound content links** — only their `/hi/` twin points at them; the EN hub does not list pairs. Median inbound = 1.
- **Blog posts beyond the first 10 have no crawlable link** from the blog hub (client-side "load more"): 7 of 17 EN posts are reachable only via sitemap/twin.
- Thin inbound: 160 panchang city pages = 2 (hub + twin); 6 learn articles = 2; 3 astrologer profiles = 2; 60 horoscope period pages = 18.
- No HTML sitemap page. `/coming-soon/` has 0 internal links.

### Open Graph / Twitter / icons (AUD-007)
- `og:image` on 34 blog pages only; **743 pages (incl. home, EN + HI) share as a bare link** — no WhatsApp/Facebook/Telegram preview card.
- No `og:image:width|height|alt|type`, no `twitter:image`, no `og:locale`; `twitter:card` is `summary` on 743 pages.
- Only `/favicon.svg` (placeholder, P2). `/favicon.ico`, `/apple-touch-icon.png`, `/manifest.json`, `/og-image.png` → 404.

### Structured data
- Organization (home only): no `logo`, no `alternateName`, no `contactPoint`, no `sameAs`. WebSite: no `inLanguage`.
- Article × 48: no `@id`; `publisher` is an inline Organization, not a reference to `#organization`; author names inconsistent ("Team Vyotish" 30, "Vyotish" 14, "Sanjay" 2, "Sagar Waters" 2); 14 learn articles have no `image`.
- Service × 6 (pooja): no `offers` although `price_inr` exists. ProfilePage × 6: no `@id`.
- **330 panchang city pages emit only the default `WebPage`** — no BreadcrumbList (residual of AUD-008).
- Default WebPage × 714: no `@id`, no `dateModified`.
- FAQPage on home only (fine; Google retired FAQ rich results on 7 May 2026).

### Sitemap / robots / feeds
- `lastmod` on 48 URLs only (learn + blog), raw format `2026-12-02T15:10:59.619422+00:00`; daily-rebuilt horoscope and panchang pages have none; includes `/coming-soon/`; untwinned entries carry no alternates.
- `robots.txt` (4 lines): no AI-crawler directives; `/llms.txt`, `/humans.txt` 404 (llms.txt is not needed for Google).
- RSS `/blog/rss.xml`: EN only, item links without trailing slash (301), no `atom:link rel="self"`, `<language>en-in</language>`; no Hindi feed.

### Content depth (words in `<main>`)
- panchang city 63–77 (330 pages) · calculators 108–207 (46) · muhurat hub 105–106 · horoscope hub 119 · astrology hub 123–127 · gemstones 41–46 · consultations 187–208 · pooja 172–200 · matching 180–206.
- Good: horoscope periods 801–2 398, legal pages 777–1 693, blog articles ~925 median, compatibility 639–841.
- Hindi pages with < 0.80 Devanagari ratio: 11 (`/hi/` 0.537, `/hi/panchang/` 0.588, calculators/consultations/poojan hubs and 6 profiles) — AUD-001, untranslated DB content; in flight in the separate Hindi editorial review (owner-gated).

### Trust
- Mega menu: "Verified Jyotish scholars" / "प्रमाणित ज्योतिष विद्वान" — no verification process exists (AUD-024).
- Compatibility blurb says "All 144 sun-sign pairings"; 78 canonical pages exist (same-sign + unordered pairs).
- No visible email/phone/WhatsApp in text (email behind Cloudflare address protection; `/contact/` is a `mailto:` only, AUD-023).

### Off-page / verification
- DNS TXT: only the Lark record — **no Google Search Console or Bing verification record**.
- No brand social profiles linked (the 34 `twitter.com`/`t.me`/`facebook.com` hrefs are share intents).
- Online-only service → not eligible for a Google Business Profile.

### Performance (single-run lab, indicative only)
- HTML cache: 631 pages `s-maxage=300, swr=86400` (CDN HIT); 146 on-demand pages `s-maxage=60, swr=120`.
- TTFB p50 333 ms / p90 586 ms; home HTML 223 KB; largest pages home, `/matching/`, `/panchang/`.
- Non-hashed scripts (`/turnstile.js`, bundled site scripts) inherit `max-age=0`; HSTS lacks `includeSubDomains`.
- No field data: no GSC/CrUX access (owner accounts) → Core Web Vitals are unmeasured in production.

## Corrections after the BMAD review (2026-12-15)
Measured live with `curl -sI` while the stories were reviewed. The line above about fonts was
wrong; the sweep's own numbers are otherwise unchanged.

- **Fonts are cached one year.** `/fonts/*` returns `public, max-age=31536000, immutable` (the
  generated `_headers`, not a default). No change needed.
- **`/turnstile.js` and `/favicon.svg`** return the Pages default
  `public, max-age=14400, must-revalidate` — not `max-age=0`. The HTML routes are the ones on
  `max-age=0` with an `s-maxage`.
- **Pair pages without an inbound content link: 66, not 78.** The compatibility hub already links
  the 12 same-sign pages; the 66 cross-sign pages are unlinked.
- **Sweep artefact, restated:** the meta `content` regex stops at a typographic apostrophe, so a
  few descriptions look truncated ("Today", "Reality"). Those descriptions are complete on the
  live pages.
- **Home page `s-maxage`:** the home page is worker-rendered and returns `s-maxage=60, swr=120`;
  the 631 prerendered pages return `s-maxage=300, swr=86400`.

## Not measured here
Core Web Vitals field data, crawl stats, indexed-page counts, query rankings — all need Search Console (owner-gated, see the SEO runbook).
