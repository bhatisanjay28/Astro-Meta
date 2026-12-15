# Research 01 — Technical SEO (crawling, indexing, sitemaps, hreflang, redirects, robots)

Research agent report, captured 2026-12-15. Labels: [Google-confirmed] / [consensus] / [speculative].

## 1. What changed recently (last 12–18 months)

- **Mar 7, 2025** — Google launched a "Robots Refresher" blog series (Splitt/Mueller) restating robots.txt fundamentals, explicitly citing RFC 9309, and stressing robots.txt controls crawling, not indexing.
- **2025** — Google restructured Search Central crawling docs under `developers.google.com/crawling/docs/` and republished a dedicated **faceted navigation crawling guide**; Google's 2025 crawling report says **~75% of crawl issues come from faceted navigation and action parameters**, and that crawl budget only becomes a real concern around ~1M URLs.
- **2025** — Google's crawler docs added a forward-looking commitment: Google "intends to support the shared machine-readable training preference signal" (the IETF aipref work) via a `__usage_ai-training` robots.txt token in **early 2027**.
- **May 2025** — Bing announced IndexNow now powers faster, more more reliable updates for **Shopping and Ads**. Google's stance is unchanged: it does not support IndexNow (tested in 2021, never adopted).
- **Jul–Aug 2025** — Cloudflare shipped AI Crawl Control / Content Signals proposals (`noai`, `noimageai` meta values, content-signal policies); Paul Calvano (Aug 2025) measured AI-bot rules in ~21% of the top-1,000 sites' robots.txt.
- **Dec 2025** — The Register reported **13.26% of AI-bot requests ignored robots.txt** in Q2 2025 (vs 3.3% in Q4 2024), pushing publishers to enforce blocks at server/CDN level.
- **Nov 2025** — John Mueller (LinkedIn) reiterated crawling-control fundamentals: prefer `noindex` meta over robots.txt blocking for keeping pages out of search.
- **Still current** — Googlebot evergreen Chromium rendering (2019), HTTP/2 crawling over HTTPS (HTTP/1.1 default, no HTTP/3), `lastmod`-only sitemap tag usage with "consistently verifiable accuracy" (2023, restated in current docs), hreflang three-method support with reciprocal-tag requirement (no hreflang policy changes found in 2025–2026).

## 2. Best-practice checklist

1. **Ship prerendered/server-rendered HTML for all content** — Google renders JS but queues rendering; content must appear in the rendered HTML to be indexed. Keep content in static/Astro-rendered HTML; verify with URL Inspection "View crawled page." [Google-confirmed]
2. **XML sitemap with accurate `lastmod`, split into a sitemap index at scale** — Google ignores `priority`/`changefreq` and uses `lastmod` only if "consistently and verifiably" accurate; 50k URLs / 50 MB per file; only canonical URLs; a hint, not a guarantee. Lastmod must reflect real content changes, not build time. [Google-confirmed]
3. **Reciprocal hreflang for EN (root) ↔ HI (/hi/)** — tags are ignored unless pages point to each other; include the page itself; use `en`/`hi` ISO 639-1 codes; `x-default` optional. Never auto-rewrite by `Accept-Language`/geo. Google does **not** use hreflang or `lang` to detect language. [Google-confirmed]
4. **Canonical discipline on templated pages** — self-canonical on every indexable page; never let JS change a canonical; canonicals only between true duplicates. [Google-confirmed]
5. **Redirect hygiene for vyotish.co.in → vyotish.com** — server-side 301/308 mapped 1:1, keep ≥1 year, chains ≤3, Change of Address tool for verified old-domain variants; mass-redirecting to the homepage creates soft 404s. [Google-confirmed]
6. **Robots.txt per RFC 9309 with a deliberate AI-crawler policy** — GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended, meta-externalagent, CCBot each have separate tokens; `Google-Extended` is a control token (crawling happens with Googlebot UA). Blocking GPTBot/ClaudeBot affects training; blocking OAI-SearchBot/PerplexityBot affects AI-search visibility — different decisions. robots.txt is voluntary and 13%+ of AI bots ignore it, so serious exclusions belong at Cloudflare level. Keep one robots.txt with identical rules for both locales. [Google-confirmed]
7. **Flat architecture and crawlable `<a href>` links for programmatic scale** — Google only discovers `<a>` with `href`; crawled-but-not-indexed templated pages usually mean thin value or weak internal linking. Every horoscope/compatibility page ≤3 clicks from home; interlink sign pairs, related calculators, and the /hi/ twin. [Google-confirmed]
8. **Return real status codes: 404/410 for dead pages, never soft 404s** — use 410 for permanently retired content; `noindex` still costs a fetch, so remove-and-410 beats noindex for dead URLs. On-demand pages must return 404 for missing data, not a rendered 200 "not found" shell. [Google-confirmed]
9. **Pagination: crawlable `<a>` links, self-canonicals, unique titles** — `rel=next/prev` dead since 2019; infinite-scroll content must still expose paginated HTML links. [consensus]
10. **Crawl-budget protection for parameter/facet variants** — block non-indexable filter/sort/parameter combinations in robots.txt or return 404 for empty/invalid combinations. [Google-confirmed]
11. **HTTPS + HSTS, HTTP/2 enabled** — Googlebot crawls HTTP/2 over HTTPS (resource efficiency only, no ranking effect); HTTP/3 is not crawled. [Google-confirmed]
12. **URL parameters and tracking tags** — keep UTM/affiliate params out of canonical URLs and internal links. [consensus]
13. **Monitor via GSC Crawl Stats + Page Indexing + URL Inspection** — "Crawled – currently not indexed" is often normal; "Discovered – currently not indexed" points to crawl capacity/internal linking. Pair with scheduled crawl monitoring. [Google-confirmed]
14. **IndexNow for Bing/Yandex only** — ping updated URLs for fast Bing indexing; zero effect on Google. Useful for daily-horoscope churn. [Google-confirmed stance; Bing-confirmed]

