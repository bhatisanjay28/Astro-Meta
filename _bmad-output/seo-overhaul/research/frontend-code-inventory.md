# Frontend SEO Code Inventory — Astro 5 (`frontend/`)

Read-only inventory by an exploration agent, 2026-12-15. Paths relative to `frontend/`.

## 1. Build/config
- `astro.config.ts:7-15` — `site: "https://vyotish.com"`, `output: "static"` (prerender by default), `trailingSlash: "always"`, `adapter: cloudflare({ imageService: "passthrough" })`, `vite.plugins: [tailwindcss()]`. Not set: `base`, `i18n` config, `prefetch`, `integrations`, `compressHTML`, `inlineStylesheets`, `image`/`experimental`.
- `package.json:16-17` — astro `^5.18.2`, `@astrojs/cloudflare ^12.6.13`. Not present: `@astrojs/sitemap`, `@astrojs/rss`, react, svelte. Tailwind v4, `sharp 0.35.5`, biome, `jose`, rehype/remark stack.
- `package.json:6-13` scripts — `build`: `bun scripts/build-blog-images.ts && astro build && bun scripts/finalize-cloudflare-output.ts`; plus dev/preview/check/lint/format. No test script.
- `wrangler.jsonc:3-12` — static-assets deploy config (`assets.directory: ./dist`); the live site auto-builds via the Cloudflare Pages pipeline. No `functions/` dir; no `src/pages/api/`.

## 2. Page inventory (~88 route files under `src/pages`)
- **Home** `index.astro:5` + `hi/index.astro:5`: `prerender = false` (on-demand, edge-cached).
- **Horoscope** `horoscope/[sign]/[period].astro:8` + `hi/...:8`: `prerender = false`; 12 signs × 6 periods (yesterday/daily/tomorrow/weekly/monthly/yearly) = 72 URLs/lang.
- **Panchang** `panchang/[city].astro:13-16` prerendered from the API city list; `panchang/place.astro:9` on-demand + `X-Robots-Tag: noindex` (line 22; `hi/panchang/place.astro:10`).
- **Calculators** `calculators/[tool].astro:58+`: 23 tools prerendered (registry inline in getStaticPaths); hub `calculators/index.astro` static.
- **Compatibility** `compatibility/[sign1]/[sign2].astro`: `canonicalPairs()` = i≤j over 12 signs → 78 pairs (`lib/zodiac-signs.ts:44-52`).
- **Consultations** `consultations/[slug].astro` — per astrologer (API); **Poojan** `poojan/[slug].astro` — per puja (API).
- **Learn** `astrology/learn/[slug].astro` — getStaticPaths over API articles; **Blog** `blog/[slug].astro:10-24` walks published EN posts 50/page; `blog/category/[slug].astro`, `blog/tag/[slug].astro:11-15`. All have `hi/*` twins; `hi/blog/[slug]`, `hi/blog/category/[slug_hi]` separate. `hi/*` hub pages are re-export wrappers (e.g. `hi/kundli.astro:4-6`).
- **Legal/static**: about, contact, disclaimer, privacy, refund, terms, gemstones, kundli, matching, muhurat/index, astrology/index, astrology/learn/index, coming-soon — all prerendered, no getStaticPaths.
- **Endpoints**: `sitemap.xml.ts`, `blog/rss.xml.ts`. **404** `404.astro` exists; **500 page NOT FOUND**. **Admin** `admin/*` 17 pages (separate `layouts/Admin.astro`, noindex). No `/rss.xml` at root, no feed index.

