# Research 02 — On-Page & Content SEO

Research agent report, captured 2026-12-15. Labels: [Google-confirmed] / [consensus] / [speculative].

## 1. What changed recently (last 12–18 months)

- **Aug 26 – Sep 21, 2025**: Google spam update (27 days).
- **Dec 11 – Dec 29, 2025**: December 2025 broad core update — heavy volatility, rewards demonstrated quality.
- **Jan 21, 2025 (background)**: Site reputation abuse policy clarified — applies only to non-editorial third-party content.
- **Feb 5, 2026**: Discover core update — horoscope/astrology is a classic Discover vertical.
- **Apr 13, 2026**: New spam policy for "back button hijacking".
- **May 7–8, 2026**: FAQ rich results fully removed from Google Search. FAQPage markup itself is not deprecated.
- **May 15, 2026**: Google published a guide on optimizing for generative AI features, mythbusting "AEO/GEO" jargon and stressing **non-commodity content**.
- **May 21 – Jun 2, 2026 core update; Jun 24–26, Aug 18–21, and Sep 24, 2026 spam updates**: the **August 2026 spam update explicitly targeted scaled content abuse, thin affiliates, doorway abuse, and programmatic/AI-generated content**; case studies show entire domains losing 200K+ queries when programmatic templates were filled with AI text and no added value.
- **Aug 28, 2026**: Site reputation abuse policy adjusted for EEA enforcement.
- **Jun 15, 2026**: Google formally stated **llms.txt files aren't needed for Search**.
- **Nov 24, 2026**: Google added a formal "ranking" documentation section. **Dec 1–2, 2026**: Search Console generative-AI reporting launched; "AI features and your website" doc consolidated.
- **Apr 20, 2026**: Snippet doc gained "read more" deep-link guidance — sections must be **visible in HTML** (not behind tabs/expanders) to be link targets.
- **Background**: March 2024 core update folded the Helpful Content System into core ranking; same release introduced the **scaled content abuse**, **site reputation abuse**, and **expired domain abuse** policies. Still the operative framework.

## 2. Best-practice checklist

1. **Give every programmatic page unique, user-first value.** The Aug 2026 spam update hit sites whose template pages differed only by word swaps; scaled-content and doorway-abuse policies ban pages made "for the primary purpose of manipulating rankings". Each pair page needs pair-specific data, unique prose (not one sentence swapped), real user questions, ideally unique computed output. Audit: sample 20 templates — if 80% of the text is identical, that set is at risk. [Google-confirmed]
2. **Build E-E-A-T around astrology's trust problem.** Google's Quality Rater Guidelines list astrology among "harmless entertainment/knowledge" — **not inherently YMYL** — but pages making factual claims about money, health, or major life decisions get YMYL standards. Paid consultations ("will I get married in 2027?") cross that line. Use bylines with real credentials, editorial policy, disclaimers, About/Contact pages. [Google-confirmed framework; astrology application consensus]
3. **Never fabricate authors.** Google treats fake names, AI headshots, and false credentials as deception. Named writers with genuine background; if AI assists drafting, disclose it. [Google-confirmed]
4. **Template titles that are unique per page and self-sufficient.** Google rewrites titles it sees as half-empty, obsolete, micro-boilerplate, or duplicating the site name. Front-load the distinguishing part; vary titles meaningfully across the 78 pairs; use WebSite structured data so Google shows the site name separately; keep dates out of evergreen titles but current in daily horoscope titles. [Google-confirmed; ~50–60 character working limit is consensus, unverified for 2026]
5. **Treat meta descriptions as programmatic, page-specific pitches.** Programmatic generation is "appropriate and encouraged" — but generic duplicated descriptions won't be shown. Build descriptions from page data; write unique descriptions for homepage and top pages first. [Google-confirmed]
6. **Map keyword research to intent and language variant, especially for Hindi.** Google decides language from visible content; a Hindi page needs a Devanagari title, not transliteration. Research both Devanagari and romanized/Hinglish variants; avoid mixed-script boilerplate. [Google-confirmed for script matching; Hinglish volume guidance consensus/unverified]
7. **Make internal linking structural, not decorative.** Descriptive anchors; hub-and-spoke clusters (sign hubs → pair pages → horoscope → gemstone → calculator); contextual in-body links between related pair pages; every page reachable in ≤3–4 clicks; breadcrumbs; related-content modules must render real `<a href>` at build time and vary by page. [Google-confirmed on anchors; cluster strategy consensus]
8. **Optimize for snippets/PAA/AI Overviews with visible, concise answers.** FAQ rich results are gone but PAA and AI Overviews still extract answer-shaped passages. Short definitive answers under question-style subheads, visible in HTML. [Google-confirmed on visibility; AI Overview behaviour consensus]
9. **Keep freshness signals honest on date-driven pages.** Obsolete dates are a title-rewrite trigger. Update visible "last updated" only when content actually changed; daily cron should regenerate date, title, and body atomically. [Google-confirmed]
10. **Prune as a last resort, after improving.** Consolidate near-identical drafts rather than noindexing everything. [Google-confirmed]
11. **Tabs/accordions are allowed** (indexed) but won't generate "read more" deep links. Put primary content in the visible flow. [Google-confirmed]
12. **Image on-page basics.** Alt text is the most important image metadata; meaningful filenames; localized filenames for /hi/. [Google-confirmed]
13. **Page experience is a tiebreaker.** Fix CWV where cheap; don't sacrifice content work for tool-score vanity. [Google-confirmed]

