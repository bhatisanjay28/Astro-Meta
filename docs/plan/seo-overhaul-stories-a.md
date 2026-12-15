# SEO Overhaul — Stories S33–S37 (BMAD)

Part of [Epic 15 — SEO Overhaul](seo-overhaul.md). Baseline: [BASELINE.md](../../qa/seo-2026-12-15/BASELINE.md).
All paths are relative to `frontend/` unless they start with `qa/` or `docs/`.

## S33 — Internal link hygiene, menu targets, trust copy (P0 · M)

### Description
Every header, mega-menu, drawer and footer link points at the bare path (`/consultations`) and
relies on a 301 to reach `/consultations/` — about 40 wasted hops on every one of 776 pages.
The mega menu also links two `noindex` blog categories from all of those pages, and three pieces
of navigation copy make claims the product cannot back (AUD-024, "144 pairings").

### Scope
In: one central href helper; mega-menu blog group; trust copy. Out: new components, new pages.

### Acceptance criteria
1. **Given** any page with chrome, **when** its HTML is parsed, **then** no internal `href` to a
   route lacks a trailing slash; file paths (`/blog/rss.xml`), `#anchors`, `mailto:`/`tel:` and
   external URLs are unchanged. "Internal" = root-relative or same-origin, final path segment
   without a dot.
2. **Given** the EN and HI mega menus, **then** the blog group links only indexable targets
   (`/blog/`, `/blog/rss.xml`); the two `noindex` category links (`navigation.ts:445`, `:450`)
   are gone. No header, mega-menu, drawer or footer link anywhere on the site targets a
   `noindex` page.
3. **Given** an article's tag chips (they point at deliberately `noindex` tag archives and stay
   for readers), **then** they carry `rel="nofollow"` so crawlers are not sent there from every post.
4. **Given** `src/data/navigation.ts`, `src/lib/i18n/hubs.ts`, `src/lib/i18n/home.ts`,
   **then** the words "Verified"/"verified"/"प्रमाणित" no longer describe astrologers, and the
   home-page gemstone teaser makes no present-tense certification claim.
5. **Given** the compatibility blurb (EN + HI), **then** the number stated equals the pair
   pages the hub actually links.
6. Unit tests cover the helper: bare → slashed, file → untouched, hash kept, external untouched,
   Hindi rewrite + slash.

### Technical notes
- `src/lib/i18n.ts:69` `withLang()` is the chokepoint: every header, footer, drawer, breadcrumb,
  hub-grid and home-page link goes through it (`hp`/`fl`/`lp` wrappers). Normalise **before** its
  early return for English pages — that return is why ~40 bare hrefs ship on every EN page today.
- Add `navPath()` to `src/lib/public-path.ts` for the hand-built hrefs that bypass `withLang`:
  `src/components/horoscope/SignPage.astro:132,179`, `src/components/HoroscopeSidebar.astro:69,136`
  (the blog family — `PostCard`, `Pager`, `CategoryPage`, `ArticlePage`, `BlogSidebar`,
  `BlogFeatured` — already builds slashed links and needs no change).
- Guard: a last segment containing a dot + 2–5 letters is a file and is returned untouched.
- Mega menu blog group: `src/data/navigation.ts:438-454`. Trust copy: `navigation.ts:82-83`,
  `:250-251`; `hubs.ts:56`, `:190`, `:208`; `home.ts:168`, `:189`, `:382` (+ HI twin `:361`),
  `home.ts:211` + `:404` (gemstone teaser). The hub's "78 pairings" count becomes true once S39
  links all 78 from the hub.
- Tag chips: `src/components/blog/ArticlePage.astro:217`.
- Suites asserting bare hrefs: `qa/e2e-megamenu.mjs` (`:104,110,139,294,299,303,305`),
  `qa/e2e-zc-compatibility.mjs:150`, `qa/e2e-booking-modal.mjs:107` — update alongside.

### Guidance
`navbar`, `menu` (copy-only change, no behaviour change). No new browser feature.

### Dependencies · deploy
None. Ships with the single frontend release.

## S34 — Index control and robots.txt (P0 · S)

### Description
`/coming-soon/` (chrome-less, no h2, no inbound link) and `/gemstones/` ("Coming soon..!",
41–46 words, EN + HI) are indexable and sit in the sitemap (AUD-009). robots.txt is four lines
and says nothing about AI crawlers, which are in fact allowed.

### Acceptance criteria
1. `/coming-soon/`, `/gemstones/`, `/hi/gemstones/` return 200 with
   `<meta name="robots" content="noindex, follow">` and emit no JSON-LD.
