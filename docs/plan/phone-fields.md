# Public phone fields · Epics 4.6, 5.2 and 5.3

## Story and acceptance

Visitors can choose a country and enter or paste a phone number in consultation and pooja forms and in Mobile Number Numerology. Booking forms show all contact-field errors together and block invalid requests. All surfaces use one control, with India as the configurable default. The APIs validate E.164 input and continue to accept valid Indian national numbers and formatted international numbers. Booking requests store E.164, while numerology sums the national digits.

## Implementation plan

Follow [Astro-Frontend's instructions](../../frontend/AGENTS.md) and Modern Web Guidance 1.0.3 guides `forms`, `validate-input-after-interaction`, `accessibility` and `viewport-aware-dropdowns`. Use labeled inputs and a searchable list with keyboard navigation, visible focus, and an in-flow disclosure to avoid clipping inside the scrollable booking modal. Use the existing all-fields submit gate and associate help and errors with the corresponding inputs. Preserve optional email and use full libphonenumber metadata in each independently built submodule.

Stitch MCP required authentication when opening the design study. The component uses the approved Vyotish tokens for color, radius, typography and focus.

## Review

- Mobile-width Chrome tests cover the homepage modal, consultation and pooja forms, and both languages of Mobile Number Numerology. They verify the two-error summary, first-invalid focus, inline associations, typed and pasted digits, keyboard search and selection, Escape, immediate country revalidation, and E.164 requests. Existing modal success, failure, double-click and optional-email tests also pass.
- The picker uses normal layout flow and a height-limited list inside the modal. A mobile-width visual check covered flags, the open list, and joined-control error states in light and dark themes. Touch selection passed and axe reported zero violations in the open picker. Flag assets load individually instead of shipping a global flag stylesheet.
- Backend tests cover bypass attempts against both booking endpoints and validate that the numerology API sums only national digits. The complete backend suite passed 736 tests. Astro check, backend typechecking and the production frontend build passed. The built consultation, pooja and both numerology pages reference the emitted India flag asset.
- Browser checks on English and Hindi consultation profiles and pooja detail pages confirmed that invalid numbers block requests and valid submissions preserve the booking slug alongside the E.164 phone number.
- A local run with PUBLIC_PHONE_DEFAULT_COUNTRY=US verified the +1 default across all phone form types and confirmed that resetting after an international paste restores the configured country.

## Production release

- The owner approved production rollout on 3 December 2026. Backend revision [2cf7ff6](https://github.com/bhatisanjay28/Astro-Backend/commit/2cf7ff660cace6a5fc860d751a129f3af0d106ab) deployed first through [GitHub Actions](https://github.com/bhatisanjay28/Astro-Backend/actions/runs/47151445624). Both live booking endpoints rejected an invalid Indian phone. The live mobile numerology API accepted US E.164 and summed the national digits.
- Frontend revision [40e0352](https://github.com/bhatisanjay28/Astro-Frontend/commit/40e03529e148e0f3b042268a46d56bb39d99b79b) passed [CI](https://github.com/bhatisanjay28/Astro-Frontend/actions/runs/47151683902) and deployed through [Cloudflare Pages](https://9d5f6ce5.vyotish.pages.dev/). A targeted cache purge cleared stale HTML for the 20 affected English and Hindi URLs. All 20 served the new control on the production domain.
- Both browser suites passed against vyotish.com. Browser booking requests were intercepted so verification created no production booking records.
