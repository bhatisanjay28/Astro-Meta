# Searchable Puja booking · Story 5.3 follow-up

## Acceptance

- The Poojan hub opens with no Puja selected. Opening the field shows the public catalogue, and typing filters it.
- A puja detail page starts with that puja selected and offers the same catalogue for changes. The booking request uses the chosen puja's slug.
- Both flows work on the English and Hindi routes with pointer, touch and keyboard input. Consultation bookings keep their existing topic field.

## Implementation plan

Follow [Astro-Frontend's instructions](../../frontend/AGENTS.md) and Modern Web Guidance 1.0.3 guides `forms`, `accessibility` and `select-menu-interaction`, with the [WAI-ARIA editable combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) for the search interaction. Use the existing API-backed catalogue for both routes. Render a native select as the fallback and enhance it with a labeled text input, a height-limited list in the normal layout, and keyboard navigation. Use the existing booking validator for unmatched search text and preserve the form's existing ability to send a general enquiry with the field blank.

## Review

- Chrome verified the English desktop and Hindi mobile hubs and detail pages. The checks covered the full catalogue, filtering, arrow-key and Enter selection, touch selection, Escape, unmatched text validation, and the native select fallback.
- Intercepted booking requests confirmed the chosen slug from the hub and both the original and replacement slugs from detail pages. Successful requests reset the picker to the page's initial value. The booking phone regression suite also passed.
- Axe reported zero violations in the open field on both routes tested at the hub. Astro check and frontend lint passed. The production build generated both hubs and their detail pages. Browser review caught a missing trailing slash on detail links, and navigation passed on both languages after the link correction.

## Production release

The owner approved deployment on 10 December 2026. Frontend revision `e2e3203` passed CI and deployed through Cloudflare Pages. A targeted cache purge refreshed the English and Hindi hubs and their six detail pages. [GitHub CI](https://github.com/bhatisanjay28/Astro-Frontend/actions/runs/48509394334) · [Pages deployment](https://7a5c12e5.vyotish.pages.dev/)