2. None of the three appears in `/sitemap.xml` (the site ships one hand-rolled sitemap).
3. `robots.txt` keeps `User-agent: * / Allow: /`, keeps `/admin` disallowed, states the sitemap,
   and lists explicit allow groups for the main AI crawlers: GPTBot, OAI-SearchBot, ChatGPT-User,
   ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended,
   Applebot-Extended, meta-externalagent, CCBot, Bytespider, Amazonbot — non-exhaustive; the
   full token table lives in the runbook (S42). A comment states that the default is "allow".
4. No page loses a canonical, and no indexable page gains `noindex`.

### Technical notes
- `src/pages/coming-soon.astro`, `src/pages/gemstones.astro`, `src/pages/hi/gemstones.astro`:
  pass `noindex` to `Base`. Base already drops default JSON-LD and breadcrumbs when `noindex`.
- `src/pages/sitemap.xml.ts:74-95` (STATIC list) and `:129` (`/coming-soon`).
- `public/robots.txt` — handwritten; comment line explains the policy and points at `/sitemap/`.
- Leave hreflang alone: every indexable page is twinned; the only un-twinned page is `/coming-soon/`.

### Guidance
No browser-facing change beyond a meta tag. `search-hidden-content` n/a.

### Dependencies · deploy
None. Note in `docs/placeholders.md`: gemstones stays `noindex` until the product ships.

## S35 — Titles and meta descriptions (P0 · M)

### Description
`shorten()` in `search-metadata.ts` cuts at 60 characters inside a word ("Kundli Matchi…",
"Aries & Taurus Compatibility — Sun Sign Match…", the sade-sati description), leaves dangling
words ("…Muhurat for…", "Reality …"), and cuts the brand itself when the suffix is not on its
list ("…| Vyotish…" — "Vyotish Learn" is not matched). Six pages have thin titles (AUD-025;
the seventh, gemstones, is resolved by S34 `noindex`). Pooja pages use the `purpose` field,
which holds a category label ("Vastu & Home") although a real `description` exists. Six Hindi
pages show English meta because the Hindi DB fields are empty (AUD-002 — all six rows are
`is_sample`).

### Acceptance criteria
1. `searchTitle()` never cuts inside a word and never adds an ellipsis. A title over 60 graphemes
   is cut at a clause boundary (`:` `—` `–` `,`) when that keeps at least 60 % of the budget,
   otherwise at the last word boundary; it never ends on a dangling function word ("and", "for",
   "the", "और", "के", "में" …); its brand suffix is kept, and when a suffix qualifier
   ("Vyotish Consultations") pushes the subject over the limit the qualifier is dropped first.
   The suffix list covers `Vyotish Blog / Learn / Poojan / Consultations` and
   `व्योतिष ब्लॉग / परामर्श / पूजन`.
2. `searchDescription()` cuts at a sentence end when one falls inside the limit, else at a word
   boundary — always ≤ 160 graphemes, never an ellipsis.
3. Every EN and HI title is unique, ends with the brand, and is ≥ 25 characters — includes
   about, contact, privacy, terms, refund, panchang hub.
4. Pooja meta description (EN + HI) uses `description`, falling back to `purpose` only when it
   is empty; no description is a bare category label.
5. `/calculators/sade-sati/` description ends on a word (EN + HI).
6. `/hi/consultations/*` and `/hi/poojan/*` emit a Hindi title and description built from a
   Hindi template when the row's Hindi fields are empty — never the English text verbatim.
7. Unit tests for both helpers; existing suites that assert old titles are updated.
8. No title's brand is ever the part that gets cut; templates whose boilerplate made a cut
   inevitable (profiles with the long "Vyotish Consultations" suffix) are resolved by rule 1.

### Technical notes
- `src/lib/search-metadata.ts` (`shorten`, caps 60/160). Brand suffixes seen live: `| Vyotish`,
  `| Vyotish Blog`, `| Vyotish Learn`, `| Vyotish Poojan`, `| Vyotish Consultations`.
- `src/pages/poojan/[slug].astro:33` (description source), `src/pages/consultations/[slug].astro:63`.
  Both dictionaries already carry a Hindi `descFallback` (`src/lib/i18n/poojan.ts:53`,
  `src/lib/i18n/consultations.ts:64`); use it when the row's Hindi fields are empty, fed only by
  the item's own name and numeric/list fields (no invented facts). DB untouched — the Hindi
  editorial review owns the real translations.
