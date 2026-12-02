# Website audit remediation

## BMAD story

As a Vyotish visitor, I can submit a complete form on the first attempt, read
consistent results, and load fast, discoverable pages. As an operator, I can
protect public APIs and administrative entry points while preserving existing
editor workflows.

The 25 rows on the Issue Register tab define Phase 1. The separate Phase 2
workbook contains 12 deferred rows. VY-008 appears in the reports alone.
See [project decisions](../DECISIONS.md), the [epic plan](epics.md), and
[frontend instructions](../../frontend/AGENTS.md).

| Story | Register IDs | Acceptance checks |
| --- | --- | --- |
| Form and result reliability | VY-001, 002, 014, 025, 031, 032 | One submit during pending place resolution, inline phone guidance and focus, current dasha and local dates, consistent Manglik status and selected-city labels. |
| Panchang and horoscope | VY-012, 020, 028, 033 | One monthly request, distinct domain explanations when supported by stored inputs, transparent review status, and date-qualified moon events. |
| Crawl and discovery | VY-006, 007, 015, 023 | Canonicals and alternates agree with sitemap, links reach published routes, thin archives are excluded, and markup represents visible page content. |
| Performance and presentation | VY-005, 009, 010, 011, 034, 035, 036 | Prioritized responsive hero, reduced icon transfer, current footer year, correctly scoped cache policy, clean homepage console, and usable mobile controls. |
| Security | VY-004, 013, 026, 027 | Browser response headers, rate controls, restricted admin entry, and CORS appropriate to public and authenticated routes. |

Modern Web Guidance for this story includes `forms`, `accessible-error-announcement`,
`optimize-image-priority`, `form-factor-adaptation`, `security`, and `icons`.
Keep standard form submission and visible live feedback, use native responsive
image fallbacks, preserve keyboard access and accessible names, and validate
script compatibility before enforcing restrictive script policies.

## BMAD review

Reviewed locally on 2 December 2026. The two HTML report parts, full HTML
report, Markdown summary and screenshot supplied reproduction context. The
main workbook controlled scope.

| Register ID | Implementation and verification |
| --- | --- |
| VY-001 | Forms queue one submit while selected coordinates resolve. Mobile Chrome delayed the resolver and observed one Kundli request after one tap. |
| VY-002, VY-031 | Kundli and homepage summaries use the backend's current Vimshottari period. Delhi's 1 January 1990 chart showed Saturn as current and Mars at birth. Dates rendered with a named month in the chart's timezone. |
| VY-004 | Pages and Worker HTML serve security headers. Each HTML document has a script policy with hashes. Preview rendered EN and HI homepages, tools, blog media and local admin login with an empty browser error console. Real Turnstile and consented analytics still need the deployment environment. |
| VY-005 | The build created AVIF and WebP variants for 14 blog images, including three public Storage originals. The audited mobile article selected a 20,835-byte AVIF and prioritized its one hero. One local Chrome run at 1.6 Mbps and 150 ms latency measured 836 ms LCP. |
| VY-006 | All 771 sitemap URLs returned HTTP 200 in preview. All 625 prerendered entries matched their canonical tags. Preview returned 301 for sampled extensionless aliases including `/hi`, `/kundli`, an article and a horoscope detail. The follow-up verified 301 for the extensionless, `.html`, and `index.html` variants of five representative routes. |
| VY-007, VY-023 | Sitemap and tag generation use published post counts, and thin archives have noindex. Hindi article links resolve against the published editions and root-relative tool paths. The preview crawl also passed for 53 linked URLs outside the sitemap. CI verifies sitemap output and a weekly job checks HTTP status and links. |
| VY-009 | Both homepages showed © 2026 in the Pages Worker preview. |
| VY-010 | Static public HTML has a shared-cache policy. The Worker can cache successful fresh homepage and horoscope HTML by path, with cookies, authorization and query variants outside the cache. Production cache hits and latency still need measurement. |
| VY-011, VY-035 | The normal icon face dropped from 1,144,228 to 101,028 bytes and uses swap. Hash-named assets receive immutable caching and HTML declares UTF-8. The shared icon face loaded without OTS warnings in Chrome. The full font is available for CMS icons missing from the subset. |
| VY-012 | The month grid makes one request. The first tithi and nakshatra for Delhi on 2 December matched the daily endpoint, and the calendar displayed all 31 days. |
| VY-013, VY-027 | The calculation binding uses a 60-per-minute per-IP and per-path policy. The rejection contract returned 429 with Retry-After in tests. Public CORS preflights advertise GET, POST and OPTIONS. The existing authenticated admin methods and explicit local Bun opt-in have contract coverage. City Panchang GETs advertise cache lifetimes. |
| VY-014 | Cancellation is computed only for a dosha placement. Tests cover eligible signs both with and without placements. The result distinguishes active dosha, cancellation and absence. |
| VY-015 | Templates include WebPage, ProfilePage with Person, and Service markup alongside the existing Article and visible FAQ markup. Brand entity enrichment tracked separately in VY-037 is in Phase 2. |
| VY-020 | Generated horoscope payloads attribute each domain rating to a weighted transit. The UI shows the money rating independently within the combined card. Existing rows can continue to render until new payloads publish. |
| VY-025 | Booking forms report phone errors inline and accept 7–15 digits with visual separators. Chrome refused five digits and focused the phone field. Backend request validation applies the same rule. |
| VY-026 | Admin HTML ships inside the Worker so it cannot be served from the asset directory. Preview returned 403 for a public-host request without an Access assertion and 200 with private/no-store on loopback. The API root returns version only. |
| VY-028, VY-033 | Panchang describes the calculation and its pending review in both languages. Delhi's moonrise rendered `01:36 (next day)` on 2 December, with available moon events ordered by timestamp. |
| VY-032 | Muhurat and transit submissions capture the selected city label for their results and keep the timezone separately. |
| VY-034 | The audit's console messages did not reproduce on the live homepage or local EN and HI preview in mobile Chrome. No site logger matched the reported messages. |
| VY-036 | The shared date/time controls and horoscope filters have 44 px touch targets. Chrome checked date/time target dimensions at a 320 px viewport and homepage width at 390 px. |