## 3. Head/SEO layer
- Single base layout `src/layouts/Base.astro` (no JsonLd component; props-based).
- Title: `searchTitle()` `src/lib/search-metadata.ts:22-32` — 60-grapheme cap, collapses whitespace, recognises/normalises the brand suffix (regex line 3), appends ` | <label>`.
- Description: `searchDescription()` `search-metadata.ts:34-36` — 160-grapheme cap with word-boundary ellipsis truncation.
- Canonical: `canonicalUrl()` `src/lib/public-path.ts:6-10` — forces `https://vyotish.com` origin and appends a trailing slash (`publicPath` lines 2-4). Pages pass `Astro.url.pathname` (`Base.astro:66`, excludes search). Optional `canonical` prop override for admin-set article URLs (`Base.astro:31-32`).
- Robots meta: `noindex, follow` when the prop is set (`Base.astro:117`).
- `lang` from path (`Base.astro:73,112` via `langFromPath` `src/lib/i18n.ts:27-29`).
- hreflang: en + hi + x-default emitted only when `showAlternates` (`Base.astro:84,147-161`) — mechanical twins via `switcherHrefs`/`hasHiTwin` (`src/lib/i18n.ts:48-54,78-86`); blog deep routes use the explicit `langSwitch` prop and emit alternates only when the sibling is published (`translated` prop). No twin → **no hreflang at all** (not even self-referential).
- OG: title/description/type/url/site_name always (`Base.astro:120-124`); `og:image` **only when the `ogImage` prop is passed** (line 125) — blog articles only; home/hubs have **no og:image**. Twitter card: `summary_large_image` with an image, else `summary` (line 126).
- RSS autodiscovery link `Base.astro:142`.

## 4. Structured data
- Default: `WebPage` with `isPartOf: {"@id": "https://vyotish.com/#website"}` on every indexable chrome page (`Base.astro:85-98`); suppressed when noindex/non-200/custom jsonLd.
- Helper `breadcrumbLd()` `src/lib/structured-data.ts:14-30` — BreadcrumbList with a localised Home root; injected via the `breadcrumbs` prop (`Base.astro:100-108`).
- Home `src/components/pages/HomePage.astro:139-169`: `Organization` `@id .../#organization`, `WebSite` `@id .../#website` (publisher ref), `FAQPage` (questions from API FAQs).
- Blog article `src/components/blog/ArticlePage.astro:83-132`: `Article` (headline, description, image, datePublished `publish_at ?? created_at`, dateModified `updated_at`, author/publisher as `Organization`, `mainEntityOfPage`) + inline `BreadcrumbList` (Home→Blog→Category→Article).
- Learn article `src/components/learn/LearnArticlePage.astro:61-94`: `Article` + `BreadcrumbList`, only when `has_body`.
- Consultations `pages/consultations/[slug].astro:46-62`: `ProfilePage` + `Person` (name/jobTitle/description).
- Poojan `pages/poojan/[slug].astro:43-50`: `Service` with `provider: {"@id": ".../#organization"}`.
- Types present: WebPage, WebSite, Organization, FAQPage/Question/Answer, BreadcrumbList/ListItem, Article, ProfilePage, Person, Service. Not present: BlogPosting, Product/Offer, Review/AggregateRating, LocalBusiness, Event, VideoObject, HowTo, ItemList, `sameAs`, JSON-LD `@id` on Article/Breadcrumb (only Org/WebSite have @id), separate Person author entities.
- Emission: single `is:inline` `application/ld+json` script, `<` escaped to `\u003c` (`Base.astro:144-146`).

## 5. Sitemap / robots / RSS / headers
- Sitemap: hand-rolled endpoint `src/pages/sitemap.xml.ts` (no integration). All static + dynamic URLs; `xhtml:link` en/hi/x-default alternates for every twinned pair (`:223-235`); `lastmod` only for learn (`updated_at`) and blog (`publish_at`) (`:153,188`); no priority/changefreq, no image entries, no news sitemap; learn gated on `has_body` (`:141-142`); blog categories need `MIN_INDEXED_POSTS = 3` (`src/lib/blog-agg.ts:53`; sitemap `:207-221`). Includes `/coming-soon` with no twin (`:129`). `/blog/page/N` removed.
- `public/robots.txt` (full): `User-agent: *` / `Allow: /` / `Disallow: /admin/` / `Sitemap: https://vyotish.com/sitemap.xml`.
- RSS `src/pages/blog/rss.xml.ts`: EN-only, 50 latest, `language en-in`, excerpt CDATA, image `<enclosure>`, `guid isPermaLink`. Linked only from `<head>` (`Base.astro:142`); footer link NOT FOUND. No Hindi feed.
- Not present in `public/`: `llms.txt`, `llms-full.txt`, `humans.txt`, `security.txt`, `manifest`/`site.webmanifest`, `browserconfig.xml`, `ads.txt`.
- `public/_headers` (full): `/admin` + `/admin/*` → `X-Robots-Tag: noindex, nofollow`, `Content-Security-Policy: frame-ancestors 'none'`.
- `public/_redirects` (full): 8 lines of category-slug 301s (both slash forms) + `/blog/page/* → /blog/` 301.
- Middleware `src/middleware.ts`: 301 to trailing slash for home/horoscope/panchang-place (lines 16-18); edge Cache API cache for home+horoscope keyed with the IST "horoscope-day" (lines 22-42, 77-88); `Cache-Control: public, s-maxage=60, stale-while-revalidate=120` (`src/lib/public-response.ts:11`), `no-store` when query/cookie (line 61); security headers + per-page CSP with inline-script SHA hashes (lines 55-72). `scripts/finalize-cloudflare-output.ts:15-24` also generates non-slash/`.html`/`index.html` 301 variants into dist.