- Thin titles: `src/lib/i18n/about.ts:29`, `contact.ts:40`, `privacy.ts:11`, `terms.ts:10`,
  `refund.ts:11`, `disclaimer.ts:11`, `hubs.ts:148` (panchang hub). Gemstones (`hubs.ts:239-240`)
  is left as is — S34 makes it `noindex`.
- Calculator descriptions (sade-sati included) are inline in the TOOLS array of
  `src/pages/calculators/[tool].astro:105-108` (EN + HI), not in a dictionary.

### Guidance
No browser-facing change. `html` guide: `<title>` stays the page's only one.

### Dependencies · deploy
None. Live check: sweep shows no title containing "… " before a brand suffix cut mid-word.

## S36 — Share cards, brand icons, web manifest (P0 · M)

### Description
743 pages share as a bare link — no image on WhatsApp, Facebook or Telegram — and the site has
only a placeholder `favicon.svg` (P2): no ICO, no touch icon, no manifest (AUD-007).

### Acceptance criteria
1. Every indexable page emits `og:image` (absolute URL) with `og:image:width`, `og:image:height`,
   `og:image:alt`, `og:image:type` matching the actual file, `twitter:image`,
   `twitter:card = summary_large_image`, `og:locale`, and on twinned pages `og:locale:alternate`.
   The default images are 1200×630; an article hero is used only when it is ≥ 1200 px wide
   (S37 AC2). Indexable pages also emit
   `<meta name="robots" content="max-image-preview:large">` (Google Discover large previews).
2. EN pages use `/images/og/default-en.png`, `/hi/` pages `/images/og/default-hi.png`; blog and
   learn articles with a hero keep their own image.
3. `/favicon.ico`, `/apple-touch-icon.png`, `/icons/icon-192.png`, `/icons/icon-512.png`,
   `/icons/icon-maskable-512.png` and `/manifest.webmanifest` return 200 with an image/JSON type.
4. `manifest.webmanifest` has `id`, `name`, `short_name`, `start_url`, `scope`, `display`,
   `lang`, `icons` (192 + 512), `theme_color`, `background_color`; `id` and `start_url` are
   same-origin.
5. `<head>` links ICO + SVG + apple-touch-icon + manifest and a `theme-color` meta per colour scheme.
6. The generator is a dev-only script: nothing in it runs during `astro build`; outputs are committed.
7. The home page and horoscope pages are worker-rendered (absent from `dist/`); their tags are
   verified by the live sweep after deploy, not by the dist gate.

### Technical notes
- New `scripts/build-brand-assets.ts` (run by hand): rasterises `public/favicon.svg` with
  `sharp` (already a devDependency) to PNGs — `sharp` cannot write ICO, so the script assembles
  the ICO itself (header + directory + the 16/32/48 px PNG entries); renders the two OG cards from an HTML template
  with the self-hosted woff2 fonts via headless Chrome `--screenshot`; if Chrome is absent it
  writes an emblem-only card so the script never fails a checkout.
- Artwork source of truth = existing `public/favicon.svg` (no redesign). Small sizes need a
  thicker stroke — check the 16/32 px renders by eye before committing.
- `src/layouts/Base.astro:120-127`: OG/Twitter block, icon links, manifest link, theme-color.
  Base picks the default image from the page language unless `ogImage` is passed.
- `manifest.webmanifest` is handwritten (10 lines).

### Guidance
`install-web-app` (manifest fields above, JSON MIME, stable `id`), `html` §3 (no new preloads),
`icons` n/a (icon *system* guide, not favicons). Manifest is ignored by browsers that lack
support — no fallback needed.

### Dependencies · deploy
None. S37 and S41 consume the outputs. Closes the "missing formats" half of placeholder P2;
the artwork note stays open for the owner.

## S37 — Structured data wiring (P1 · L)

### Description
The Organization on the home page has no `logo`, no contact point and no stable `@id` others can
reference; Articles carry an inline publisher and no `@id`; Services have no `offers` although a
price exists; 330 panchang city pages emit only the default `WebPage` (AUD-008).