## 3. Stack-specific guidance (Astro 5 / Cloudflare / API-driven / EN+HI)

- Render titles, descriptions, H1s, and hreflang in the prerendered HTML.
- **Validate templated title/meta length at build time**; when the API returns empty fields, ship a deterministic fallback template rather than an empty `<title>`.
- Per-locale title/site-name templates: `/hi/` titles must be Devanagari; `WebSite` structured data with the Hindi site name and `inLanguage` on articles.
- Daily cron rebuilds: keep horoscope URLs stable; rewrite only date-dependent fields.
- Related-content and cluster links must be server-rendered anchors computed at build from Supabase content.
- No IP-based language redirects.

## 4. Myths, outdated advice, and pitfalls

- "60 characters is a hard limit" — truncation is by device width, cosmetic. [Google-confirmed]
- "Google appends your site name to titles" — site names come from structured data and Google may remove the duplicate. [Google-confirmed]
- "Google doesn't index accordion/tab content" — false. [Google-confirmed]
- "AI content is banned" — *scaled* AI content with no added value is. [Google-confirmed]
- "Word counts / exact-match anchors / one-H1 rules" — not ranking requirements. [consensus]
- "FAQ schema is useless since May 2026" — the rich result is gone; markup may still feed AI features; low-risk to keep. [consensus, partially speculative]
- "Page experience (CWV) is a major ranking lever" — tiebreaker. [Google-confirmed]
- **Pitfall for this site**: doorway-style city/region pages or "calculator in {sign}" variants that funnel to the same tool would trip the doorway policy. [Google-confirmed]

## 5. Open questions or conflicting guidance

- Current title-rewrite rate and the 580 px figure are pre-2025 and unverified.
- PAA's future is unsettled.
- Devanagari vs Hinglish query mix for astrology — validate with India-filtered Keyword Planner/Trends.
- How Google treats daily-refreshed per-sign horoscope pages at scale — no explicit policy; risk assessment inferential. [speculative]
- Whether the Feb 2026 Discover core-style update changed astrology-vertical treatment is undocumented.

## 6. Sources

- https://developers.google.com/search/docs/appearance/title-link
- https://developers.google.com/search/updates
- https://developers.google.com/search/docs/essentials/spam-policies
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- https://developers.google.com/search/docs/appearance/snippet
- https://developers.google.com/search/docs/ranking/core-updates
- https://developers.google.com/search/docs/appearance/page-experience
- https://developers.google.com/search/docs/appearance/google-images
- https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://www.searchenginejournal.com/google-algorithm-history
- https://www.gsqi.com/marketing-blog/august-2026-google-spam-update-case-studies
- https://www.seranking.com/blog/google-core-update-march-2026-vs-december-2025
- https://guidelines.raterhub.com/searchqualityevaluatorguidelines.pdf
- https://www.seroundtable.com/google-drops-faq-rich-results-41298.html
- https://blog.on-page.ai/august-2026-spam-update
