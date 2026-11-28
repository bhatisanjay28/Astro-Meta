# BLOG-R — Blog redesign per Stitch "Vyotish Blog Redesign" + bilingual blog + admin CMS upgrade (2026-11-28)

**Status:** ✅ SHIPPED & LIVE (2026-11-28). Owner consented → backend `641ce08` (CI Workers deploy
verified live), frontend `1475c02` + redirect-fix `4372003` (CI build → Pages), meta `141ffcc`.
Live-verified: hub (hero/featured/9 cards/22 sidebar links/hi-alternate→hub), EN + HI category
pages (Hindi chrome + Devanagari slug 200), article page (TOC, related, BreadcrumbList JSON-LD,
share row, hero), sitemap (16 EN article rows, 0 HI-article leaks — all HI are drafts, 18 paired
category rows, no fabricated twin alternates on EN-only rows), /blog/page/2/ → 301.

**Full live e2e (2026-11-29, QA_BASE=vyotish.com):** blog-redesign **65/65 PASS** + S24 bilingual
**133/133 PASS** — hub search/load-more, category empty-state copy, article TOC/scroll-spy/share,
sitemap pairing, redirects, mobile 390×844, and the whole site-wide bilingual matrix all verified
against production, not just the local build. Meta submodule pointers bumped (`960eaec`).

**Live redirect bug found & fixed (frontend `4372003`):** the 4 renamed-category rules only
matched bare paths; Cloudflare Pages matches redirect rules EXACTLY, and the old site's canonical
URLs carried trailing slashes (directory output) — so `/blog/category/basics/` 404'd while
`/blog/category/basics` 301'd (`/blog/page/2/` worked only because its splat matches `2/`).
Fix: every category rule now has a bare + slashed variant. (`kundli-science/` briefly returned
200 = stale edge cache of the old page, not a rule.)

QA closeout (2026-11-28): e2e-blog-redesign **65/65**, S24 bilingual **133/133**, dist-sweep **CLEAN**
(837 files), backend tests **635/635**, backend lint+tsc clean, frontend lint+astro-check clean.

Late DB fix (found by e2e): 12 seeded HI posts were PUBLISHED with EMPTY bodies (deviation from the
"never publish empty HI" rule; also leaked into the EN list via the stale prod backend). Fixed live:
flipped to draft, added the 5 missing HI twins (16/16 EN paired, 17 HI drafts, 0 HI published), and
reconciled migration 0022 with a batch-2 append (5 EN + 5 HI, slug-guarded).

BMAD review (fresh-eyes agent, 10 areas): verdict FIX-FIRST → ALL findings fixed & re-verified.
P1s: no-featured listing skipped its 10th post (hub+category now slice PAGE_SIZE when featured is
null); sweep could auto-publish empty EN twins (now skips empty drafts in ANY language);
status-only PUT could publish empty EN posts (content_required 400, HI keeps 422);
create-translation inherited a past publish_at (now NULL — owner sets the date at publish);
featured_image_url attribute-breakout XSS in the mid-article figure (entity-escaped, D13).
P2s also folded in: clear→restore pagination/featured-exclusion reset, JSON `</script>` hardening
on cat-name payloads, sitemap pages through all posts (was capped at 50), dev-local binds 127.0.0.1,
0022 header + belt-and-braces pairing UPDATEs + all HI publish_at NULL (live DB too: 17/17).

**Owner request (verbatim intent, from pasted brief):**
1. Implement the EXISTING Stitch design "Vyotish Blog Redesign" (project `13614832303951214769`) as the
   primary UI/UX reference — do not substitute a new design. Reuse its exact images/visuals.