### Acceptance criteria
1. Home (EN + HI) emits `Organization` with `@id https://vyotish.com/#organization`, `logo`
   (512 px PNG, width/height), `contactPoint` (`contactType`, `url`, `availableLanguage`; no
   email — Cloudflare rewrites mailto links), and `WebSite` with `inLanguage` and `publisher`.
   Both language versions reference the same `@id`. `WebSite` also carries `name` ("Vyotish" /
   "व्योतिष" per language — Google's site-name feature reads it) and `Organization` carries
   `alternateName: "व्योतिष"`, the brand's own Hindi name already used by the site chrome; no
   other identity claim is made.
2. Every Article/LearningResource node has `@id`, `mainEntityOfPage`, `publisher` as an
   `@id` reference, `author` (Organization with the stored name), and `image` — the article's
   hero or the default share image.
3. Every active pooja with a price (`price_inr > 0` on the API row; DB column `sample_price`)
   emits `Service.offers` with `price`,
   `priceCurrency "INR"`, `url`, `availability`. Rows with no price (`price_inr === null`) get
   no offer.
4. `ProfilePage` and its `mainEntity` carry `@id`s; the default `WebPage` gets
   `@id <canonical>#webpage`.
5. Panchang city pages (EN + HI) emit `BreadcrumbList` and show the same trail visibly:
   `<nav aria-label="Breadcrumb">` with links to home and the panchang hub (page language) plus
   the city name, matching the `BreadcrumbList` items.
6. Every page's JSON-LD parses; no `email` property anywhere; no review/aggregateRating.
7. `bun run check:seo` (S42) fails if any indexable page lacks these nodes.

### Technical notes
- `src/components/pages/HomePage.astro:139-169` (Organization/WebSite/FAQPage; `src/pages/index.astro`
  is a thin SSR wrapper — WebSite already has `name` and a `publisher` reference),
  `src/components/blog/ArticlePage.astro:83-97`, `src/components/learn/LearnArticlePage.astro:61-72`,
  `src/pages/poojan/[slug].astro:40-49`, `src/pages/consultations/[slug].astro:47-60`,
  `src/layouts/Base.astro:85-98` (default WebPage), `src/lib/structured-data.ts`.
- `src/pages/panchang/[city].astro:29` passes neither `breadcrumbs` nor `jsonLd` today; the HI
  twin re-exports it. Pass `breadcrumbs` to `Base` and copy the `.crumbs` nav pattern the other
  detail pages use (there is no shared breadcrumb component).
- `dateModified` only on pages whose content changes by date (home, panchang, horoscope) — never
  `new Date()` on static pages.
- Author names stay as stored ("Team Vyotish", "Vyotish", …): byline policy is the owner's.

### Guidance
`breadcrumbs` (visible trail required for the markup), `html` (one `nav[aria-label]` for the trail).

### Dependencies · deploy
After S36 (logo + default image URLs). No DB change.

---

## Change notes — implementation (2026-12-15)

What differed from the stories above, and why. The BMAD code review before the commit returned
"approve with fixes" (no blocker, no major); every finding is applied.

- **S33 — the blog family was *not* already slashed** (the technical note was wrong): `PostCard`,
  `BlogFeatured`, `BlogSidebar`, `CategoryPage` and the client script `blog-listing.ts` all built bare
  hrefs. All fixed at the source; `blog-listing.ts` now trims the slash before reading the featured
  slug. `articleLinkResolver()` falls back to `navPath()` so article-body links such as `/kundli`
  end with a slash, and `Base` normalises the language-switch targets pages pass in.
- **S33 AC2 — one deliberate exception:** the Gemstones header tab still links a `noindex` page. It
  is a product placeholder the owner chose to show; removing a navigation tab is a product decision,
  not an SEO fix. Recorded in `docs/seo-runbook.md`.
- **S34 — gemstones is `noindex` only while `GEMSTONES_SITE_URL` is unset** (the page's own
  condition), and the sitemap lists it again the moment the store URL is set.
- **S35 — legal pages can come from the database.** The English privacy page is an admin override
  (`content_blocks` `legal.privacy`); its title was 24 graphemes, so the stored title was updated to
  the authored one ("Privacy Policy — DPDP Act | Vyotish") and `slashInternalLinks()` normalises
  links inside any override.
- **S35 — description rule tightened:** a sentence end is used only when it leaves at least 70
  graphemes (the last full stop inside the window can sit near its start); a stored description
  under 70 graphemes falls back to the article's own opening text (blog and learn); Hindi learn
  titles under 25 graphemes use a longer descriptive form. Lengths are graphemes — Hindi words are
  far shorter in graphemes than in code points, which is what made several Hindi titles thin.
- **S37 — `dateModified` was not added to the default `WebPage`:** the sitemap `lastmod` (S38)
  carries that signal, and a build-time date on a static page would be a false claim.
- **S33 — the build gate cannot see worker-rendered routes.** The live sweep after the first push
  showed that the horoscope period pages (period chips, sign picker, sidebar) and the home page's
  horoscope widget still linked bare paths; fixed in the follow-up commit `42c8002`, together with
  the Hindi home description (61 → 108 graphemes). `qa/seo-2026-12-15/after-probe.mjs` now covers
  those routes.
