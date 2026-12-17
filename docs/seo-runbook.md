# SEO runbook — vyotish.com

Covers what shipped in [Epic 15 — SEO Overhaul](plan/seo-overhaul.md) (stories S33–S42), what only the
owner can switch on, and the checks that keep the site's search health from sliding back.
Baseline and after-release measurements: [qa/seo-2026-12-15/](../qa/seo-2026-12-15/BASELINE.md).

## 1. What a release must pass (pre-push checklist)

Run from `frontend/` before every push that changes `frontend/`:

```bash
export PATH="$USERPROFILE/.bun/bin:$PATH"
bun run lint && bun run check && bun test scripts   # biome, astro check, unit tests
bun run build                                       # blog images + astro build + finalize
bun scripts/check-links.ts --build                  # every sitemap URL exists in the build
bun run check:seo                                   # SEO gate on dist/ — must print "SEO gate: passed"
bun run check:icons                                 # zodiac icon gate — must print "Zodiac icon gate: passed"
```

`check:seo` (`scripts/check-seo-dist.ts`) fails the command on: a page without exactly one
title / description / canonical, a duplicate title, a title under 25 graphemes or without the brand at
the end or with an ellipsis, a description outside 70–160 graphemes, an indexable page without share
tags / the four icon links / a self-referencing hreflang / the footer sitemap link, a bare internal
href, JSON-LD that does not parse (or carries `email`, `review`, `aggregateRating`), a `noindex` URL in
the sitemap, a `lastmod` that is not a date, and a missing or malformed RSS feed. It is deliberately
not wired into `build`, so a bug in the gate can never block a deploy.

