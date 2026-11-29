# Hindi Blog Conversion — Sidereal vs Tropical (Ayanamsha) — 2026-11-29

**Status:** ✅ SHIPPED & LIVE (DB-only change; no code commits, no push)
**Owner brief:** convert [EN article](https://vyotish.com/blog/sidereal-vs-tropical-zodiac-why-ayanamsha-matters/) to Hindi using the attached `Sidereal_Hindi_Blog.docx` VERBATIM (no self-translation), same image as EN, surfaced through the pre-mapped Hindi link in the vedic-astrology-basics category.

## Result

- **Hindi article LIVE:** https://vyotish.com/hi/blog/चल-और-निरयण-राशि-ज्योतिष-में-अयनांश-क्यों-मायने-रखता-है/
- EN article now shows the **"इसमें भी हिन्दी"** sibling switch (API `translations`, wired via shared `translation_group_id` df0ffe4c…); HI article switches back to EN.
- HI blog hub, HI category twin `वैदिक-ज्योतिष-की-मूल-बातें`, and sitemap all list it (reciprocal hreflang alternates).

## Architecture discovery (blog-redesign shipped this; nothing new to build)

- Bilingual articles = **separate rows** in `blog_posts` (`lang` + `translation_group_id`), NOT `_hi` columns (those exist only on other content tables).
- The HI draft row `0af08f40` was pre-seeded by the blog-redesign session (title + Devanagari slug + featured image already set; content empty, `status='draft'`) — the owner's "corresponding draft is present".
- Everything downstream activates on `status='published'`: `/hi/blog/[slug]` static path, sibling `translations`, sitemap pairing, hub/category listings, related posts.

## Content pipeline (verbatim guarantee)

`prep-sidereal-hi.mjs` (in this folder) transforms the pandoc DOCX extraction:
1. Hard-wrapped lines joined (whitespace-collapse only — pandoc wraps at word boundaries)
2. "Top of Form"/"Bottom of Form" Word artifacts dropped
3. DOCX equation (pandoc LaTeX `\[\text{…}\]`) → plain-text formula line `निरयन देशांतर = सायन देशांतर − अयनांश` — the renderer is plain remark/GFM (no math), and the EN article stores its formula the same way
4. Whole-paragraph bold section labels → `##`/`###` headings (structure only; feeds the auto-TOC — EN article stores sections identically); inline bold passes through
5. EN article's image embedded mid-article at the same structural spot (end of the ayanamsha-schools section) + hero via `featured_image_url` (already on the row)
6. **Verbatim assertion**: every output paragraph must equal a source paragraph (bold/headings stripped) — enforced in-script

Fields written to the HI row: `content_md` (8301 chars), `intro_md` (279), `excerpt` (207, = intro's first sentence verbatim), `reading_minutes` 8 (≈1532 words / 200 wpm, EN convention), `seo_title`/`seo_description` → **NULL** (they were EN copies; NULL surfaces the Hindi title/excerpt fallbacks instead), `status='published'`, `publish_at=now()`.

**Checksums (DB RETURNING md5 == local file md5):** content `e1fce2fc…`, intro `6d9edc91…`, excerpt `00e7e48c…` — transcription fidelity proven, not assumed.

## Publish mechanics (DB change → static site)

Site is statically baked from the API, so the DB write needed a re-bake: CF Pages **deployment retry** (`POST …/deployments/{latest}/retry`, deployment 400a8829) re-ran the build for the SAME commit (4372003) with fresh API content. Deploy SUCCESS 08:51:51 UTC.

## Verification — qa/live-hi-blog-sidereal-verify.mjs — ALL PASS (27/27 pre-fix, 29/29 post-fix)

- HI page: lang=hi, Hindi h1, category link, image ×2 (hero + figure, fully loaded), formula as text (no raw TeX), no Word artifacts, TOC 14 entries, reading time renders 8 (not null), hreflang en
- Sibling switches both directions (EN ↔ HI, exact slugs)
- HI category page + hub + sitemap list it; EN sitemap entry carries hi alternate
- Browser pass: cross-switch click-through both ways, screenshots in this folder

## Notes / follow-ups

- ~~Breadcrumb on the HI article renders the category NAME in EN~~ — **FIXED** (owner consent "do it"): frontend `643b262` derives `categoryName = categoryForLang(post.category, lang).name` and uses it in the breadcrumb nav, breadcrumb JSON-LD ListItem, and `articleSection`. CI success + Pages deploy SUCCESS (e9ec1655); live suite extended to 29 checks — HI breadcrumb/jsonLd show "वैदिक ज्योतिष की मूल बातें", EN article unchanged ("Vedic Astrology Basics") — ALL PASS vs vyotish.com. Review: `review-breadcrumb-fix.md` (APPROVE).
- No DB/other code commits were made for the conversion itself; meta-repo QA artifacts (this folder + `qa/live-hi-blog-sidereal-verify.mjs`) pushed with consent (ce7edfd + the breadcrumb-fix housekeeping commit).
- The remaining 11 seeded HI drafts still have empty content — same pipeline can fill them when the owner supplies DOCX content.
