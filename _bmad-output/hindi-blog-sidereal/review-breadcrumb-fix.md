# BMAD Code Review — breadcrumb category name fix (ArticlePage)

**Date:** 2026-11-29 · **Reviewer:** QA mindset (manual BMAD process) · **Verdict: APPROVE**

## Change

`frontend/src/components/blog/ArticlePage.astro` — the article page's category
DISPLAY name was hardcoded to `post.category.name` (EN) in three places
(breadcrumb nav, breadcrumb JSON-LD ListItem, `articleSection` JSON-LD), so
Hindi articles showed an English category label while every listing card
already used the edition-correct name via `categoryForLang`. The fix derives
`categoryName = categoryForLang(post.category, lang).name` once and uses it in
all three spots. The breadcrumb LINK is untouched (it already targeted the
`slug_hi` twin).

## Traceability

- Owner-visible bug found during the Hindi-article live verification
  (screenshot: HI article breadcrumb read "Vedic Astrology Basics").
- Consistency requirement from the bilingual redesign: page chrome follows the
  page edition (`categoryForLang` is the established helper — blog-agg.ts:46).

## Findings

| # | Sev | Finding | Resolution |
|---|-----|---------|------------|
| R1 | info | `categoryForLang` takes `BlogCategory`; `post.category` is `BlogTag & {name_hi?, slug_hi?}` — structurally assignable (all BlogCategory extras optional); astro check 0 errors confirms | none needed |
| R2 | info | HI categories missing `name_hi` fall back to EN name — honest fallback, matches card behavior; all 18 live categories have `name_hi` | accepted |
| R3 | info | JSON-LD `articleSection`/ListItem `name` can be null-typed under the `post.category` guard — runtime-guarded by the same condition; astro check passes | accepted |
| R4 | lint | `bun run lint` reports 5 pre-existing warnings in `src/scripts/admin/confirm.ts` (noNonNullAssertion) — NOT introduced by this change, left alone per minimal-change discipline | follow-up, out of scope |

## Gates

- `bun run lint` — exit 0 (5 pre-existing warnings, none from this change)
- `bunx astro check` — 0 errors, 0 warnings (13 pre-existing hints)
- `bun run build` — complete (61s server build)
- Build-verified in dist: HI article breadcrumb/`articleSection` render
  "वैदिक ज्योतिष की मूल बातें"; EN article unchanged ("Vedic Astrology Basics")
- `qa/e2e-blog-redesign.mjs` vs local preview — **65/65 PASS**
- `qa/live-hi-blog-sidereal-verify.mjs` extended (+2 breadcrumb/jsonLd checks
  HI, +1 EN-unchanged check) — re-run vs production after deploy

## Post-deploy verification requirement

Live suite (29 checks) must pass against vyotish.com after the Pages deploy.