## 6. Performance-relevant code
- **Images:** zero `astro:assets` usage; adapter `imageService: "passthrough"` (`astro.config.ts:11`). Blog images optimised at **build time** by `scripts/build-blog-images.ts` (sharp AVIF/WebP variants into `public/images/blog/optimized`, manifest). Article hero: `<picture>` AVIF/WebP sources + `width/height`, `fetchpriority="high"` (`src/components/blog/ArticlePage.astro:184-194`); featured card `loading="eager"` width 640 height 420, no fetchpriority (`BlogFeatured.astro:29-37`); grid cards raw `<img loading="lazy" width height alt="">` (`PostCard.astro:40`); markdown body images get `loading="lazy"` (`src/lib/markdown.ts:142`) and alt sanitized via `editorialImageAlt` (`src/lib/image-alt.ts:1-4`). Supabase-Storage `featured_image_url` is rendered raw for cards (no pipeline). No image `<link rel="preload">` (only font preloads, `Base.astro:128-141`).
- **Fonts:** all self-hosted woff2 in `public/fonts/` (Cinzel, Poppins, JetBrains Mono, Noto Sans Devanagari 400/600, Material Symbols); `@font-face` with `font-display: swap` and `unicode-range` latin/latin-ext/devanagari subsets (`src/styles/fonts.css`); 3 Latin preloads + conditional Devanagari preload on `hi` pages (`Base.astro:128-141`).
- **CSS:** Tailwind v4 via Vite plugin; `tokens.css`, `fonts.css`, `tailwind.css` imported in the Base frontmatter (`Base.astro:12-14`); no `inlineStylesheets` setting.
- **JS:** zero framework islands — no `client:load/idle/visible/only` anywhere; no `<ClientRouter/>`/View Transitions. Page scripts are Astro-bundled module scripts: `site-enhancements`, `place-picker` (`Base.astro:236-237`) plus per-page calculators/kundli/blog-listing scripts.
- **Third-party:** Turnstile loader `public/turnstile.js` (lazy-render explicit), `is:inline defer` on every page (`Base.astro:162`) and admin login; GA4 `gtag.js` injected **only after consent Accept + `ga_measurement_id` setting**, async, via `loadGtag()` in `src/scripts/site-enhancements.ts:50-65`; theme no-flash inline bootstrap (`Base.astro:163-187`); consent banner stub (`Base.astro:204-235`). Cloudflare Web Analytics beacon: **NOT FOUND in code** (only a comment, `Base.astro:202-203`).

## 7. Indexing/crawlability
- Query-string URLs: no server routes use `?view=`/`?month=`/`?page=`/`?q=` — blog search + load-more are client-side (`src/scripts/blog-listing.ts`, `blog/index.astro:26-28`); middleware sets `no-store` for any `?` request (`middleware.ts:24-27,61`); canonical never contains a query.
- Pagination: `/blog/page/N` removed (301 in `_redirects`); page 1 static + client load-more; **`rel=prev/next` NOT FOUND**.
- Filtered archives: categories/tags prerendered statically; tag archives always `noindex` (`pages/blog/tag/[slug].astro:33`); category pages `noindex` when posts < 3 (`src/components/blog/CategoryPage.astro:74`, title format line 72).
- Breadcrumbs: visible `.crumbs` navs in ArticlePage (`:147-149`), the tag page, learn; BreadcrumbList via prop for consultations/poojan.
- Internal linking: `src/data/navigation.ts` `NAV_TABS` — 9 tabs, mega-menu `menu` config, full Hindi twins; used by Header, Footer, ExploreTiles. Learn hub `astrology/learn/index.astro`, calculators hub, compatibility index. HTML sitemap page NOT FOUND.
- 404: `pages/404.astro` (single EN-primary page with a Hindi line, linked home/panchang/calculators). 500 page NOT FOUND.