`check:icons` (`scripts/check-zodiac-icons.ts`, [D19](plan/zodiac-icons.md), added 17 December 2026)
fails the command on a zodiac Unicode glyph (U+2648 to U+2653) in any tracked text file — a file is
text by its bytes: no NUL byte in its first 8 KB and valid UTF-8 — and on a built page with an icon
that is not as the sign list has it: path data that belongs to no sign; a missing or altered
`aria-hidden="true"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, round caps and
joins or the 24 × 24 viewBox; an icon that is not square, or not at the size its page family draws
(22 px on the pair pages and the compatibility hubs, 20 px on the horoscope hubs); a reference to
another file or element inside an icon (`href`, `url(`), or anything in it besides its paths; a
pair page that does not draw the signs of its address in that order, or draws nothing; a hub that
does not draw all twelve once. Like the SEO gate it is not wired into `build`. The home page and
the horoscope reading pages are worker-rendered, so their icons are not in `dist/`; the probes
named in [zodiac-icons.md](plan/zodiac-icons.md) cover them on production.

Worker-rendered routes (home, horoscope period pages, panchang place picker) are never in `dist/`.
Verify those on production after each release:

```bash
bun qa/seo-2026-12-15/sweep.mjs qa/seo-2026-12-15/evidence/sitemap-after.xml --out evidence/sweep-after.json
```

**Page suites and the built-output sweep (added 17 December 2026).** The four page suites
(`qa/e2e-s13-calculators.mjs`, `qa/e2e-s14-calculators.mjs`, `qa/e2e-s16-datetime.mjs`,
`qa/e2e-place-picker.mjs`) run with one command, from the meta repository:

```bash
VYOTISH_BACKEND_DEV_VARS=<settings file> bun qa/run-suites.mjs   # local backend and dev server
QA_BASE=https://vyotish.com bun qa/run-suites.mjs                # against the live site; starts nothing
bun qa/run-suites.mjs s13 s16                                    # only the named suites
```

The local run needs the backend's settings (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) in the backend's
`.env` or in a file outside both repositories named by `VYOTISH_BACKEND_DEV_VARS`; the runner passes that file
to the backend process only and never reads it. A page on this machine may call the API only from a backend
that allows loopback origins: the backend's own dev server (`bun run dev` in `backend/`, which allows them),
not the deployed Worker, which answers the site's own origins only. A suite stops at once, naming the address
and the cause, when a page does not answer 200 (a stopped server; an address without its trailing slash,
which the dev server answers 404), and it reports every API call the browser refused, with the browser's
message.

`bun qa/dist-sweep.mjs`, run from the meta repository after `bun run build` (`DIST=<folder>` for another
folder), must print `CLEAN` before a push that changes pages. It reports every banned token, and every
appearance of the storage provider's name outside the blog's public picture addresses in HTML. It also
checks the script policy of every HTML page in the build: one policy, with `script-src` listing `'self'`,
`script-src-attr 'none'`, and a hash for each executable inline script — the not-found page included. It is
not wired into CI, so it has to be run by hand.

## 2. Owner-gated items

None of these can be done by code alone. Each row says exactly what is needed and what happens next.

| # | Item | What the owner does | Then |
|---|------|---------------------|------|
| 1 | **Google Search Console** (Domain property) | Add property `vyotish.com` (type *Domain*), copy the `google-site-verification=…` TXT value, add it as a DNS TXT record on the apex in Cloudflare, click Verify. Then submit `https://vyotish.com/sitemap.xml`. | Indexing, queries, Core Web Vitals and rich-result reports become measurable (section 4). Do **not** paste the verification value in chat; add the record yourself. |
| 2 | **Search Console — AI features and "Preferred Sources"** | In Search Console open *Settings* and review the controls for appearing in AI Overviews and AI Mode (Google renamed them more than once — follow the current Search Console help page). Keep both enabled unless you want the site out of AI answers. | Nothing to publish. "Preferred Sources" is a **reader's** setting inside Google AI (choose sites to favour); a site cannot buy its way in — eligibility is ordinary indexing plus AI crawlers being allowed (they are: `robots.txt`, row 4). |
| 3 | **Bing Webmaster Tools + IndexNow** | Sign in with a Microsoft account, import the site from Search Console (one click), then create an IndexNow key. | Put the key in a file named `<key>.txt` in `frontend/public/` and ask for the backend horoscope cron to ping IndexNow after each daily rebuild — both are small code changes once the key exists. |
| 4 | **Cloudflare AI-bot setting** | Cloudflare dashboard → vyotish.com → *Security* → *Bots* → the AI-crawler control. Today AI crawlers are **allowed**; `public/robots.txt` says so in words. | If you flip the toggle to block, tell the agent so the `robots.txt` groups are changed to match. The two must never disagree. |
| 5 | **`sameAs`, Wikidata, bylines** | Send the official profile URLs (Instagram, YouTube, Facebook, X, LinkedIn — only real ones) and create or claim the brand's Wikidata item. Byline names: confirm which names may be published. | `sameAs` goes on the Organization node (`HomePage.astro`); Wikidata `sameAs` links the entity. Until then the Organization carries only the brand's own Hindi name as `alternateName`. |
| 6 | **HSTS `includeSubDomains` / preload** | List every subdomain of vyotish.com and confirm each one serves HTTPS only (the backend Worker, any Lark/mail host, staging hosts). | Add `includeSubDomains` (and `preload`) to the `Strict-Transport-Security` header in `src/lib/public-response.ts` and submit the domain at hstspreload.org. Preload is hard to undo — do it last. |
| 7 | **Google Business Profile** | Nothing now. An online-only business is not eligible and a "pretend" address risks suspension. | Re-check only if a physical consultation office opens. |
| 8 | **Link earning and directories** | Marketing work, not code: (a) a linkable data asset (e.g. an embeddable festival/panchang widget or a free API tier for temples and pandits), (b) digital PR on original research already on the blog, (c) listings in the few astrology directories that real readers use, (d) the GitHub/org profile for the astronomy work. | Track referring domains in Search Console → Links. Never buy links or swap in bulk. |
| 9 | **Contact form and public email (AUD-023)** | Decide which mailbox may be published (Lark already has `admin@vyotish.com` — confirm it is monitored) and whether a contact form should replace the mailto link. | Publish it on `/contact/`, the privacy page and the legal entity block; add a `ContactPoint.email` to the Organization node (deliberately absent today). |
| 10 | **Hindi database content (AUD-001) and the English-meta pages (AUD-002)** | The separate Hindi editorial review owns the real translations: blog bodies, learn articles, astrologer and pooja rows. All six profile/puja rows are `is_sample`. | The pages already fall back to Hindi templates until then; the editorial migration replaces them with real copy. |
| 11 | **Lighthouse on production** (launch-blocker #10) | Run PageSpeed Insights on the five templates below, mobile and desktop, and store the JSON in `qa/lighthouse-<date>/`. | Target ≥ 90 performance on each; CLS on blog pages was the last known weak spot. |

Templates for Lighthouse and for the Rich Results Test: home (`/`), one blog post, one pooja
(`/poojan/navagraha-shanti/`), one profile (`/consultations/<slug>/`), one city page
(`/panchang/<city>/`).

## 3. AI crawlers — full token table

`robots.txt` allows every crawler by default (`User-agent: * / Allow: /`). The explicit groups only
document that for the AI crawlers that read `robots.txt`. A crawler that ignores `robots.txt`
(e.g. some training fetchers) can only be stopped at the edge — Cloudflare's AI-bot control (row 4).

| Token | Operator | Used for | robots.txt |
|-------|----------|----------|------------|
| `GPTBot` | OpenAI | training language models | allow |
| `OAI-SearchBot` | OpenAI | ChatGPT search index | allow |
| `ChatGPT-User` | OpenAI | live page fetch when a ChatGPT user opens a link | allow |
| `ClaudeBot` | Anthropic | training | allow |
| `Claude-SearchBot` | Anthropic | search index | allow |
| `Claude-User` | Anthropic | live page fetch on a user's request | allow |
| `PerplexityBot` | Perplexity | search/training index | allow |
| `Perplexity-User` | Perplexity | live page fetch on a user's request | allow |
| `Google-Extended` | Google | Gemini training and grounding (does not affect Google Search) | allow |
| `Googlebot` | Google | Google Search (also feeds AI Overviews snippets) | covered by `*` |
| `Google-InspectionTool` | Google | Search Console link checks | covered by `*` |
| `Applebot` | Apple | Spotlight, Siri, Safari suggestions | covered by `*` |
| `Applebot-Extended` | Apple | training for Apple Intelligence | allow |
| `meta-externalagent` | Meta | training Meta AI | allow |
| `meta-externalfetcher` | Meta | live page fetch on a user's request | covered by `*` |
| `CCBot` | Common Crawl | open training-data corpus | allow |
| `Bytespider` | ByteDance | training (Doubao) | allow |
| `Amazonbot` | Amazon | Alexa answers and training | allow |
| `bingbot` | Microsoft | Bing Search and Copilot answers | covered by `*` |

Operators rename and add tokens; re-check their crawler documentation whenever this policy is
revisited. To block one, change its `Allow: /` to `Disallow: /` **and** make the Cloudflare setting
agree (row 4).

## 4. KPIs (monthly, from Search Console once row 1 is done)

| KPI | Target | Where |
|-----|--------|-------|
| Indexed pages / sitemap URLs | ≥ 95 % (≈ 776 URLs today) | Pages report vs `sitemap.xml` |
| Pages "Crawled – currently not indexed" or "Discovered" | falling month on month | Pages report → Not indexed |
| Valid rich-result items | 100 %, zero errors | Enhancement reports (Breadcrumb, FAQ, Article, …) |
| Core Web Vitals (mobile + desktop, p75) | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Core Web Vitals report |
| Clicks and impressions, EN vs `/hi/` | month-on-month growth | Performance report, filter by directory |
| Referring domains | growing | Links report |
| AI visibility | vyotish.com cited in ≥ 1 of 10 sample questions | manual: ask the same 10 Jyotish questions in ChatGPT, Perplexity, Gemini and note which sources they cite |

Until Search Console is connected, the only measurable signals are Cloudflare Web Analytics (page
views per template, referrers) and the RSS/feed fetch counts in the Pages logs.

## 5. Monthly checklist

1. Fresh checkout, run the section 1 commands — `check:seo` prints "SEO gate: passed" and
   `check:icons` prints "Zodiac icon gate: passed".
2. Search Console: sitemap discovered-URL count equals the live `sitemap.xml` URL count; no new
   "Not indexed" reasons; all Enhancement reports at zero errors.
3. **Rich Results Test after each release** on the five templates listed above — every item valid.
4. URL Inspection on `/`, `/hi/` and one `/horoscope/<sign>/daily/` page: "URL is on Google", the
   user-declared canonical equals the inspected URL, and Google-selected canonical is the same.
5. `https://vyotish.com/robots.txt` loads, still lists the sitemap, and its AI-crawler groups agree
   with the Cloudflare setting.
6. Both feeds parse (W3C validator) and show items dated within the last day:
   `/blog/rss.xml`, `/hi/blog/rss.xml`.
7. Daily rebuild is alive: the date line on a horoscope daily page is today (IST). If it is stale,
   the backend cron did not fire or was killed before it reached the Pages deploy hook — check the
   watchdog alerts (vyotish@gmail.com) before touching code.
8. Cache headers (`curl -I`): an icon returns `max-age=604800`, `/turnstile.js` `max-age=86400`, a
   font `immutable`, the home page `s-maxage=60`.
9. Share-card check on one URL per language with the WhatsApp / Facebook / Telegram debug tools.
10. Hindi parity: open five `/hi/` pages and confirm no English chrome string crept in.

## 6. How the daily content refresh works

The backend horoscope cron (Worker schedule, IST) writes the day's readings and then calls the
Cloudflare Pages deploy hook. That rebuild regenerates every build-time page: the sitemap `lastmod`
values, both RSS feeds, and the panchang/hub pages. Nothing in this repository schedules it; if the
rebuild stops, the fix is on the backend (cron / deploy-hook secret), not here.

## 7. Rules that keep the overhaul intact

- A new internal link goes through `withLang()` (`src/lib/i18n.ts`); a hand-built href ends with a
  slash unless it is a file. `check:seo` fails on a bare route href.
- A page that must not be indexed passes `noindex` to `Base` and is left out of
  `src/lib/sitemap-entries.ts`. Never link a `noindex` page from the header or footer (the Gemstones
  tab is the one deliberate exception — a product placeholder the owner chose to show).
- Brand assets are cached for a week and their names are not hashed: rename a file when its bytes
  change, and regenerate with `bun scripts/build-brand-assets.ts` (needs Chrome for the share cards).
- Titles: ≤ 60 graphemes, brand at the end, no ellipsis — `searchTitle()` enforces it, keep
  templates short enough that no cut is needed.
- Structured data: no `email`, `review` or `aggregateRating` properties; author names as stored.
