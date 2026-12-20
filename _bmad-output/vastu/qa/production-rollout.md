# Vastu production deployment — 20 December 2026

Owner explicitly authorized applying the three production Supabase migrations and deploying the Vastu application code after reversing the earlier migration hold. No paid branch or paid plan was created. The release remains feature-gated while the independent classical-source approval and trusted scanner operations are outstanding.

## Backup and database rollout

- A fresh encrypted snapshot of all six existing consultation requests was captured at 06:49:15 UTC. Local restore succeeded and the hardened migrations preserved all row values. See [production backup verification manifest](production-backup-verification-manifest.json).
- Production migrations were applied sequentially by the Supabase MCP. Recorded migration ledger versions are 20261220064930 (vastu_foundation), 20261220064945 (vastu_service_schema), and 20261220064952 (vastu_private_bucket).
- Production verification: 18 Vastu tables, all RLS enabled, zero direct anon/authenticated table grants, service-role CRUD on all 18 and no TRUNCATE. The direct Supabase anonymous REST probes returned HTTP 401 for all 18 tables.
- 54 rule revisions and 14 localized pages are drafts. No active release. The private vastu-plans bucket allows JPEG/PNG, with 5 MiB limit.
- All six existing consultation records retained identical aggregate SHA-256 values from the verified backup and all new vastu_details values remain null. No customer records were changed during QA.

## Backend

Astro-Backend main e50e3fc2f66c635e788dba96689a731cd82b254a deployed via the existing GitHub workflow. Cloudflare deployment b8075cf5-4f72-4050-bc3a-cd6e756a141b serves Worker version a3de79f8-c9de-4b95-8934-d4dc2f77e52b at 100% traffic. Live probes: /health 200; catalog 200; direction POST bearing 135 -> SE / 200; active release 404; unpublished page 404; anonymous admin 401; uploads disabled 503.

## Frontend

Astro-Frontend main 974622dc6ccf4eeff6e96f29c35ed3a54c950e14 triggers the existing Cloudflare Pages production build. PUBLIC_VASTU_ENABLED is unset. Cloudflare Pages deployment be58bcf8-fef0-41a1-8c9d-af7803c080d7 completed successfully at 06:54:59 UTC. Live vyotish.com English and Hindi homepages, representative Vastu category, direction, checklist, consultation and admin URLs returned 200. New Vastu routes and the admin page are noindex; the homepage navigation contains no Vastu tab and the sitemap returned 200 with no Vastu entries. Unrecognized path returned 404.

## Production state

Production code and all three database migrations are now live. Rules, localized pages and report templates remain unpublished pending independent evidence and editorial review; the public navigation gate remains disabled. Plan-upload intake stays disabled until private-file scanning and retention operations are verified. The deployment does not represent approval of any classical rule or real expert credentials.

Production commits were created with GitHub MCP and verified to match the local tested source. The local meta repository pins the actual production backend and frontend commits. GitHub's file-only MCP cannot write remote submodule links; the production report and backup manifest are published separately to the Vastu release branch.

## Public activation

The owner requested public activation. All 14 bilingual information pages are published, Vastu's English/Hindi mega menu is enabled and live, and an illustrated apartment floor plan is displayed on both landing and Residential pages. The scanner/retention workflow passed production tests; plan intake is enabled subject to current scanner heartbeat, explicit consent and a genuine eligible assigned expert. No active rule release or eligible expert exists. See [public launch and source verification](public-launch.md) for the remaining independent attestation and verified upload controls.
