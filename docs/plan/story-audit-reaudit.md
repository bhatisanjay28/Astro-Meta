# Website re-audit follow-up

## BMAD story

A Vyotish visitor can use the audited mobile controls and booking forms,
and a crawler receives consistent metadata and archive directives. A repeat
Panchang request can reuse public results while the rate limit still applies.

Scope comes from the re-audit workbook's Open Findings, Verification, and
Regression Watch tabs. The release follows [D8](../DECISIONS.md) and the
[frontend instructions](../../frontend/AGENTS.md).

Modern Web Guidance 1.0.3 guides applied in this story include
`forms`, `form-factor-adaptation`, `accessibility`, and
`optimize-script-priority`. Keep the native field constraints, focus the first
invalid field, give the listed controls a 44 px touch target, use empty alt
text when a thumbnail duplicates its adjacent link label, and initialize
the newsletter challenge when someone interacts with the form.

## BMAD implementation and review

| Finding | Implementation and review |
| --- | --- |
| VY-010 | Repeat anonymous production homepage GETs showed `vyotish-edge;desc="HIT"` and `Age` even though `CF-Cache-Status` was `DYNAMIC`. Added a successful-fill MISS marker and excluded Access assertions from the Worker HTML cache. Repeat requests to the prerendered About page did not show an observable hit. The Pages asset router served those files directly in local preview. Verified the zone-cache fix in production during the approved release. |
| VY-013 | Dated city Panchang day and month results can use the Cloudflare Workers Cache API. The cache keys include the language and engine version, and credentials, implicit dates, and non-200 responses skip the shared cache. The calculation binding still runs on hits and advertises its configured limits. Local Wrangler returned MISS then HIT for dated daily and monthly results. The API regression test covers CORS on a hit, Hindi isolation, credential bypass and 429 with Retry-After. |
| VY-021 | Page titles retain one trailing brand suffix and fit 60 characters. Descriptions fit 160 characters. Metadata uses the same values in search and social tags. |
| VY-022 | The seven published Hindi editions initially held highlights only. Translated all seven English source articles into Hindi, preserving their existing Hindi titles, highlights and translation groups. The public API returns all seven complete bodies and their published English siblings. |
| VY-023 | Public tag archives render `noindex, follow` and are absent from the sitemap. Category indexing keeps its existing checks. |
| VY-024 | Placeholder alt text is cleared in the rendering pipeline. Editorial descriptions are retained and the same thumbnail appears at most once on each tag archive. |
| VY-025 | Home and standalone booking forms check the 7–15 digit phone rule and independently flag an invalid optional email. Chromium blocked a five-digit phone and invalid email on the English and Hindi home and profile forms. A valid formatted phone made one request to the browser fixture. |
| VY-034 | The desktop preview made no Turnstile vendor request on initial homepage load. The vendor script was requested once on newsletter focus with a test widget. |
| VY-036 | Chromium measured 44 px targets for both Panchang date buttons, a Pooja booking button, the utility language link, and the specialization select at 360 and 390 px. The English and Hindi mobile layouts fit the viewport. |

The final build emitted 769 sitemap URLs. The 623 prerendered sitemap pages
checked had unique titles, no repeated brand suffixes, and search metadata
within the audited limits. The build, Astro check, and 721 backend tests passed.

## Production release and verification

On 3 December 2026 the owner approved the release. Astro-Backend `f5aeca1`
and Astro-Frontend `6770c67` went live. Repeat Panchang day and month requests
returned MISS then HIT and advertised 60 requests per 60 seconds. Both named
tag archives responded with `noindex, follow` and the sitemap contained no tags.
The About title rendered as `About Vyotish`. The unauthenticated admin login
still redirected to Cloudflare Access with private, no-store headers.

VY-010 now uses paired zone Cache Rules for public prerendered pages on the
apex hostname. The second rule explicitly bypasses queries, cookies,
Authorization, and Access assertions. Edge TTL uses explicit origin cache
headers and skips 300–599 responses. Browser TTL respects the origin.
The allowlist excludes admin, API, date-sensitive rendered pages and legacy
blog redirects. English and Hindi About, city Panchang, and Blog served
`CF-Cache-Status: HIT` with `Age`. The sampled Authorization, cookie, query,
and dynamic requests bypassed that cache.

The Hindi article bodies are versioned in Astro-Backend `2b85e76`. The PostgreSQL
fixture verified that the migration fills eligible empty bodies, preserves
existing text, and can run twice safely. The one-time GitHub publication used
the production CMS connection and verified all seven existing rows in place.
The production Pages rebuild from `a27cf82` deployed the same reviewed
frontend tree. After targeted cache invalidation, all 14 English and Hindi
article URLs returned 200 with self-canonicals, reciprocal `en` and `hi`
alternates, and `x-default`. The production sitemap had the same alternates
for all seven pairs, 776 URLs total, and zero tag archives.

Cloudflare Pages zone caching is independent of Pages asset invalidation,
so purge the affected route URLs after the new deployment serves current HTML at the
production hostname. Test a query-bypassed request first so the edge can
refill from the current version.

References
[Cloudflare Pages asset serving](https://developers.cloudflare.com/pages/configuration/serving-pages/)
and [Cache Rules settings](https://developers.cloudflare.com/cache/how-to/cache-rules/settings/).