## 8. Content/metadata sources
- DB fields on posts/learn (`src/lib/content.ts:306-309, 401-404, 254`): `seo_title`, `seo_description`, `canonical_url`, `og_image_url`, `alt_text`. Fallbacks: blog title `${seo_title ?? title} | Vyotish Blog`, description `seo_description ?? excerpt ?? title` (`ArticlePage.astro:136-137`); learn `seo_title || "${title} | ${siteSuffix}"`, description `seo_description || description` (`LearnArticlePage.astro:58-59`). No extra length caps beyond the global 60/160.
- Dates: `datePublished = publish_at ?? created_at`, `dateModified = updated_at` (ArticlePage:90-91; Learn:68-69).
- Author: always `Organization` named from `post.author.name` (ArticlePage:94) — no Person author, no author pages.
- Headings: single `<h1>` per article (`ArticlePage.astro:152`; `LearnArticlePage.astro:116`).
- Alt: article hero uses the stored `alt_text` with the placeholder "alt text" blanked (`ArticlePage.astro:189`); featured card falls back to the title (`BlogFeatured.astro:34`); grid cards `alt=""`.
- `lang` on Hindi pages: `langFromPath` → `<html lang="hi">` (`Base.astro:73,112`); Hindi content fields (`name_hi`, `description_hi`, `slug_hi`, `title_hi`) throughout `lib/i18n/*` and API models.
- Calculator registry: per-tool `title`, `description`, `description_hi` inline in `pages/calculators/[tool].astro:58+` (getStaticPaths); shared chrome strings in `src/lib/i18n/calculators.ts`; hub copy in `src/lib/i18n/hubs.ts` (491 lines).

## 9. Analytics & QA
- `vyTrack` global defined in `src/scripts/site-enhancements.ts:27` as a gtag wrapper (no-op pre-consent); events: kundli_generated, calculator_used, compatibility_checked, booking_request_sent, blog_read.
- Consent: localStorage `vyotish.consent.v1` banner (`Base.astro:204-235`).
- QA tooling (Bun): `scripts/check-links.ts` (validates sitemap URLs); repo-root `qa/` sweeps and e2e suites.

## Gaps observed (facts)
- Home, horoscope detail, and hi home are rendered on request (static output + Cloudflare worker), edge-cached 60 s / IST-day key — not prerendered HTML.
- `og:image` exists only on blog articles; home/hub/legal/calculator pages have none.
- `/coming-soon` is listed in the sitemap with no noindex and no hreflang twin.
- Blog deep routes without a published sibling emit no hreflang tags at all.
- No `priority`/`changefreq`/image sitemap/news sitemap; static pages carry no `lastmod`.
- No 500 error page; 404 is a single EN-primary page (not localised, no hreflang).
- Tag archive pages are prerendered but always noindex.
- No manifest, llms.txt, security.txt, humans.txt, ads.txt, browserconfig.
- RSS is EN-only and linked only in `<head>`, not the footer; no Hindi feed; no root `/rss.xml`.
- No astro:assets pipeline; card images from Supabase Storage are raw URLs; adapter image service is passthrough.
- `rel=prev/next` absent; pagination exists only as client-side load-more.
- No Product/Offer/Review/AggregateRating/VideoObject/HowTo/LocalBusiness schema; author is always Organization; no `sameAs`.
- No Lighthouse/CI budget checks; SEO sweeps are manual Bun scripts in repo-root `qa/`.
- Cloudflare Web Analytics beacon referenced in a comment but not implemented in code.
