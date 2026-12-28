# Gochar final usability release

Owner-approved final usability improvements for the 2027 and 2028 Planetary Transit Centre in English and Hindi.

## Scope

- Shared anchored month filters and in-place progressive enhancement in all page classes.
- Scope-aware calendar feeds, downloadable A4 PDFs and clean print view, using existing published data.
- Compact Saturn phase cards, per-planet Moon-sign guidance and remembered device-local Moon sign.
- Date-derived bilingual metadata, 98 original share images, 96 scope-specific PDFs, archive navigation, responsive timelines and accessibility.
- Compact public page projections ensure the Gochar Worker remains within the current resource limits. Existing snapshot revisions and date data are preserved.
- The existing generation/watchdog monitors asset-manifest completeness and published revision changes; it triggers the existing Pages hook with bounded retries. This requires no new paid service or database migration.

## Verification

- Backend calendar and projection contract tests, isolated PostgreSQL workflow and 164 API checks; frontend 8 scope/filter/metadata tests.
- Independent calendar parser verified 40 combinations of scopes, years, languages and categories, with matching counts and unique event IDs. Native imports into personal calendar accounts were unavailable.
- All 96 generated PDFs verified as A4, representative Hindi and English visual inspection completed. 98 indexable preview page and 194 static asset checks returned valid unique metadata and successful file responses.
- Public working preview verified after resolving Chromium single-process generation and Worker rendering limits. No source astronomy or interpretation data changes.

Backend main currently pinned to 45c9339c983ac6254b40264278a206944bd2fba7 (PRs 5–8).

Frontend main beb310a349c2a69ce29631e28a9a5c2f38e52a72 (PR 3). Production Pages deployment 21eb2273-13f6-4e0c-bdb7-bc1d635db847. The reviewed preview is https://729cb632.vyotish.pages.dev/gochar/2027/. Worker version 6c4fd7ad-2593-44c1-afd8-f79f255d09b5. The production release on 28 December 2026 passed 98 live indexable page/194 generated asset checks, 20 live print-scope checks, and bilingual remembered-sign, same-document month interaction, same-domain calendar and Saturn toggle checks. Targeted cache purge covered 107 URLs. Vastu routes remain available. Native Gochar scheduled generation and hourly watchdog previously observed successful.