## 3. Stack-specific guidance

- **Astro 5 prerendered pages** are ideal for crawlers. **Server Islands defer rendering** — island content is *not in the initial HTML*; use islands for personalization only, never for SEO content.
- **Astro i18n does not auto-generate hreflang** — build the EN↔HI alternate set in a shared head component. Beware `routing.fallback: "rewrite"` (serving English at a `/hi/` URL creates duplicate/untranslated pages); prefer 301/404 for missing Hindi pages.
- **Cloudflare Pages URL normalization**: Pages redirects `/about/index.html` → `/about/` (`html_handling: auto-trailing-slash`). Cloudflare's Workers static-assets doc says auto-redirects use **307** while Pages is commonly observed as 308 — verify with `curl -I`; temporary status codes keep the bare URL in results.
- **`_redirects` caps at 2,000 static + 100 dynamic rules** — bulk redirects belong in Cloudflare Bulk Redirects or a Worker.
- **Daily rebuild cron**: only updated pages should get fresh `lastmod`/IndexNow pings; stamping all pages daily trains Google to distrust `lastmod`.
- **API-driven content**: build-time fetched content is baked into HTML (good); on-demand pages must return correct status codes and must not gate content behind hydration.
- **Cloudflare Access on admin** — keep admin paths out of sitemaps and disallow in robots.txt; Turnstile must never wrap indexable content.
- **Cloudflare AI Crawl Control** (2025) can enforce per-bot AI policy at the edge — decide whether ChatGPT/Perplexity search visibility is wanted before blanket-blocking.

## 4. Myths, outdated advice, and pitfalls

- "Block it in robots.txt to de-index it" — controls crawling, not indexing. Use `noindex` (fetchable) or 404/410.
- "`rel=next/prev` is required for pagination" — deprecated 2019.
- "308/307 redirects lose ranking" — Google treats 301/308 as permanent and 302/303/307 as temporary.
- "Sitemap guarantees indexing / priority and changefreq help" — no.
- "`noai` / `noaitrain` / llms.txt tell Google what to do" — Google has not committed; likened to the ignored meta-keywords tag.
- "x-default hreflang is mandatory" — optional fallback.
- "100% of pages should be indexed" — the goal is the canonical version of every *important* page.
- "Googlebot can't see JavaScript" — it renders evergreen Chromium after a render-queue delay; JS-injected canonicals/noindex are fragile.
- "HTTP/3 or CDN equals ranking boost" — no direct effect.

## 5. Open questions or conflicting guidance

- Cloudflare trailing-slash redirect status (307 vs 308) — worth a live `curl` audit.
- The `__usage_ai-training` token (early 2027) — syntax not final; no action now.
- Chrome auto language rewrites of URL variants — unverified.
- AI-crawler enforcement gap — 13% ignore robots.txt.
- GSC Crawl Stats coverage — treat deltas as directional.

## 6. Sources

- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget
- https://developers.google.com/search/docs/crawling-indexing/overview/google-crawlers
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/specialty/international/localized-versions
- https://developers.google.com/search/docs/specialty/international/locale-adaptive-pages
- https://developers.google.com/search/docs/crawling-indexing/301-redirects
- https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes
- https://developers.google.com/search/docs/crawling-indexing/robots/intro
- https://developers.google.com/search/blog/2025/03/robotstxt-flexible-way-to-control
- https://developers.google.com/crawling/docs/faceted-navigation
- https://support.google.com/webmasters/answer/9679690 (Crawl Stats)
- https://support.google.com/webmasters/answer/7440203 (Page Indexing)
- https://developers.openai.com/api/docs/bots
- https://developers.cloudflare.com/pages/configuration/redirects/
- https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/
- https://docs.astro.build/en/guides/internationalization/
- https://docs.astro.build/en/guides/server-islands/
- https://blogs.bing.com/webmaster/2025/5/IndexNow-Enables-Faster-and-More-Reliable-Updates-for-Shopping-and-Ads
- https://paulcalvano.com/2025-08-21-ai-bots-and-robots-txt
- https://www.theregister.com/software/2025/12/08/publishers-say-no-to-ai-scrapers-block-bots-at-server-level/2064025
- https://github.com/ai-robots-txt/ai.robots.txt
- https://www.vanessafox.com/complete-reference-blocking-llm-crawlers
