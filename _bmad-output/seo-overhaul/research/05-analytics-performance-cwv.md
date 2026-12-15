# Research 05 — Analytics, Performance, and Core Web Vitals

Research agent report, captured 2026-12-15. Labels: [Google-confirmed] / [consensus] / [speculative] / [unverified].

## 1. What changed recently (last 12–18 months)

- **Baseline (stable since 2024, unchanged through 2026):** CWV = LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1, assessed at the 75th percentile of page loads, segmented by mobile and desktop; INP formally replaced FID in March 2024. [Google-confirmed]
- **Feb 2025:** CrUX API added LCP image subparts (TTFB / load delay / load duration / element render delay), LCP resource types, and RTT tri-bins; the ECT dimension was retired from BigQuery. [Google-confirmed]
- **Mar–Aug 2025:** CrUX release notes record bfcache-driven improvements, DevTools gaining CrUX field data, an Android data-quality fix, and INP regressions investigated in May 2026 and Aug 2026. [Google-confirmed]
- **Sep–Nov 2025:** CrUX Dashboard (Looker Studio connector) deprecated; CrUX Vis is the replacement. [Google-confirmed]
- **Oct 20, 2025:** PageSpeed Insights and the PSI API moved to Lighthouse 13; Lighthouse 13.6 later changed loading simulation. [Google-confirmed]
- **Sep–Nov 2026:** Experimental soft-navigation variants of CWV added to CrUX APIs and BigQuery (Soft Navigations API shipped in Chrome 151); plan to graduate into official CWV in **May 2027**, "subject to feedback". Search Console unaffected until then. [Google-confirmed]
- **Nov 14, 2025:** India's DPDP Rules 2025 notified; obligations phase in over ~18 months, i.e. through mid-2027. Consent/notice mechanics apply to analytics data processing. [consensus — primary notification not fetched]
- **Jun 15, 2026 (reported):** changes to Advanced Consent Mode cookieless pings. [unverified]
- **Dec 2026:** Search Console API and bulk BigQuery export gained generative-AI performance data and "platform properties"; earlier API additions included branded-query classification and multimodal search data. [Google-confirmed]
- **2025:** Bing Webmaster Tools added IndexNow Insights, Top SEO Insights, and an AI Performance report. [consensus]
- **Aug 5, 2024 (context):** Cloudflare deprecated Auto Minify — minify at build time instead; Cloudflare now pushes Speed Brain (speculative prefetch) and Early Hints. [Google/Cloudflare-confirmed]
- **2025–2026 Astro:** v5.10 added responsive images (`layout` prop generating srcset/sizes); v5.7 introduced the experimental Fonts API (self-hosting, subsetting, fallback metrics), stabilized in Astro 6. [consensus]

## 2. Best-practice checklist

### Core Web Vitals

1. **Optimize field p75 per URL, mobile-first.** Google assesses CWV at p75 from CrUX, split by device; an India-first mobile audience means the mobile segment decides the score — verify in Search Console's CWV report and PSI, not just desktop lab runs. [Google-confirmed]
2. **Fix LCP by subpart, and priority-hint the LCP image.** Set `fetchpriority="high"` (never `loading="lazy"`) on the hero/LCP image and preload it. [Google-confirmed]
3. **Keep INP ≤200 ms by killing long tasks.** Turnstile widgets, hydration, and analytics handlers are typical INP culprits on mostly-static sites; diagnose with the web-vitals attribution build and Long Animation Frames (LoAF). [Google-confirmed metric; attribution tooling consensus]
4. **Prevent CLS with reserved space.** Explicit image dimensions and font fallback metrics are the two dominant causes of shift; astro:assets sets dimensions automatically. [Google-confirmed]
5. **Instrument your own RUM, because CrUX may have no data for you.** Low-traffic URLs/domains get no CrUX row (threshold undisclosed); ship the web-vitals JS library to an endpoint or Cloudflare Web Analytics so every pageview reports LCP/INP/CLS. [consensus]
6. **Treat lab tools as regression alarms, not scores of record.** Lighthouse can't measure INP (TBT is the proxy); run Lighthouse CI and the PSI API per release and judge only field data. [consensus]

