# Research consolidation — SEO for vyotish.com (2026-12-15)

Five parallel research reports (01–05) de-duplicated into one checklist. Each item is
labelled **[G]** Google-confirmed, **[C]** consensus across authoritative sources, **[S]**
speculative / vendor claim. "Vyotish" column: ✅ already done · 🔧 fixed in this overhaul ·
👤 owner decision needed · ➖ decided not to do (reason given).

Full detail and sources: [01](01-technical-seo.md) · [02](02-on-page-content-seo.md) ·
[03](03-off-page-link-building.md) · [04](04-schema-local-ai-search.md) ·
[05](05-analytics-performance-cwv.md) · code facts: [inventory](frontend-code-inventory.md).
Measured site state: [BASELINE.md](../../../qa/seo-2026-12-15/BASELINE.md).

## A. What changed recently that matters here

| Change | Implication for Vyotish |
|---|---|
| Aug 2026 spam update targeted scaled content, thin affiliates, doorway and programmatic pages [G] | 330 city pages + 46 calculators + 156 pair pages must each carry real value, not word-swapped templates |
| FAQ rich results retired 7 May 2026 [G] | FAQPage markup stays as a comprehension aid; no SERP benefit expected |
| Google: llms.txt not needed for Search (15 Jun 2026) [G] | Do not build one |
| Google AI-optimisation guide (15 May 2026): no "AEO/GEO" tricks, AI features use core ranking [G] | Same work as normal SEO; skip GEO vendor products |
| Search Console generative-AI reports + AI Mode in totals (2025–2026) [G] | Worth setting up GSC for — currently unverified |
| Cloudflare: managed robots.txt / "block AI bots" default for new domains (Jul 2025) [G] | Must be checked once in the dashboard; blocking is a business decision |
| Core Web Vitals unchanged (LCP 2.5 s / INP 200 ms / CLS 0.1, p75, mobile-first) [G] | Field data needed — site has no GSC access yet |
| Lighthouse 13 in PageSpeed Insights (Oct 2025) [G] | Lab numbers only; never the score of record |
| Sitemap: only `lastmod` is used, and only when consistently accurate [G] | Stamp only pages whose content really changed |
| Titles: Google rewrites "micro-boilerplate", half-empty or obsolete titles [G] | Fix mid-word truncation and short titles |

## B. Consolidated checklist

### 1. Technical SEO (from 01, 05)
1. All content in the initial HTML (prerendered) — never behind hydration or islands. [G] ✅ zero islands; two on-demand routes are edge-cached.
2. XML sitemap: canonical URLs only, accurate `lastmod`, no `priority`/`changefreq`. [G] 🔧 lastmod on daily-changing pages; drop `/coming-soon/`.
3. hreflang: reciprocal, includes self, `en`/`hi`/`x-default`, never auto-redirect by language. [G] ✅ reciprocal on 388 pairs · 🔧 self-reference on un-twinned indexable pages.
4. Self-canonical on every indexable page; no canonical on `noindex` pages pointing elsewhere. [G] ✅
5. Redirects: 1:1 server-side, no chains, real 404/410. [G] ✅ · 🔧 remove the bare→slashed hop from every internal link.
6. `robots.txt` per RFC 9309; use `noindex` (not robots-block) to de-index; deliberate AI-crawler policy. [G] 🔧 explicit allow · 👤 dashboard AI-bot setting.
7. Crawlable `<a href>` links to every page ("flat architecture"); weak internal linking → "Discovered – currently not indexed". [G] 🔧 hubs + HTML sitemap.
8. Status codes: real 404 for unknown URLs; no soft 404s. [G] ✅
9. HTTPS + HSTS. [G] ✅ (`includeSubDomains` 👤 — needs to know no subdomain serves plain HTTP).
10. IndexNow: Bing/Yandex only, never Google. [G] 👤 (Bing Webmaster account).
11. Keep query strings out of canonical URLs. [C] ✅

### 2. On-page and content (from 02)
12. Unique, user-first value on every programmatic page; no doorway variants ("calculator in {city}"). [G] 🔧 explainers on thin templates · ➖ no new city/variant pages.
13. E-E-A-T: honest authorship, no fabricated names, credentials or reviews. [G] 🔧 remove the unsupported "verified" claim · 👤 real author profiles.
14. Titles: unique, self-sufficient, front-loaded, brand at the end. [G] 🔧
15. Meta descriptions: page-specific, built from page data, 120–160 characters. [G] 🔧
16. Language decided by visible content — Hindi pages need Devanagari titles and copy. [G] 👤 AUD-001 (Hindi DB content; separate editorial review) · 🔧 AUD-002 (6 pages).
17. Internal links: descriptive anchors, hub-and-spoke clusters, contextual links between related pages. [G] 🔧
18. Snippet/AI-overview passages: short answers under question-style subheads, visible in HTML; tabs and collapsed sections do not get "read more" deep links. [G] 🔧 (explainers) · rule for all new lists.
19. Freshness: "last updated" only when content changed; date pages regenerate atomically. [G] ✅ cron · 🔧 `dateModified`/`lastmod` only where true.
20. Image alt text meaningful. [G] ✅ mostly · ➖ grid cards use `alt=""` with adjacent titles (decorative duplicate).
21. Core Web Vitals are a tie-breaker — fix cheap wins, do not chase scores. [G] 🔧 caching headers · 👤 field data.