2. Do NOT touch the mega menu or any non-blog section of the site.
3. New blog structure: listing page (cosmic hero, sticky EN/हिन्दी + 18-category sidebar, search,
   featured card, 3-col grid, empty state, load more), 18 category pages, redesigned article page
   (featured image, headline, category, published-by, date, reading time, intro, dynamic "On This
   Page" from H2/H3 with scroll highlight, content, related articles, existing share row).
4. Bilingual blog: English + Hindi experiences. Hindi articles = DRAFTS with Hindi headline + image
   only (owner writes Hindi bodies later; never auto-translate; never publish empty HI articles).
   EN↔HI articles linked as translation pairs; language switch opens the counterpart article when
   published, honest fallback otherwise.
5. Create actual DB-backed EN articles for every article shown in the Stitch design (original,
   informative, Jyotish-grounded, H1/H2/H3 structured, SEO-safe).
6. Category migration: Astrology Basics→Vedic Astrology Basics, Kundli Science→Kundli & Birth Chart,
   Muhurat Shastra→Muhurat & Auspicious Timing, Panchang Guides→Panchang & Hindu Calendar + 14 new
   categories (18 total). Preserve post IDs, article URLs, content, dates; redirects where slugs change.
7. Admin panel: full blog management without code changes — all new fields, rich-text authoring
   (headings/lists/links/images+alt+captions/blockquotes/tables/dividers, EN+HI Unicode), EN↔HI
   linking + "create Hindi version" flow, publish guard for empty HI bodies, preview in the new
   design, category management (EN/HI names, slugs, descriptions, icons, reorder, enable/disable).
8. SEO: canonicals, hreflang pairs where both languages published, Article + BreadcrumbList JSON-LD,
   sitemap (published only; drafts excluded), alt text, no duplicate URLs.
9. Backend/data integrity first: inspect schema, backup, migrate carefully, reuse existing
   architecture (D12: content lives in DB/API; frontend thin renderer).

**Policy note:** S24 excluded blog from /hi twins ("blog articles stay in original language").
This brief explicitly REVERSES that for the blog: /hi blog listing, category pages and published
article pages are now in scope. i18n twin policy + S24 e2e assertions updated accordingly.

## Design sources (extracted from Stitch)

- Design system "Vyotish Editorial": cosmic-navy `#0B1026` / cosmic-surface `#141B38` /
  celestial-gold `#DDA03E` / on-cosmic `#F4F6FA` / on-cosmic-muted `#C4CCE0` hero tokens;
  site light tokens unchanged (`light-primary #8B2E05`, ivory `#FCFBF8`, outline-variant `#DDD7CA`…);
  Cinzel display/headline, Poppins body/label, Spline Sans Mono for dates/counts; radius 8/12;
  motion 120ms state / 220ms surface-enter.
- Screen (only screen = listing page): hero (bg image `hero_cosmic_jyotish.jpg`, eyebrow
  "Jyotish Knowledge Hub", H1 "Vyotish Blog", tagline, lede) → two-column: sticky left sidebar
  (Language tabs EN/हिन्दी + "All Articles" + 18 category rows with Material icons + counts) →
  right column (search field, heading + count badge, featured card-action = image 5/12 + body 7/12,
  grid of card-elevated: 16:9 thumb, category pill, read time, title, excerpt, date, Read More;
  empty state; pagination summary + Load More). Mobile: compact toggle bar (categories collapsible,
  compact language pill), single-column cards, no horizontal scroll.
- 18 categories from the screen payload (ids/icons EN+HI names) → mapped to DB slugs.
- 11 EN articles shown (10 grid + featured "Saturn Transit in Pisces…", transits) + 6 HI cards
  (kundli/panchang/nakshatra/transits/vedic-basics/rashis) → all become DB records; HI = drafts.
- Article + category page designs are NOT in Stitch (single-screen project) → derived from the same
  design language per the brief's explicit allowance.

## Architecture decisions

1. **DB migration 0021** (Supabase MCP, DDL + data):
   - Backups first: `backup_0021_blog_posts`, `backup_0021_blog_categories` (full copies).
   - `blog_categories` +`icon text`, `slug_hi text unique`, `is_active boolean default true`;
     4 existing rows renamed IN PLACE (IDs preserved → post FKs valid) + 14 inserted, all with
     EN name, HI name, EN slug, Devanagari HI slug, icon, description, display_order 1–18.
   - `blog_posts` +`translation_group_id uuid` (indexed, nullable), `author_name text`,
     `intro_md text`, `is_featured boolean default false`, `reading_minutes_override int`.
     Status stays draft|published|archived — "Scheduled" = draft + future `publish_at` (existing
     convention, sweepDueDrafts promotes). `lang` column already exists.
   - Existing 5 posts: keep slugs/IDs/URLs/dates; assign topical featured images from the design
     set; category_id remap unnecessary (IDs preserved).
   - Seed 11 EN articles (full content_md, excerpt, intro, SEO, alt, is_featured on Saturn piece)
     + 12 HI drafts (headline + image + category + author + date; empty body; translation_group
     shared with EN counterpart; the extra design HI article "27 नक्षत्र…" gets its own draft).
2. **Images:** the 11 Stitch assets are committed to `frontend/public/images/blog/` (versioned,
   cache-friendly, atomic deploys). `featured_image_url` = absolute `https://vyotish.com/images/blog/…`.
   DEVIATION (documented): brief says "existing media system" (Supabase Storage) — no service-role
   upload path exists non-interactively; repo assets keep the media-table `used_in` scan working and
   admin uploads still go to Storage for future images. Thumbnails are 512×286 (Stitch's own export
   resolution) — hero softness masked by the navy gradient overlay per design; flagged in deliverables.
3. **Backend (Hono, PostgREST)**:
   - Public: `lang` filter on posts list + detail; list/detail expose `lang`, `author_name`,
     `is_featured`, `translation_group_id`; categories endpoint exposes `name_hi/slug_hi/icon/
     description/display_order/is_active` (ordered by display_order).
   - Admin posts: accept/validate `author_name`, `intro_md`, `is_featured`,
     `reading_minutes_override`, `translation_group_id`; **publish guard**: lang=hi + published with
     empty content_md → 422 `hindi_body_required`; new `POST /admin/posts/:id/create-translation`
     (creates HI draft inheriting image/category/author/date/group, headline passed in body).
   - Admin taxonomy: icon/slug_hi/is_active on create/update; unicode (Devanagari) slug validation.
   - `slugify()` + slug regexes extended to Unicode letters/digits (Devanagari auto-slugs).
   - `pingFrontendDeployHook()` added to post create/update/delete/restore/bulk + category writes
     (admin edits must re-bake the static site — required for "no code changes" publishing).
   - Tests updated + new (guards, translation endpoint, taxonomy fields, unicode slugs).
4. **Frontend (Astro static)**:
   - `i18n.ts`: blog removed from NO_TWIN_PREFIXES (admin stays); blog pages compute explicit
     counterpart hrefs (category slugs differ per language; article twins only when HI published).
   - New components: `BlogHero`, `BlogSidebar` (lang tabs + categories + counts), `BlogCard`
     (card-elevated), `BlogFeaturedCard` (card-action), empty-state block; client script for
     search filter + load-more + mobile category toggle.
   - Pages: `/blog` (all + featured), `/blog/category/[slug]` ×18 (empty state allowed — pages
     generated for every active category), `/blog/[slug]` redesigned (meta row, intro, sticky TOC
     WITH scroll-spy IntersectionObserver, share row kept, related cards, author block, JSON-LD
     Article+BreadcrumbList extended), `/blog/page/[page]` REMOVED (load-more replaces it;
     _redirects `/blog/page/N` → `/blog`), `/blog/tag/[slug]` untouched functionally.
   - `/hi/blog`, `/hi/blog/category/[slug_hi]`, `/hi/blog/[slug]` (published HI only; drafts 404
     silently = not indexed). Hindi chrome + empty states.
   - `sitemap.xml`: listing pair, article EN↔HI reciprocal alternates when both published, 18 EN +
     18 HI category URLs, drop `/blog/page/N`. hreflang via Base alternates (explicit per page).
   - `public/_redirects`: 4 old category slugs → new; `/blog/page/N` → `/blog` (301).
   - NO changes to header/mega menu/footer or non-blog pages.
5. **Admin UI** (`frontend/src/pages/admin/`): posts/edit gains author, intro, featured checkbox,
   reading-time override, translation panel ("Create Hindi version" / "Open Hindi version", group
   status), RTE toolbar extended (H1–H3, lists, links, images w/ alt+caption, blockquote, table, hr);
   preview restyled to mirror the public article layout; posts list adds lang/featured badges;
   taxonomy gains icon, slug_hi, is_active, reorder, description_hi? (EN description only — HI name
   suffices per brief).

## Out of scope
- Mega menu, header, footer, any non-blog page.
- Translating EN article bodies to HI (owner writes those).
- Blog tags UI redesign (kept functional).
- WYSIWYG contentEditable editor: the existing markdown toolbar + live sanitized preview is kept
  and extended — it already supports every required feature via markdown and reuses the
  `renderArticle()` pipeline + TOC extraction (documented deliverable note).

## Acceptance criteria
1. `/blog` matches the Stitch listing layout on 1280/768/390 widths: hero w/ image, sticky sidebar
   (lang tabs + All Articles + 18 categories w/ icons + counts), search, featured card, 3/2/1-col
   grid, empty state, load-more; no horizontal scroll on mobile.
2. All 18 EN + 18 HI category pages render; empty categories show the professional empty message.
3. Article pages show featured image, headline, category, published-by, date, reading time, intro,
   On This Page (auto from H2/H3, scroll-highlight, smooth scroll, stable anchors, mobile usable),
   content, related articles, share (WhatsApp/X/Telegram/Facebook/copy).
4. Language switching: listing↔listing, category↔category (HI slugs), article↔article when HI
   published; honest fallback otherwise; language preserved while browsing.
5. DB: 18 categories EN+HI, 5 existing posts preserved (IDs/slugs/URLs/dates), 11 EN articles
   published, 12 HI drafts (empty body, not rendered publicly, not in sitemap), no dupes.
6. Old category slugs + /blog/page/N redirect (301); article URLs unchanged.
7. Admin: create/edit EN article with all fields; create HI draft via one action; HI publish blocked
   while body empty; preview mirrors public layout; category CRUD incl. icon/slug_hi/is_active/reorder;
   publishing re-bakes the site (deploy hook).
8. SEO: canonicals, hreflang pairs (both-published pages), Article+Breadcrumb JSON-LD, sitemap
   reciprocity, alt text, drafts unindexed.
9. Backend `bun test` green; frontend lint + `astro check` + build green; new e2e suite green vs
   local build; S24 bilingual suite updated and green; dist-sweep clean.