### Astro on Cloudflare performance

7. **Prerender everything that can be static.** Edge-served static HTML gives the best TTFB; reserve on-demand rendering for genuinely dynamic routes and cache those responses. [consensus]
8. **Set deliberate cache headers.** Cloudflare Pages defaults HTML to `Cache-Control: public, max-age=0, must-revalidate` + ETag; add `immutable, max-age=31536000` via `_headers` only for content-hashed assets, and avoid custom Cache Rules on Pages domains (staleness after deploys). [Cloudflare-confirmed]
9. **Cache API responses at the edge.** On Workers, send `Cache-Control: public, s-maxage=…, stale-while-revalidate=…` and/or use the Cache API so Supabase-driven content doesn't add a per-request TTFB penalty. [consensus]
10. **Use astro:assets `<Image>`/`<Picture>` everywhere.** Build-time AVIF/WebP, auto dimensions, lazy loading by default; since 5.10 the `layout` prop generates responsive srcset/sizes; pass `fetchpriority="high"` to the LCP image prop. [Astro-confirmed]
11. **Subset self-hosted fonts, including Devanagari.** Serve `unicode-range` subsets so Hindi pages don't drag Latin subsets (and vice versa) onto every device, use `font-display: swap` with metric-compatible fallbacks, and preload only the woff2 files used above the fold. [consensus]
12. **Load Turnstile surgically.** Include `api.js` with `async defer` only on pages with forms, use explicit rendering inside Astro islands, `appearance="interaction-only"` where UX allows, preconnect to challenges.cloudflare.com, and never proxy/cache the script. [Cloudflare-confirmed]
13. **Turn Cloudflare edge features on/off deliberately:** Early Hints on; Speed Brain optional; Rocket Loader off (breaks/delays analytics, no CWV benefit); Polish/Mirage off — do images at build time; Auto Minify is gone — minify in the Astro build. [consensus]
14. **Verify transport basics once:** HTTP/3, Brotli/gzip (zstd) compression are automatic on Cloudflare; confirm response headers rather than optimizing twice. [consensus]
15. **Wire performance gates into CI.** Lighthouse CI budgets + PSI API calls per deploy catch regressions before they hit CrUX's 28-day window. [consensus]

### Analytics and monitoring

16. **Verify a GSC Domain property via a TXT record on Cloudflare DNS.** It covers apex, `www`, and future subdomains in one property; skip the OAuth "auto-verify" flow and paste the TXT manually. [Google-confirmed]
17. **Use GSC as the SEO source of truth and export it.** Performance, Pages/Indexing, Sitemaps, Links, CWV and Settings reports; the UI/API retain ~16 months; enable bulk export to BigQuery for durable, unsampled history. [Google-confirmed]
18. **Layer analytics deliberately: cookieless CWA as always-on baseline; GA4 (or Plausible/Umami) only behind consent.** Cloudflare Web Analytics gives pageviews, referrers, and its own CWV RUM, but cannot measure conversions, goals, custom events, or user journeys. [consensus]
19. **Implement DPDP-compliant notice and consent now, phasing to full compliance by ~mid-2027.** DPDP requires clear, itemized notice at collection, easy consent withdrawal, and affirmative consent for any personal-data processing. [consensus]
20. **Add Google Consent Mode v2 (all four parameters) only if/when Google tags exist.** [consensus]
21. **Register Bing Webmaster Tools, submit sitemaps, and ping IndexNow on content changes** (cheap from Workers on publish); it also feeds Copilot/AI-answer visibility reporting. [consensus]
22. **Define SEO KPIs and monitor externally.** Organic clicks/impressions/CTR/position and landing pages (GSC API), conversions, indexed-page count, CWV pass rate (CrUX), rank tracking, uptime. Use external uptime/SEO-health monitors and a CrUX-based alerting script; annotate every release and measure impact week-over-week. [consensus]

## 3. Stack-specific guidance