### 3. Structured data (from 04)
22. Organization on the home page with `name`, `url`, `logo`, `sameAs`, contact point, referenced by `@id` everywhere. [G] 🔧 (logo, contact point, `@id` refs) · 👤 `sameAs`.
23. Article: `author`, `datePublished`, `dateModified`, image ≥ 1200 px wide, `BreadcrumbList`. [G] 🔧
24. `ProfilePage` with `mainEntity` for directory profiles. [G] ✅ · 🔧 `@id`.
25. Services: `Service` + `Offer` (`priceCurrency: INR`), never `Event`; never self-serving reviews or `aggregateRating`. [G] 🔧 `offers`.
26. Markup must match visible content, in initial HTML, most-specific type, entities linked by `@id`. [G] 🔧
27. Validate with Rich Results Test / schema.org validator. [G] 🔧 dist gate.
28. FAQPage, HowTo, SearchAction: no SERP value any more. [G] ✅ FAQPage kept on home only; no HowTo/SearchAction.

### 4. Local, off-page, AI search (from 03, 04)
29. No Google Business Profile for an online-only business (suspension risk); in-person astrologers may qualify individually. [G] 👤
30. NAP consistent wherever the business is listed; cite only editorially reviewed directories. [C] 👤
31. Linkable assets: original data and free tools attract links; digital PR via journalist-request platforms (Qwotted, Source of Sources, Featured). [C] 👤 (runbook)
32. Entity signals: Wikidata item with EN + HI labels, consistent branding. [C] 👤
33. Links are de-emphasised but not irrelevant; steady relevant growth, no bought/sitewide links; `rel="sponsored"`/`ugc` where applicable. [G/C] ✅ no paid links · 👤
34. AI search: decide the crawler policy intentionally; Google-Extended does not control AI Overviews; llms.txt unnecessary. [G] 👤

### 5. Analytics, performance, CWV (from 05)
35. Measure field p75 per URL group, mobile-first — needs GSC/CrUX or RUM. [G] 👤 GSC · ✅ Cloudflare Web Analytics (cookieless RUM) on every page.
36. LCP: `fetchpriority="high"` on the hero, never lazy; reserve space with width/height. [G] ✅
37. INP: few long tasks; Turnstile only on form pages. [G] ✅ surgical loader
38. CLS: explicit image dimensions, metric-compatible font fallbacks, `font-display: swap`. [G] ✅ self-hosted subsets (S12/S20 done)
39. Cache headers: `immutable` only for hashed assets; no Cache Rules on Pages HTML. [C] 🔧 non-hashed fonts/scripts
40. Consent: cookieless analytics as baseline, GA4 behind explicit consent (DPDP). [C] ✅
41. Monitoring: GSC as source of truth, per-release regression checks, uptime. [G/C] 🔧 repeatable dist gate + live sweep · 👤 GSC.

## C. Myths to avoid (do not implement)
llms.txt · FAQ schema for SERP real estate · HowTo / SearchAction · `priority`/`changefreq` ·
`rel=prev/next` · Person authors invented for bylines · `aggregateRating` on own pages ·
`Event` markup for online pujas · blocking all AI crawlers · auto-redirect by language ·
submitting to "1000 directories" · GEO/AEO vendor packages · HSTS preload without a subdomain audit.

## D. Priority for this site (what actually moves the needle)

1. **Share previews and icons** (743 pages share as bare links; WhatsApp is the main channel) — S36.
2. **Internal linking** — 78 EN pair pages and 7 blog posts have no inbound content link; every link takes a 301 hop — S33, S39.
3. **Titles/descriptions** — mid-word cuts, name-only descriptions, English meta on Hindi pages — S35.
4. **Index control** — coming-soon/gemstones indexable, noindex categories linked sitewide — S34.
5. **Structured data** — entity wiring, offers, breadcrumbs on 330 pages — S37.
6. **Sitemap/feeds** — honest `lastmod`, alternates, Hindi RSS — S38.
7. **Thin templates** — calculators 108–207 words, city pages 63–77 — S40.
8. **Measurement** — GSC/Bing verification is the single highest-value owner action (nothing can be measured without it) — S42.

## E. Open questions (owner)
- Real author identities and whether named astrologer profiles are sample data (launch-blocker #4).
- Brand social profiles for `sameAs`.
- Cloudflare AI-bot blocking policy.
- HSTS `includeSubDomains` (any subdomain on plain HTTP?).
- Public contact address (gmail vs admin@vyotish.com) and a contact form (AUD-023).
