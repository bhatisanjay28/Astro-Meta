# Epic 15 — SEO Overhaul (BMAD) — 2026-12-15

Owner directive: research current SEO practice, write one Epic, break it into enriched stories,
review, then "apply all fixes … deploy in production; nothing stays local".

- Research: [_bmad-output/seo-overhaul/research](../../_bmad-output/seo-overhaul/research/)
  (reports 01–05 + [consolidation](../../_bmad-output/seo-overhaul/research/00-consolidation.md)).
- Measured starting point: [qa/seo-2026-12-15/BASELINE.md](../../qa/seo-2026-12-15/BASELINE.md).
- Stories: [S33–S37](seo-overhaul-stories-a.md) · [S38–S42](seo-overhaul-stories-b.md).

## Goal

Every public page of vyotish.com is presented correctly to search engines and AI assistants,
shares as a rich preview card, is reachable through crawlable HTML links, and can be measured —
without changing what the product does.

## Scope

All frontend. One DB-free story set: no schema change; Hindi DB content stays with the separate
Hindi editorial review (owner-gated, untouched here). Backend untouched (S26 do-not-touch stands).

## Baseline → target

| Area | Baseline 2026-12-15 | Target |
|---|---|---|
| Share cards | `og:image` on 34 pages only; no dimensions, no `twitter:image` | every indexable page: image 1200×630 + width/height/alt + `twitter:image` + `og:locale` |
| Icons | `favicon.svg` only (placeholder P2) | SVG + ICO + apple-touch-icon + 192/512 PNG + web manifest |
| Discover | no `max-image-preview` directive | `max-image-preview:large` on every indexable page |
| Titles | cut mid-word by `shorten()`; 6 short titles (AUD-025) | no mid-word cut, unique, brand suffix kept, ≥ 25 characters |
| Descriptions | pooja = name only; sade-sati cut; 6 Hindi pages in English (AUD-002) | page-specific, 120–160 characters, in the page language |
| Internal links | ~40 bare hrefs per page → 301; 66 cross-sign pair pages (hub already links the 12 same-sign pairs) and 7 posts with no inbound
content link; no HTML sitemap | 0 bare internal hrefs; every sitemap URL linked from an indexable page; `/sitemap/` |
| Index control | `/coming-soon/`, `/gemstones/` indexable + in sitemap (AUD-009); noindex categories in the menu | `noindex, follow`, out of the sitemap, out of the menu |
| Structured data | Organization without `logo`; Article without `@id`; Service without `offers`; 330 city pages WebPage-only (AUD-008) | Organisation referenced by `@id` everywhere, offers on priced services, BreadcrumbList on all content pages |
| Sitemap | `lastmod` on 48 URLs in raw format; includes `/coming-soon/` | `lastmod` only where content really changes, W3C format |
| Feeds | EN-only RSS, unslashed links, no self link | EN + HI feeds with canonical links and `atom:link` |
| robots.txt | 4 lines | explicit allow policy for AI crawlers + sitemap |
| Thin templates | calculators 108–207 words, city pages 63–77 | + 120–250 words of honest explanatory copy |
| Caching | `/turnstile.js` served Pages default `max-age=14400`; no rule for icons/share cards (they don't exist yet); fonts already 1-year `immutable` | icons/OG/favicon 7 days, loader + manifest 1 day; fonts keep their existing rule |
| Monitoring | none repeatable | `bun run check:seo` dist gate + runbook |

## Story index

| Story | Title | Priority | Effort | Depends on |
|---|---|---|---|---|
| [S33](seo-overhaul-stories-a.md#s33) | Internal link hygiene, menu targets, trust copy | P0 | M | — |
| [S34](seo-overhaul-stories-a.md#s34) | Index control and robots.txt | P0 | S | — |
| [S35](seo-overhaul-stories-a.md#s35) | Titles and meta descriptions | P0 | M | — |
| [S36](seo-overhaul-stories-a.md#s36) | Share cards, brand icons, web manifest | P0 | M | — |
| [S37](seo-overhaul-stories-a.md#s37) | Structured data wiring | P1 | L | S36 (default image) |
| [S38](seo-overhaul-stories-b.md#s38) | Sitemap `lastmod` and feeds | P1 | M | S33, S34 |
| [S39](seo-overhaul-stories-b.md#s39) | Internal linking depth and HTML sitemap | P1 | L | S33, S34 |
| [S40](seo-overhaul-stories-b.md#s40) | Content depth on thin templates | P2 | L | — |
| [S41](seo-overhaul-stories-b.md#s41) | Caching headers | P1 | S | S36 |
| [S42](seo-overhaul-stories-b.md#s42) | SEO gate, runbook, owner register | P1 | M | all |

## Owner-gated (recorded in S42 runbook, not done here)

| Item | Why it needs the owner |
|---|---|
| Google Search Console (Domain property, DNS TXT) and Bing Webmaster Tools + IndexNow | needs the owner's Google/Microsoft accounts; DNS record on the apex |
| `sameAs` social profiles, Wikidata item, byline names | business identity — must not be invented |
| Cloudflare AI-bot dashboard setting | edge probes show AI crawlers are allowed today; the toggle is a business choice |
| HSTS `includeSubDomains` / preload | needs a list of every subdomain |
| Google Business Profile | online-only business is not eligible (suspension risk); re-check if a physical address opens |
| Link earning (data assets, digital PR), directories | ongoing marketing work, not code |
| Contact form and public email (AUD-023) | feature work + which mailbox to publish |
| Hindi DB content (AUD-001) and the 6 English-meta pages (AUD-002 root cause) | in flight in the separate Hindi editorial review |
| Lighthouse on production (launch-blocker #10) | owner action already on the list |
| Search Console generative-AI controls; Google "Preferred Sources" in AI Overviews / AI Mode | settings and eligibility inside the owner's Google account; nothing to publish |

Accessibility and mobile have no dedicated story: the baseline measured no defect in either
(axe clean; overlaps fixed in S20). Their acceptance criteria sit inside the stories that touch
markup — S37 (breadcrumb trail), S39 AC6 (tab order), S40 (aria-labels, heading order) — and
mobile field data is owner-gated like the rest of Search Console.

## Decisions taken (owner asleep, delegated)

1. **Reword, do not build a badge system**: "Verified Jyotish scholars" becomes a neutral
   description. No verification process exists, so the claim goes (AUD-024).
2. **Honest `lastmod` only**: date-driven pages get the date their content is keyed to
   (horoscope: day / Monday / month / year; panchang and home: build date); static pages carry none.
3. **Default share image per language, not per page**: one 1200×630 card for EN and one for HI;
   blog posts keep their own hero images.
4. **The icon set is generated from the existing `favicon.svg`**: no brand redesign. P2 stays
   open for the artwork; the missing formats are what this Epic closes.
5. **Web manifest with `display: "standalone"`**: a daily-horoscope site benefits from
   "Add to Home screen"; no service worker is added.
6. **AI crawlers stay allowed** and robots.txt says so. Blocking is the owner's call.
7. **Thin pages get real explanatory copy, not new pages.** No new city or keyword-variant pages.
8. **Fonts keep their existing 1-year `immutable` rule** (review correction — the baseline was
   wrong). A file whose bytes change gets a new name; the same rule covers the new icons.
9. **Un-twinned pages need no hreflang work today** — every indexable page has a twin; only
   `/coming-soon/` is un-twinned and it becomes `noindex` (S34).
10. **Deploy as one frontend release** after all stories pass their gates, so the site never
    carries half of a cross-linked change.

## Modern Web Guidance

Guides selected through the project skill (snapshots in
`_bmad-output/seo-overhaul/guides/`): `html`, `breadcrumbs`, `search-hidden-content`,
`defer-rendering-heavy-content` (considered, not applied — see S39), `install-web-app`,
`optimize-image-priority` (already satisfied), `icons` (covers icon *systems*, not favicons —
not applicable), `performance`, `accessibility`, `navbar`, `menu` (copy-only changes).

No new platform feature is relied on; everything added works in all evergreen browsers.
`content-visibility: auto` was rejected for the link lists because keyboard focus order inside
skipped content cannot be verified cheaply — plain rendering is used instead.

## Definition of done

- All stories ✅ with their acceptance criteria verified on a local build (prerendered pages),
  then on production (every page, including the worker-rendered home, horoscope and panchang
  pages, which are never in `dist/`).
- `bun run lint`, `bun run check`, unit + e2e suites, `bun run build`, `bun run check:seo` green.
- Live re-sweep (`qa/seo-2026-12-15/sweep.mjs`) matches the target column above; diff recorded
  in `qa/seo-2026-12-15/AFTER.md`.
- BMAD code review before every commit; epics.md, placeholders.md, CHANGELOG updated.

## BMAD review (2026-12-15)

Two parallel, read-only reviewers: one on completeness and traceability to the research, one on
feasibility against the actual code.

**Completeness and traceability — 15 findings, all fixed.** S36 AC1/AC2 contradiction; S37 offer
price source; tag archives (chips get `rel="nofollow"`, no chrome link to a `noindex` page); the
S42 runbook must cover every owner-gated row; S42 gate additions (title uniqueness, ≥ 25
characters, brand suffix, no ellipsis, description bounds, `og:locale`, four icon links); S39 AC5
de-vacuumed; `max-image-preview:large`; `WebSite.name` and `Organization.alternateName`; S38
dependencies; hub `lastmod`; the seventh short title; the robots token list; S40 "≥ 120 words";
question-style subheads; a Rich Results Test in the monthly checklist; an accessibility/mobile
note; Google "Preferred Sources" as an owner-gated row.

**Feasibility against the code — 18 findings (two overlapping), all fixed.** Two were blockers:

1. Cache rules written to `public/_headers` never reach production — `scripts/finalize-cloudflare-output.ts`
   regenerates `_headers` on every build. S41 was rescoped to that generator.
2. The baseline line "fonts served `max-age=0`" was wrong: `/fonts/*` already returns a one-year
   `immutable` rule. Baseline row and Decision 8 corrected.

The rest: S33 href inventory, the `withLang` early-return constraint and the suites that assert
bare hrefs; S34 single `/sitemap.xml`; S35 thin-title and calculator-description locations; S36
(`sharp` cannot write ICO); S37 file paths, the `.crumbs` pattern, `price_inr === null`; S38 blog
`publish_at` with no backend change, and the rebuild mechanism; S39 "66 cross-sign pairs" (the hub
already links the 12 same-sign pairs); S40 AUD-011 spot list; S42 `dist/**/index.html` scope with
worker-rendered routes covered by the live sweep.

**Guide check.** Nothing the review added relies on a browser feature: `max-image-preview:large`,
the manifest, cache headers and `rel="nofollow"` are hints that need no fallback.
`content-visibility` stays rejected.

**Verdict: approved for implementation.**
