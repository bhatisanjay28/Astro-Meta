# BMAD story · Admin blog search and categories

Editors can type and edit a multi-word title search at their own pace, and choose a category when creating or editing an article.

## Acceptance criteria

- Debounced search preserves the input, caret, and composition. A new query starts on page one, and stale responses cannot replace a newer result.
- English and Hindi title terms reach the database intact. Every search term must match the title, with status, language, and Trash filters still available.
- New and existing posts use the admin category list. Existing selections survive a failed lookup, and the editor distinguishes a load failure from an empty category list.
- The admin routes pass browser tests with mocked API calls and backend request tests.

## Pre-implementation review

The list copies its trimmed request value back into the active field. That removes a space while an editor pauses between words. The backend also encodes the search text before handing it to the URL serializer. The editor loads taxonomy only after looking up a post ID, which skips the request for new posts.

Modern Web Guidance `forms`, `accessibility`, and `ime-safe-enter-submit` inform the native search and select controls, stable focus during results updates, composition-aware debouncing, and status announcements. The implementation uses existing browser APIs and the project's authenticated API.

## Review and verification

- Built Cloudflare Pages preview passed 44 Chromium checks with mocked admin API calls, including paused multi-word entry, caret position, Hindi composition, request ordering, pagination reset, and existing Trash and bulk actions.
- At a mobile viewport, the browser test selected and saved a category on a new post, reopened the saved selection, and preserved it during a failed category lookup and retry.
- The Hindi publishing warning appears only for a Hindi post set to publish with an empty body.
- Backend passed 639 tests, type checking, and linting. A weekly horoscope test fixture now derives the previous Monday so it keeps exercising the intended stale-response path on Tuesdays.
- Astro check and the frontend build passed. The live database had 18 active blog categories at review time.

## Production rollout · 2026-12-01

- The owner approved the preview. Astro-Backend deployed commit `85b9150` through the [backend workflow](https://github.com/bhatisanjay28/Astro-Backend/actions/runs/46587099014). Cloudflare Pages promoted Astro-Frontend commit `e28b647` to production.
- All 44 browser checks passed again on Vyotish with mocked admin API calls. The live admin API returned HTTP 401 for an unauthenticated search.