- **ClientRouter (View Transitions):** scripts don't re-run on client-side navigations — hook analytics pageviews and web-vitals reporting into `astro:page-load`/`astro:after-swap`. (Vyotish ships no ClientRouter today, so this only applies if one is adopted.)
- **Islands/partial hydration** keep JS low, which is the main INP/TBT lever on this stack.
- **DB-driven content:** prefer build-time Supabase fetches for prerendered pages; for on-demand pages, cache rendered HTML/API JSON at the edge or a deploy will silently regress TTFB.
- **EN + HI:** identical templates mean one CWV fix serves both locales, but add Devanagari subset logic and check that the Hindi beacon/consent banner text loads no extra script weight. [consensus]
- **Cloudflare Web Analytics' edge-injected beacon is cookieless** — free field CWV data with no consent gate, but verify its CLS numbers (community reports of false 1.0 CLS) before trusting them. [consensus]
- **Turnstile tokens are single-use and expire after 300 s** — islands that delay `turnstile.execute()` must handle reset/expiry. [Cloudflare-confirmed]
- **Admin panel behind Cloudflare Access:** keep it out of sitemaps and analytics. [consensus]

## 4. Myths, outdated advice, and pitfalls

- **"CWV is a strong ranking factor."** A tie-breaker/page-experience signal, minor versus content and links. [Google-confirmed position; magnitude consensus]
- **"PSI score is my Google score."** Lab simulation; Google ranks on field p75. [Google-confirmed]
- **"CrUX is now user-weighted."** No primary evidence; CrUX remains page-view weighted per navigation. [unverified claim; Google-confirmed status quo]
- **"FID is what matters" / "Lighthouse INP score."** FID retired March 2024; Lighthouse can't measure INP (TBT proxy). [Google-confirmed]
- **"Enable Auto Minify / Rocket Loader for speed."** Auto Minify is deprecated; Rocket Loader rewrites script loading and can break analytics, Turnstile, and CWV measurement. [Cloudflare/consensus]
- **"Cookieless analytics means no privacy work."** DPDP notice/consent obligations attach to personal-data processing regardless of cookies. [consensus]
- **"Origin-level CWV is enough."** Origin averages hide per-template problems — use page-level data or RUM. [consensus]
- **Pitfall:** custom Cloudflare Cache Rules on Pages HTML serving stale content after deploys. [Cloudflare-confirmed]

## 5. Open questions or conflicting guidance

- User-weighted CrUX scoring — unverified.
- Advanced Consent Mode change effective June 15, 2026 — primary Google doc change not verified.
- Astro 6 migration timing — no urgency established.
- CrUX inclusion threshold is unpublished — plan on RUM regardless.
- Speed Brain vs ClientRouter — Cloudflare doesn't document an Astro-specific interaction.

## 6. Sources

- https://web.dev/articles/vitals
- https://web.dev/blog/crux-experimental-soft-navs
- https://developer.chrome.com/docs/crux/release-notes
- https://developer.chrome.com/blog/crux-2025-02
- https://developers.google.com/speed/docs/insights/release_notes
- https://developer.chrome.com/blog/lighthouse-13-0
- https://developers.google.com/search/docs/appearance/core-web-vitals
- https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms
- https://developers.google.com/search/blog/2024/08/search-console-recommendations
- https://support.google.com/webmasters/answer/12919192
- https://support.google.com/webmasters/answer/9008080
- https://developers.google.com/tag-platform/security/guides/consent
- https://developers.cloudflare.com/pages/configuration/serving-pages/
- https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
- https://developers.cloudflare.com/web-analytics/data-metrics/core-web-vitals
- https://developers.cloudflare.com/web-analytics/limits
- https://usefathom.com/features/vs-cloudflare-web-analytics
- https://community.cloudflare.com/t/deprecating-auto-minify/655677
- https://docs.astro.build/en/guides/images/
- https://astro.build/blog/astro-570
- https://docs.astro.build/en/guides/fonts
- https://blogs.bing.com/webmaster/2025/6/Start-Using-Bing-Webmaster-Tools-to-Improve-Your-Site-Visibility
- https://paidsearch.org/bing-webmaster-tools-gains-new-indexnow-insights-top-seo-insights-report
- https://www.bing.com/indexnow
- https://www.ascionline.in/wp-content/uploads/2025/01/Navigating-Cookies-Whitepaper.pdf
- https://www.debugbear.com/docs/core-web-vitals-ranking-factor
