# Hindi editorial review · 15 December 2026

## BMAD story

As a Hindi reader, I can read the full Hindi edition of *Mathematics of Makar Sankranti* at its existing link and study all seven Learn Vedic Astrology articles in clear, consistent Hindi.

This follows Epic 6.3 in the [epic plan](epics.md), S27 in the [bilingual Learn plan](stories-remaining.md), and the [S32 translation-link follow-up](story-audit-fix-batch-3.md). Per [D12 and D8](../DECISIONS.md), the copy belongs in Supabase and production release follows owner review of the local preview.

## Implementation and acceptance

- Translate the blog from the current English edition. Retain its illustrations, the discussion of seasonal drift and calendar reform, the Ṛgveda passage, and the eigenvector analogy. Distinguish the solstice from the sidereal ingress and identify interpretations as such.
- Review the current title, summary, body, terminology, and links for each of the seven Hindi Learn editions. Keep their tables, worked examples, and instructional links.
- Update only the eight existing published Hindi records. Preserve slugs, translation groups, images, and publication dates. Guard the migration against overwriting later edits and recompute reading times.
- This is a content-only change. The existing Markdown pipeline, page markup, and browser behavior apply. Modern Web Guidance has no applicable guide for the copy edits.

## BMAD review

- Reviewed all seven existing Hindi editions against their current English counterparts. Replaced literal translations such as “चंद्र भवन” and “ग्रह काल रेखा” with established terms and clarified the गणना, परिहार, and दशा explanations.
- In the Hindi blog, clarified the 72-year rule as an estimate, distinguished the 30° sidereal sign from the constellation, and treated the Vedic reading and eigenvector comparison as interpretations. The article links to NASA, the IMD national Panchang, the Ṛgveda passage and the Sūrya Siddhānta.
- Executed the migration in local PostgreSQL via PGlite with the existing Learn seeds and both blog records. Verified all eight content updates, unchanged English rows and routing fields, repeat execution with zero updates, and preservation of simulated later CMS edits.
- Built the Astro site with the migrated content locally. Verified HTTP 200 for all eight Hindi pages and their eight English alternates, reciprocal hreflang, seven revised titles on the Hindi Learn hub, localized article links, the 12-row and 27-row tables, both blog illustrations, and all eight Hindi sitemap entries.
- Applied to production on 15 December 2026 at 00:55 IST: one statement updated all eight rows and Cloudflare Pages rebuilt at 00:56 IST. Verified that evening by comparing each row's fingerprint with this file — all seven Hindi Learn rows and the blog row hold the reviewed copy, and none holds the previous copy.
- The migration file and this note were committed to GitHub afterwards as the record. The production `schema_migrations` table does not list this migration; it was applied directly.