### Local release follow-up

Frontend lint, Astro type checking, and the production build passed. The
Pages preview verified all 15 sampled redirects with query strings preserved.
The generated Pages rules fit Cloudflare's limits. The city index aliases use
two path patterns, and the Worker handles legacy aliases on request-time pages.
[Cloudflare Pages redirect limits](https://developers.cloudflare.com/pages/configuration/redirects/)

Panchang alternate links preserve the selected place query. Modern Web
Guidance's `dialog` guide informed the admin confirmation's accessible name
and description. Chrome verified required-text confirmation, Escape
cancellation, and focus return. A local Access signing fixture verified that
the Worker admits the expected application audience and rejects missing
assertions or another audience.

The request-time routes now set cache headers before rendering their page
components. With a local API fixture, both languages advertised the 60-second
shared cache policy on GET and HEAD for fresh homepage and horoscope content.
Stale or sample readings, query variants, and requests with cookies returned
`no-store`. Edge cache hits remain a production check.

## Release procedure and production review

D8 applies. Stage the backend and frontend together so the first frontend
release has the current-dasha field and monthly Panchang endpoint available.
Use the frontend's `bun run build` so its Pages output includes generated
image variants, CSP and the private admin shell.

Configure a Cloudflare Access self-hosted application for the production admin
routes, including the bare path and subpaths, with the approved staff identities.
Set `CF_ACCESS_TEAM_DOMAIN` to the HTTPS team domain and `CF_ACCESS_ADMIN_AUD`
to that application's audience in the Pages environment. The Worker validates
the Access assertion and fails closed on public hosts without a valid assertion.
Verify an authorized editor can reach the sign-in page and complete Turnstile
before promotion. [Cloudflare Access application](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/)
[Access JWT validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/)

After owner approval, verify production sitemap and redirect responses, cache
hits from public routes, and throttled mobile blog LCP. Verify or enable Tiered
Cache in the zone if it is part of the rollout. Publish new horoscope payloads
through the existing publishing workflow so the rating explanations reach
existing pages.

### Production verification

The owner approved production deployment after verifying Cloudflare Access
sign-in. Zero Trust is active for the two existing admin identities, using
email PINs. The Pages runtime bindings match the Access application. The
primary admin URL challenges anonymous requests, and the direct Pages host
returns 403. The owner confirmed that the deployed admin login and Turnstile
loaded after Access sign-in. The live booking form also loaded the Turnstile
loader and challenge with no JavaScript errors. No booking was submitted.

The backend audit commit `ca83196` was deployed and verified before the
frontend. The production API returned 31 Panchang dates for December 2026,
Saturn as the current Mahadasha for the audit chart, and the intended CORS
preflight. The publisher wrote 336 horoscope rows with zero violations.
The live Aries daily forecast included six area-rating explanations.

The first frontend rollout produced HTTP 500 on cache-eligible dynamic
requests. Pages was rolled back, then the recovery commit `61d82e7` restored
the release with cache lookup and write guarded against platform errors.
The public runtime served both homepages and the sampled horoscope route
with HTTP 200 and confirmed edge cache hits. Query variants stayed
`no-store`. Both Tiered Cache and Smart Tiered Cache are enabled for the zone.
A Chrome run on the live article at 1.6 Mbps with 150 ms latency recorded
3.23 seconds LCP and a single 20,576-byte AVIF hero.

Mobile Chrome against production delayed New Delhi coordinates, observed
one Kundli submit on one tap, and displayed Saturn and the named birth date.
Delhi Panchang rendered the next-day moonrise and all 31 grid days after one
monthly request. Separate preview checks confirmed that Muhurat and transits
show London and its timezone independently.

The crawl treats Cloudflare's encoded email links as browser-handled email
links. Cloudflare continues to decode those links for users. The change
affects the scheduled crawler and did not trigger a Pages deployment.
[Cloudflare email obfuscation](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/)
The production crawl checked 771 sitemap URLs and 64 additional links.
The Hindi astrology hub timed out during the batch. Two direct retries
returned HTTP 200, and all seven links on that page beyond the sitemap
passed. The sampled production redirects returned permanent redirects and
preserved their query strings. The live Worker reports its calculation rate
limit binding, and the final backend test run passed 707 tests.