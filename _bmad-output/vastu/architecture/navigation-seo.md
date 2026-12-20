# Navigation and SEO plan

## Route map

Canonical paths carry trailing slash, Hindi mirrors prefix /hi. The main tab Vastu / वास्तु links to the hub. Dropdown grouped in one existing nav record with home, industrial and workplace links, tools and learning/booking. Use existing NAV_TABS, withLang/navPath and Header.astro. Keep existing icons per D11/D19; if explicitly chosen Vastu outlines, draw simple original 24×24 SVG currentColor or use the existing compatible icon system. No external images needed for navigation.

| EN / hi label | English canonical path | Launch condition |
|---|---|---|
| Vastu / वास्तु | /vastu/ | content and all enabled links pass |
| Residential Vastu / आवासीय वास्तु | /vastu/residential/ | localized education and scope |
| Residential guide / आवासीय मार्गदर्शिका | /vastu/residential/guide/ | sourced publication; alias or remove menu link if guide merged |
| Industrial Vastu / औद्योगिक वास्तु | /vastu/industrial/ | expert inquiry information, no rule ratings |
| Industrial consultation / औद्योगिक परामर्श | /vastu/industrial/consultation/ | shared enquiry configured with category |
| Office & shop Vastu / कार्यालय एवं दुकान वास्तु | /vastu/office/ | expert scope |
| Office consultation / कार्यालय परामर्श | /vastu/office/consultation/ | shared enquiry |
| Free Vastu tools / निःशुल्क वास्तु उपकरण | /vastu/tools/ | tool index |
| Direction finder / दिशा ज्ञात करें | /vastu/tools/direction/ | tested backend geometry |
| Room checklist / कक्ष जाँच सूची | /vastu/tools/checklist/ | evaluated published release with enough rules |
| Learn Vastu / वास्तु सीखें | /vastu/learn/ | verified explanations |
| Glossary / शब्दावली | /vastu/learn/glossary/ | bilingual |
| Griha Pravesh Muhurat / गृह प्रवेश मुहूर्त | /muhurat/#finder-h | confirmed existing route/event |
| Consultation / वास्तु परामर्श | /vastu/consultation/ | existing booking form adaptation |
| Reports | /vastu/report/ | later and noindex (private) |
| Admin rules | /admin/vastu/ | authenticated noindex |

Potential later topic paths /vastu/residential/kitchen/, /vastu/residential/pooja-room/, /vastu/learn/mandala/, /vastu/learn/directions/. Publish only after enough unique verified educational content in both languages. Alias /vastu/commercial/ → /vastu/office/ permanent redirect once office exists; /vastu/home/ → /vastu/residential/ only if outreach needs it. No legacy Vastu routes identified as requiring redirects currently. No route advertised before it works.

Header placement recommendation between Muhurat and Astrology, culturally adjacent. Existing compact desktop nine tabs ≥1280 fine pointer; at 1024 drawer by design. Preserve main-anchor click, active matching by prefix (including localized paths), keyboard disclosure and mobile accordion. At 1440 and Hindi, verify fit with logo, utility and CTA, then compact gap/padding or use earlier drawer mode if crowded. Never horizontally clip focus or links. Only make breakpoint changes after layout tests. Mobile labels remain in original language; no icon-only primary nav.

Modern Web Guidance selected via pinned bunx: navbar, navigation-drawer, viewport-aware-dropdowns, forms, validate-input-after-interaction, accessible-error-announcement, responsive-table and accessibility. Read detailed guides before UI implementation. Use existing native link/button/tab order, aria-current, aria-expanded, Escape/focus management, no new unsupported APIs; prefer existing CSS/media queries and native forms. Responsive table retains header semantics and scroll wrapper. 360/768/1024/1280/1440/1920, fine and coarse pointers, keyboard, EN/HI, light/dark and zoom; no link overflow. User's 1024 requirement must be verified with drawer as current baseline and explicitly communicated.

SEO: existing Base language alternates, sitemap-entries generator, self-canonical trailing slash for indexable pages, no sitemap for private report/admin or unavailable routes, index content only after approved localized copy. Article schema for guides and Service where genuine service exists; FAQ only visible questions; no invented aggregate rating/offer. Search titles retain Vyotish branding, language-specific description. Report pages noindex; no PII in hreflang/URLs. Analytics event names vastu_direction_used, vastu_checklist_completed and booking_request_sent (topic category only, no bearing identifiers, file names or contact data); existing consent-gated vyTrack.
