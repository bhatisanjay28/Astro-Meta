# Sally — Step 3 design approval package

## Review the designs

- [Private Stitch project](https://stitch.withgoogle.com/projects/16068624193194889544)
- [Local visual gallery — 20 final designs](design-review.html)
- [English original diagram board](diagram-board-en.svg) · [Hindi original diagram board](diagram-board-hi.svg)
- [Design specification and implementation handoff](design-specification.md)

The project was created via the authenticated official Stitch MCP endpoint using the owner-supplied API key. The key was used for transport authentication and was not saved in these deliverables. Twenty concept screens and two revised screens were generated and downloaded. The gallery selects the latest version of each design state. Each full-height PNG and HTML concept export is under screens/.

## Final visual coverage

| View | English desktop | English mobile | Hindi desktop | Hindi mobile |
|---|---|---|---|---|
| Residential Area Guide | [PNG](screens/area-guide-desktop-en.png) | [PNG](screens/area-guide-mobile-en.png) | [PNG](screens/area-guide-residential-desktop-hi.png) | [PNG](screens/area-guide-mobile-hi.png) |
| Industrial Area Guide | [PNG](screens/area-guide-industrial-desktop-en.png) | [PNG](screens/area-guide-industrial-mobile-en.png) | [PNG](screens/area-guide-desktop-hi-refined.png) | [PNG](screens/area-guide-industrial-mobile-hi.png) |
| Office & Shop Area Guide | [PNG](screens/area-guide-office-desktop-en.png) | [PNG](screens/area-guide-office-mobile-en.png) | [PNG](screens/area-guide-office-desktop-hi.png) | [PNG](screens/area-guide-office-mobile-hi.png) |
| Floor-plan reading guide (all three examples) | [PNG](screens/floor-guide-desktop-en.png) | [PNG](screens/floor-guide-mobile-en.png) | [PNG](screens/floor-guide-desktop-hi.png) | [PNG](screens/floor-guide-mobile-hi.png) |
| Learning concept diagrams | [PNG](screens/learn-desktop-en.png) | [PNG](screens/learn-mobile-en-refined.png) | [PNG](screens/learn-desktop-hi.png) | [PNG](screens/learn-mobile-hi.png) |

The two concept-board SVGs contain accurate example layouts for home, industrial, office/shop plus eight learning illustrations, with the same geometry and localized labels in both languages. The boards are also available as PNG previews. The floor-guide layout template is shared but its illustrated examples and article content are property-specific.

## Review notes and corrections

- Screens were checked for brand consistency, readable diagram labels and separation of actual position from directional recommendation. The only supported directional preferences shown in approved copy are residential southeast cooking and northeast worship. The generated industrial diagram is an illustration of functional workflow.
- Corrected inaccurate industrial count by refining the Hindi desktop screen; the final design shows 18 in both the tab and directory and includes water/effluent and electrical room.
- Browser-rendered all 22 exported HTML screens at 360px mobile or 1440px desktop. No forbidden public reference/status/translator/chapter wording or external destination anchors were detected. These are static design exports, not functional application QA.
- Two final mobile exports initially overflowed at 360px because an icon font's ligature text was rendered at full word width. Replaced those two decorative icons in the local HTML design previews with compact SVGs and rechecked; both passed. The final 20 local design variants now render without page overflow at the intended viewport. The raw Stitch screenshot and project remain the visual concept reference. See viewport-review.json and viewport-refinement.json.
- The generated theme, footer labels, card sample counts and some draft text vary. The final implementation uses the existing Vyotish navigation and brand tokens, Paige's exact 46-area bilingual catalog, localized strings, and diagram board geometry. Mobile controls, search behavior, keyboard navigation, backend calls, print and dark mode are specified for implementation and QA, with existing site components reused.

No frontend, backend, database or production changes were made. Proceed to Step 4 only after owner approval of the design package.
