# API contract — /api/v1

Use standard project envelope data/error, errors {code,message,fields?}; no HTTP 200 on failed work. 400/422 invalid input, 401 missing/invalid auth, 403 lacks entitlement, 404 unavailable/inaccessible scoped resource, 409 stale revision/state conflict, 413 size, 415 MIME, 429 throttled, 503 dependency unavailable. Public GET may cache version metadata with ETag; all personal or POST routes no-store, PII-free logging. All IDs opaque. Lang en or hi only.

| Method / path | Request | Response / auth |
|---|---|---|
| GET /vastu/catalog?lang | language | published property and space taxonomy, available tools, release metadata; public |
| GET /vastu/pages/:slug?lang | canonical page slug | approved localized content blocks, links, FAQ and SEO metadata; public |
| GET /vastu/rules?lang | property/type filter | public published evidence/source texts only; no draft data or personal identifiers |
| POST /vastu/direction | bearing, ref, declination when magnetic, uncertainty, model | corrected bearing, sectors or unknown, measurement caveat; public |
| POST /vastu/evaluate | versioned bounded property/floor/space data, lang | no-storage finding response, release pin and template metadata; public |
| POST /requests/consultation (extend existing) | existing person/contact and optional vastu_details, explicit notice consent/version | existing request confirmation, no birth data for Vastu; public, existing validation/rate limit |
| POST /vastu/uploads/:invitation | narrow single-use token and multipart file | opaque pending upload ID or safe error; validate size/type/hash and authorization; future enable |
| GET /vastu/reports/:id | report access token or eligible authenticated principal | scoped report output; no-store, 404 opaque if unauthorized |
| GET /vastu/reports/:id/pdf | same scope | private PDF download, safe filename, attachment disposition; later |
| POST /vastu/orders | approved product and quote, customer consent/idempotency | server price/order and checkout reference; later, no raw card details |
| POST /vastu/payments/webhook | exact provider raw signed payload | verify signature, deduplicate, reconcile asynchronously; later |
| GET /admin/vastu/rules | filters/type/evidence/state/cursor | authorized rule list, review metadata |
| POST /admin/vastu/rules | bounded revision draft | created revision and version token; author capability |
| PATCH /admin/vastu/rules/:revision | expected version and editable fields | updated draft, audit, 409 stale version; author capability |
| POST /admin/vastu/rules/:revision/submit | version token | freeze draft review candidate; author capability |
| POST /admin/vastu/rules/:revision/review | decision, evidence/translation review, notes, expected token | approved/rejected state; reviewer capability and independent reviewer |
| GET/POST /admin/vastu/releases | list or approved revision IDs, expected generation | immutable snapshot and active pointer CAS; publish capability only |
| POST /admin/vastu/releases/:id/activate | expected generation | validated rollback/re-activation; publish capability |
| GET/POST/PATCH /admin/vastu/sources | list/create/edit drafts | citation records; source author role; published snapshot immutable |
| GET/POST/PATCH /admin/vastu/templates | locale sections/draft state | draft template roles, publish gate like rules |
| GET /admin/vastu/requests/:id | existing request id | structured details and property/review links for eligible role with row scope |
| POST /admin/vastu/requests/:id/invitations | file type/count limits and expiry | single-use invitation link delivered via existing authorized request channel |
| GET /admin/vastu/uploads/:id/download | existing request scope | short expiry signed URL only after clean state and PII permission |
| DELETE /admin/vastu/uploads/:id | administrative erase request | audit metadata, retryable deletion, no file content returned |
| POST/PATCH /admin/vastu/reviews | request/property/revision, expert findings | scoped reviewers only, immutable final snapshot/409 stale |
| POST /admin/vastu/reports | final review plus template/release selection | issued report ID, immutable snapshot; scoped reviewer |
| GET/PATCH /admin/vastu/expert-eligibility | case categories and verified expert refs | admin permission only |
| GET /admin/vastu/orders | filters | finance/admin scope only, no unrelated booking manager access |

New routes mount in existing Hono v1 API and admin root. Apply capabilities both exact and wildcard paths. Existing admin roles gain explicit vastu.read, vastu.edit, vastu.review, vastu.publish, vastu.case_review as appropriate; booking managers use existing scoped inbox and PII permissions, additional eligibility gate for reviews. Reviewer identity cannot equal author. API contracts are planned, not claims that endpoints exist. Future features remain inaccessible until implementation and verification.

Upload flow: request saves successfully before invite; invite binds request, maximum size, allowed JPEG/PNG/PDF and expiry. Token hash stored, token never logged. Body size enforced before buffer; magic bytes and MIME agreement, reject SVG/archive/polyglot/unknown. Quarantine private object key generated by server. Scanner result must be explicitly clean before access; when reliable scanning unavailable, keep PDF uploads disabled or restrict to verified re-encoded raster images and manually governed workflow. Expired or rejected object cleanup retries, object/metadata states reconcile. Prevent client-chosen bucket or path; avoid long-lived signed links.
