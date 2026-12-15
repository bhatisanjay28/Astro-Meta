# Research 04 — Structured Data, Local SEO, and AI Search (GEO)

Research agent report, captured 2026-12-15 (condensed in transit; every source listed at the end was fetched by the agent). Labels: [Google-confirmed] / [consensus] / [speculative].

## 1. What changed recently

- **Jun 16 2025** — AI Mode traffic counted in Search Console totals.
- **Jul 1 2025** — Cloudflare blocks AI crawlers by default for new domains + managed robots.txt / pay-per-crawl (HTTP 402).
- **Sep 9 2025** — Google removed structured-data docs for course info, estimated salary, learning video, special announcement, vehicle listing.
- **Dec 2025** — Ahrefs: AI Overviews cut top-ranking clicks ~58% (was 34.5% in Apr 2025).
- **Jan–May 2026** — Google "Preferred Sources" in AI Overviews / AI Mode (Hindi included Apr 30).
- **May 7 2026** — FAQ rich results fully retired (docs removed Jun 15 2026; GSC FAQ reporting phased out).
- **May 15 2026** — Google AI optimization guide ("AEO/GEO hacks unnecessary; AI features rooted in core ranking"; spam policies apply to gen-AI responses; AI Mode 1B monthly users).
- **Jun 15 2026** — Google: llms.txt not needed, won't affect rankings.
- **Jul 24 2026** — review-snippet rules ban fake/undisclosed incentivized reviews.
- **Sep–Dec 2026** — AI Mode aggregator/supplier units, local-business units (bookable services).
- **Nov 2026** — Search Console "exclude from generative AI features" control + docs on gen-AI controls and Referer-based Search traffic identification (Nov 12); `__usage_ai-training` signal planned early 2027.
- **Aug 31 2026** — GSC Generative AI performance reports worldwide (AI Overviews / AI Mode / Discover AI views).

## 2. Best-practice checklist

### Structured data
1. Organization JSON-LD on the homepage with `name`, `url`, `logo`, `alternateName`, `sameAs`, contact points, referenced by `@id` everywhere. [Google-confirmed]
2. `Article`/`BlogPosting` with **`Person` author** (name, url, sameAs), `datePublished`/`dateModified`, image ≥1200 px wide, plus `BreadcrumbList` site-wide (breadcrumbs desktop-only since Jan 2025). [Google-confirmed]
3. `ProfilePage` for an astrologer directory — required `mainEntity` with `name`; recommended `sameAs`, `interactionStatistic`. [Google-confirmed]
4. Consultations/pujas as `Product`+`Offer` (price, `priceCurrency: INR`, availability) or `Service` inside an `OfferCatalog`; **do NOT use `Event`** (requires bookable, public, physical-location events; virtual-only unsupported). [Google-confirmed for Event; consensus for OfferCatalog]
5. **Never mark up self-controlled reviews** (`LocalBusiness`/`Organization` pages ineligible for review stars; fake/incentivized reviews → manual actions). [Google-confirmed]
6. `VideoObject` for real videos. [Google-confirmed]
7. General policies: markup matches visible content, JSON-LD in initial HTML, most-specific types, link entities with `@id`. [Google-confirmed]
8. Validate with Rich Results Test, schema.org Validator, GSC enhancement reports. [Google-confirmed]
9. FAQPage markup optional comprehension aid only — FAQ rich results no longer exist. [speculative for AI benefit]

### Local SEO
1. **Do not create a Google Business Profile for Vyotish** — online-only businesses are not eligible (suspension risk). [Google-confirmed]
2. Astrologers meeting clients in person may qualify (service-area profiles). [Google-confirmed]
3. `LocalBusiness`/`ProfessionalService` only for real astrologer locations, never the corporate site. [Google-confirmed]
4. City/state landing pages only with genuinely distinct content (doorway risk). [consensus]
5. Consistent NAP across site, astrologer profiles and Indian directories (Justdial, Sulekha, Practo-style). [consensus]
6. Hindi versions of local/service pages. [consensus]

### AI search (GEO)
1. Check Cloudflare "Block AI bots" / AI Crawl Control and managed robots.txt before anything else — decide intentionally for OAI-SearchBot, GPTBot, PerplexityBot, Perplexity-User, ClaudeBot, Google-Extended. [Google-confirmed/consensus]
2. Don't use the GSC AI-exclusion control; Google-Extended does not affect AI Overviews (not a ranking signal).
3. Measure with GSC Generative AI reports; ChatGPT appends `utm_source=chatgpt.com`, Perplexity/Bing send ordinary referrers.
4. Optimise entities: unique, first-hand, factual, fresh pages answering fan-out sub-queries (e.g., "is Saturday good for griha pravesh", "mangal dosha remedies").
5. Become a "Preferred Source"; pursue aggregator/supplier units for bookable services.
6. Plan for zero-click (brand queries, calculators/tools AI can't replace, email/WhatsApp lists).
7. Skip llms.txt as an SEO task.
8. Discount GEO vendor guarantees.

## 3. Stack-specific guidance

- Emit all JSON-LD in the initial HTML at build time (Astro 5 prerender).
- Generate Organization/Person/Article/Product schema from the same Supabase records that render the page.
- Stable `@id`s (`https://vyotish.com/#organization`, `/authors/{slug}#person`) referenced by `@id`.
- Consider a build-time schema validator.
- Cloudflare AI-bot settings live in the dashboard (audit once, record the decision).
- One `@graph` per page with language-localised `name`/`description`, language-independent entity `@id`s so EN/HI entities merge.

## 4. Myths, outdated advice, and pitfalls

- FAQ schema for SERP real estate; HowTo schema (dead Sep 2023); WebSite SearchAction sitelinks search box (deprecated Nov 2024 — keep WebSite/name for the site name only); aggregateRating on own LocalBusiness/Organization; Event markup for online pujas; blocking Google-Extended to leave AI Overviews; blocking all AI crawlers; llms.txt required; more schema types = better rankings.

## 5. Open questions

- FAQPage benefit for AI unproven.
- Dec 2026 changelog wording of AI content controls still settling.
- Cloudflare managed robots.txt stale-rule reports.
- Perplexity trust; aggregator/supplier unit eligibility for India bookable services undocumented.
- GEO correlation studies vs Google's line.

## 6. Sources

- https://developers.google.com/search/updates
- https://developers.google.com/search/docs/appearance/ai-features
- https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports
- https://blog.google/products-and-platforms/products/search/search-io-2026/
- https://developers.google.com/search/docs/appearance/structured-data/sd-policies
- https://developers.google.com/search/docs/appearance/structured-data/organization
- https://developers.google.com/search/docs/appearance/structured-data/review-snippet
- https://developers.google.com/search/docs/appearance/structured-data/profile-page
- https://developers.google.com/search/docs/appearance/structured-data/event
- https://www.searchenginejournal.com/google-drops-faq-rich-results-from-search/574429
- https://support.google.com/business/answer/13763036
- https://blog.cloudflare.com/introducing-pay-per-crawl
- https://blog.cloudflare.com/content-independence-day-no-ai-crawl-without-compensation
- https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt
- https://developers.openai.com/api/docs/bots
- https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- https://www.leadfeeder.com/blog/marketing-analytics/utm-source-chatgpt
- https://ahrefs.com/blog/ai-overviews-reduce-clicks-update
- https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results
- https://www.searchenginejournal.com/what-opting-out-of-googles-ai-search-features-means-now/584321
- https://www.semrush.com/blog/semrush-ai-overviews-study
