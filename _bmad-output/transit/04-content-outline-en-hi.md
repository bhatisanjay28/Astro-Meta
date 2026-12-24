# 04 — Content Outline: Planetary Transit Centre (Gochar) 2027 / 2028 — EN + HI

**Owner:** Mary (Analyst) · **Status:** DRAFT for owner approval before Phase 3 (Paige) writes prose
**Purpose:** Blueprint for original English and Hindi content covering year overview, 9 planet pages, 12 Moon-sign pages, Sade Sati & Dhaiya, eclipses/sky events, FAQs, engagement extras and the reusable interpretation library.
**Boundary:** This outline contains **headings, module order, content angles, data references and word budgets — no final body copy**. All prose is written new in Phase 3 from the `03-verified-transit-dates.json` data and the rules in `01-rules-and-methodology.md`. Nothing is copied from any other website, book translation, table or image.

> **Hard rules for every Phase 3+ writer/agent**
> 1. No external links, website names, source names/IDs (`SR-xx`), APIs, scripts, embeds, trackers, external fonts or external images in public content, data sent to the browser, or code. Only original inline SVG illustrations.
> 2. No “verified” wording in public copy, titles, metadata or structured data (D18). Say “dates calculated with the same calculation engine as our Kundli and Transit Chart” only if an explanation is needed.
> 3. Every public string exists in **both EN and HI**, keyed identically; the language switch keeps the same edition, page, planet/sign and anchor. No mixed-language sentences; NO English fallback inside Hindi body copy.
> 4. Dates/times read from the generated edition data, never hand-typed. Display in IST; no UTC timestamps on public pages.
> 5. No fatalistic, fear-based or guaranteed-outcome language. No medical, legal, financial, relationship-crisis or pregnancy advice. Use “may / tends to / a good time to consider”.
> 6. Eclipses always carry local India visibility; retrogrades/combustion/Sade Sati/Dhaiya are framed constructively.
> 7. Public labels use **Supportive / Neutral / Challenging** (सहायक / तटस्थ / चुनौतीपूर्ण) only where the D17 rule table supports it; no numeric transit score.

---

## 1. Page inventory, routes and word budgets

All routes are trailing-slash and get a mechanical Hindi twin under `/hi` via `frontend/src/lib/i18n.ts` (same slug, same data, same language switch target). `{year}` is a four-digit edition year (2027 live target; 2028 pre-generated; earlier years later become archives).

| Page | EN route | HI route | Audience job | Approx. EN words (excl. data tables/cards) | HI parity |
|---|---|---|---|---|---|
| Year overview | `/gochar/{year}/` (and `/gochar/` = current edition) | `/hi/gochar/{year}/` | Understand the year's sky at a glance; enter by planet, Moon sign, Sade Sati or eclipse | 1,400–1,900 | ~1.6–1.9× Devanagari chars; same modules |
| Planet page ×9 | `/gochar/{year}/{planet}/` (`sun`, `moon`, `mars`, `mercury`, `jupiter`, `venus`, `saturn`, `rahu`, `ketu`) | `/hi/gochar/{year}/{planet}/` | Exact dated transits + meaning for a planet | 1,100–1,700 + 12×45–65-word Moon-sign cards | Same |
| Moon-sign page ×12 | `/gochar/{year}/moon-sign/{sign}/` (`aries` … `pisces`) | `/hi/gochar/{year}/moon-sign/{sign}/` | “My sign” year reading across life areas and months | 1,800–2,400 (incl. 12 monthly paragraphs) | Same |
| Sade Sati & Dhaiya | `/gochar/{year}/sade-sati/` | `/hi/gochar/{year}/sade-sati/` | Explain Saturn's 12/1/2 and 4/8 phases; show status by Moon sign | 900–1,300 | Same |
| Eclipses & sky events | `/gochar/{year}/eclipses/` | `/hi/gochar/{year}/eclipses/` | 5 eclipses with local India visibility + viewing safety | 700–1,000 | Same |
| Archive index (future years) | `/gochar/archive/` | `/hi/gochar/archive/` | Past editions | 120–200 | Same |
| Printable summary | `/gochar/{year}/print/` (print CSS) | `/hi/gochar/{year}/print/` | Save/print key dates + my sign summary | generated summary (≤ 2 sides A4) | Same |
| Utilities (not indexable) | `/gochar/{year}/calendar.ics` (or `/api/gochar/{year}/calendar.ics`) and share/OG image route | same | Add-to-calendar, share card | — | Locale-aware |

**Route/product notes for approval:** `/gochar/` is the recommended short namespace (D-T16); the menu label carries the year (“Planetary Transit 2027”). `/gochar/` renders the current default edition without redirect so the URL stays stable across rollover; year-specific pages keep their year in the URL. `moon-sign/` avoids colliding with `/horoscope/{slug}/`. Hindi slugs stay in Latin script under `/hi` like the rest of the site (existing convention); transliterated Hindi slugs are not introduced.

**Data-driven widgets reused across pages (require no new prose per year):**
- **Edition ribbon/archive banner:** “2027 edition · Next edition 2028” (EN) / “2027 संस्करण · अगला संस्करण 2028” (HI); on archived years an archive label.
- **Sign picker (“My Moon sign”):** 12 sign chips using `SIGN_HI` (मेष … मीन); selection persists in localStorage only; no login needed. Drives “your house from Moon” highlights and “Next transit for your Moon sign”.
- **Next transit countdown:** next upcoming dated event from the edition data relative to current IST; gracefully falls back to the first event when the year is in the future or all events passed; no client clock dependency for core content.
- **Key facts card:** planet, current sign at edition start/end, retrograde window(s), combustion window(s), “big dates”.
- **Quality badge:** rule-derived Supportive / Neutral / Challenging for a planet-in-house-from-Moon; colour + text + icon shape for accessibility.
- **Eclipse card:** type, peak IST, global vs India-visible, local caveat; never “total visible from India” unless true.
- **FAQ accordion:** visible Q&A text (so FAQ structured data is allowed if used); no hidden keyword stuffing.

---

## 2. Bilingual parity and terminology

### 2.1 Parity rules
- Every content-library key has exactly one EN row and one HI row. A parity script (Phase 5 QA) fails the build if key sets, counts or placeholder sets differ, or if any HI row is empty or accidentally identical to EN (except allowed tokens such as “IST”, planet/sign proper nouns are Devanagari, numbers).
- Slugs and all structural labels are shared; translated chrome uses the site's existing i18n mechanism. Hindi pages use `/hi/...`; the language switch maps `/gochar/2027/jupiter/` ↔ `/hi/gochar/2027/jupiter/` and preserves the edition year.
- Every page carries `hreflang` alternate links (`en-IN`, `hi-IN`, `x-default` → EN) and a self-referencing canonical.
- Month names: use `MONTH_NAMES` / `MONTH_SHORT` from `backend/src/horoscope/rules.ts` (e.g. June → जून, December → दिसंबर). Sign names: `SIGN_HI` (Aries मेष … Pisces मीन). Planet names: `PLANET_HI` (Sun सूर्य, Moon चंद्र, Mars मंगल, Mercury बुध, Jupiter गुरु, Venus शुक्र, Saturn शनि, Rahu राहु, Ketu केतु). Nakshatras: use the project's 27-name list and its Hindi twins from `backend/src/engine/names.ts`; if any Hindi twin is missing, Phase 3 adds the approved spelling in the library (never an English fallback inside Hindi prose).
- **Numbers & time:** Latin digits in both languages (matches site convention); 24-hour time; `HH:MM IST` in English and `HH:MM IST` or `HH:MM भारतीय मानक समय` in Hindi— Phase 3 must choose one Hindi form and keep it consistent site-wide (recommend “IST” token allowed, with first-use expansion “भारतीय मानक समय (IST)”). Date format: EN “14 January 2027”, HI “14 जनवरी 2027”. Time ranges use en dash.
- Place names: reference Indian cities in HI with standard Hindi names (नई दिल्ली, मुंबई, कोलकाता, चेन्नई, बेंगलुरु, गुवाहाटी, अहमदाबाद, लेह, पोर्ट ब्लेयर, कन्याकुमारी).
- Avoid mixed-language constructions; Sanskrit technical terms may be used in Hindi naturally (गोचर, राशि, नक्षत्र, वक्री, मार्गी, अस्त, साढ़े साती, ढैया, ग्रहण) and in English only with a short plain gloss on first use.

### 2.2 Preferred term table (EN ↔ HI)
| Concept | English | Hindi |
|---|---|---|
| Section | Planetary Transit Centre (Gochar) | ग्रह गोचर केंद्र |
| Edition label | Planetary Transit 2027 | ग्रह गोचर 2027 |
| Transit / Gochar | transit (Gochar) | गोचर |
| Sign change | sign change / ingress | राशि परिवर्तन / गोचर प्रवेश |
| Retrograde | retrograde | वक्री |
| Direct | direct | मार्गी |
| Retrograde station | turns retrograde | वक्री होता/होती है |
| Direct station | turns direct | मार्गी होता/होती है |
| Combust / combustion | combust (combustion period) | अस्त / अस्तत्व काल |
| Nakshatra | nakshatra | नक्षत्र |
| Pāda | pada | चरण |
| Moon sign | Moon sign | चंद्र राशि |
| House from Moon | house from your Moon | चंद्र राशि से भाव |
| Sade Sati | Sade Sati | साढ़े साती |
| Rising / peak / setting phase | rising / peak / setting phase | प्रथम / मध्य / अंतिम चरण (आरोही / चरम / अवरोही) |
| Dhaiya | Dhaiya (4th/8th) | ढैया (चतुर्थ/अष्टम) |
| Eclipse | eclipse | ग्रहण |
| Solar / lunar | solar / lunar | सूर्य / चंद्र |
| Total / annular / partial / penumbral | total / annular / partial / penumbral | पूर्ण / वलयाकार / आंशिक / उपछाया |
| Visible from India | visible from India | भारत से दिखाई देगा |
| Supportive / Neutral / Challenging | Supportive / Neutral / Challenging | सहायक / तटस्थ / चुनौतीपूर्ण |
| Life areas (8) | Career & Work; Business & Money; Love & Marriage; Family & Home; Health & Energy; Education & Learning; Children & Creativity; Inner Life & Practice | करियर और कार्य; व्यवसाय और धन; प्रेम और विवाह; परिवार और घर; स्वास्थ्य और ऊर्जा; शिक्षा और सीखना; संतान और सृजन; आंतरिक जीवन और साधना |
| “What should I do?” | What can you do this year? | इस वर्ष आप क्या कर सकते हैं? |

---

## 3. Year overview page (`/gochar/{year}/`)

**Page goal:** answer “what are the big planetary movements of 2027, what do they mean for my Moon sign, and where do I start?” in one scannable page; route readers to their sign, a planet, Sade Sati or eclipses.

**Suggested H1:** EN “Planetary Transit (Gochar) 2027: The Year's Sky, Explained” · HI “ग्रह गोचर 2027: वर्ष की गोचर गतियाँ, सरल भाषा में”. (SEO title tags are handled separately in §9.)

| # | Module | EN heading (HI twin in parentheses) | What it contains (EN + HI) | Source data | Words (EN) |
|---|---|---|---|---|---|
| 1 | Hero | Planetary Transit 2027 (ग्रह गोचर 2027) + intro | 90–130-word original framing: Gochar = movement of planets through signs; Sidereal/Lahiri, whole-sign, IST; what the page covers; edition/rollover note; “dates match our Kundli and Transit Chart” line | edition meta | 90–130 |
| 2 | Year at a glance | The big movements of 2027 (2027 की प्रमुख ग्रह-गतियाँ) | 5–7 highlight cards: Saturn into Aries (3 Jun) & back; Jupiter into Cancer–Leo–Virgo journey; Rahu/Ketu steady axis; Mars retrograde Jan–Apr; three Mercury retro cycles; eclipse highlights. Each 25–40 words. Auto-generated from the slow-event list | slow ingresses, stations | 180–260 |
| 3 | Slow-transit snapshot | Where the slow planets sit in 2027 (2027 में धीमे ग्रह कहाँ रहेंगे) | 5-row sign-span table (Jupiter, Saturn, Rahu, Ketu + note on Mars/ Venus) with dates and signs; plus “what this means” one line each; full detail links to planet pages | ingresses | 120–180 |
| 4 | Monthly timeline | 2027 month by month (2027: महीना दर महीना) | 12 month blocks (short 35–60-word intro + 2–5 dated bullets of the month's major events: sign changes, stations, combustion boundaries, eclipses). Generated from data; festival/eclipse cross-links added when Festivals integration exists | all public events | 12×40–70 |
| 5 | Retrograde calendar | Retrograde & direct calendar (वक्री और मार्गी समय-सारणी) | Visual timeline + table of 11 stations; one-line “what retrograde means” explainer; note that Sun/Moon never retrograde, Rahu/Ketu always retrograde | stations | 180–240 |
| 6 | Combustion calendar | Combust periods in 2027 (2027 में अस्त काल) | 10 public windows; short explainer (what combustion means, why it is informational, not a verdict) | combustion | 130–180 |
| 7 | Eclipse strip | Eclipses in 2027 (2027 के ग्रहण) | 5 cards with peak IST, type, visible/not visible from India; link to eclipse page; safety line | eclipses | 100–140 |
| 8 | Sign entry grid | Find your Moon sign (अपनी चंद्र राशि चुनें) | 12 sign cards with house-map teaser (“Jupiter in your 4th/5th/6th…”) + Sade Sati/Dhaiya chip where applicable | house map, sadeSati | 12×15–25 |
| 9 | Planet directory | Explore by planet (ग्रह के अनुसार देखें) | 9 cards: planet name, short role, one-line 2027 position, link | ingresses | 9×18–25 |
| 10 | Sade Sati quick finder | Sade Sati & Dhaiya in 2027 (2027 में साढ़े साती और ढैया) | Short plain-language note + 3–4 sign chips + link | §4.7 rules | 100–140 |
| 11 | Next transit countdown | What's next in the sky (आकाश में आगे क्या) | “Next: [planet] enters [sign] on [date/time IST]” + 2–3 upcoming events; graceful pre-year/post-year state | event data, IST now | 60–90 |
| 12 | What can you do this year? | What can you do this year? (इस वर्ष आप क्या कर सकते हैं?) | 4–5 practical, gentle suggestions (track your Moon sign, use retro periods for review, watch slow transits rather than daily noise, check local eclipse visibility, consult a qualified professional for major decisions) | editorial | 120–170 |
| 13 | FAQ | Frequently asked questions (अक्सर पूछे जाने वाले प्रश्न) | 6–8 Q&A (below) | editorial + data | 280–380 |
| 14 | Related & share | Keep exploring (आगे देखें) | Links: Sade Sati, eclipses, planet pages, our Kundli, Current Transit Chart; add-to-calendar, share card, print summary; archive years later | — | 40–60 |

**Year overview FAQ topics (EN/HI pairs):** What is Gochar? Which ayanamsha/zodiac? Why do dates differ from some calendars? What does “house from the Moon” mean? Is retrograde a bad time? What is combustion? Are eclipses visible from my city? Does a transit affect all Moon signs the same way? *Do not name any competing calendar/app/site.*

**2027 and 2028 are not hand-written separately:** the same template renders any edition from data. Year-specific prose is drafted per edition and editorially reviewed.

---

## 4. Planet pages (9 templates)

### 4.1 Shared template (all 9)
| # | Module | EN heading pattern (HI twin) | Notes | Words (EN) |
|---|---|---|---|---|
| 1 | Hero | e.g. Jupiter Transit 2027: Dates, Retrograde & Meaning (गुरु गोचर 2027: तिथियाँ, वक्री और अर्थ) | 70–100-word summary of the planet's 2027 story; edition ribbon | 70–100 |
| 2 | Key facts card | 2027 at a glance (2027 एक नज़र में) | Start sign → end sign; main sign-change dates; retrograde window(s); combustion window(s); nakshatra changes (slow planets); countdown chip | 40–70 (mostly labels) |
| 3 | Timeline table | Sign changes & key dates in 2027 (2027 की प्रमुख तिथियाँ) | Accessible table: Date & time IST · Event (enters/returns to sign; turns retrograde/direct; combust begins/ends; nakshatra change) · Nakshatra/pāda (metadata). Rows from data only; clipped combustion rows labelled “from year start” / “continues into next year” | 0–40 (prose) |
| 4 | What it means | What [planet]'s transit means in 2027 (2027 में [ग्रह] के गोचर का अर्थ) | Original planet archetype + how this year's signs colour it (e.g. Jupiter in Cancer then Leo then Virgo); mention retrogression/combustion in plain language where relevant | 170–240 |
| 5 | House guide | [Planet] through the 12 houses from your Moon (चंद्र राशि से 12 भावों में [ग्रह]) | 12 cards: house number, quality badge (rule-derived from D17 static house quality), 40–60-word original planet-in-house theme; anchor links to each Moon-sign page's relevant section. Static quality note under grid: “another transiting planet in the Vedha house can moderate a favourable result; blocked favourable becomes neutral” | 12×45–60 |
| 6 | Sign meanings | [Planet] in each zodiac sign (राशियों में [ग्रह]) | 12 compact entries 25–40 words (from `planet_in_sign` library; reused across years). For planets that change sign rarely, this doubles as the slow-transit interpretation | 12×25–40 |
| 7 | Special module | Planet-specific (see 4.2) | Retrograde explainer for Mercury/Mars/Jupiter/Saturn/Venus; nakshatra module for Jupiter/Saturn/Rahu/Ketu; monthly-cycle module for Moon; Sankranti/month module for Sun | 120–260 |
| 8 | “What can you do” | Practical notes (व्यावहारिक बातें) | 3–4 gentle bullets for this planet's themes; no prescriptions/guarantees | 70–110 |
| 9 | FAQ | FAQs (सामान्य प्रश्न) | 4–6 Q&A per planet | 180–260 |
| 10 | Related | Related transits & signs (संबंधित गोचर) | Previous/next planet page, same planet in 2028 (if pre-generated/published), Sade Sati page for Saturn, eclipse page for Rahu/Ketu/Sun/Moon, sign pages | 20–40 |

*2028-specific planet copy is drafted from the 2028 data set at approval/rollover; do not reuse 2027 dates in 2028 prose.*

### 4.2 Planet-specific outlines (2027 data facts; 2028 notes for future drafting)

**Sun — `/gochar/2027/sun/`**
- 2027 story: 12 sign ingresses (14 Jan Capricorn … 16 Dec Sagittarius); no retrograde, no combustion. Sun is the reference light for combustion of other planets.
- Special module: “The Sun's monthly journey” — 12 cards (one per sign/month, 25–35 words each) linking roughly to Sankranti months; include Makara entry 14 Jan 21:10 IST as the first. No “Sankranti muhurta” claims.
- Interpretation angle: vitality, visibility, authority, purpose, relationship with father/mentors (traditional, keep light); by house-from-Moon.
- FAQ topics: Does the Sun go retrograde? What is Sankranti in transit terms? How does the Sun's sign change affect my Moon sign? Why is Sun combustion not listed?
- 2028: 12 ingresses (15 Jan Capricorn … 15 Dec Sagittarius); no stations/combustion.

**Moon — `/gochar/2027/moon/`**
- **Monthly-cycle overview only** (D-T08): hero explains the Moon as the fastest graha (~2.3 days per sign; ~27.3-day sidereal circuit), why we track its rhythm monthly rather than listing every crossing, and its special role as the reference for “house from Moon”.
- Special modules: (a) “How to follow the Moon's transit” — a 12-house-from-Moon guide (12 cards, 45–60 words); (b) “A month in the Moon's transit” — a visual cycle diagram (original inline SVG) + short explanation of new/full moon rhythm in transit terms (no panchang muhurta claims); (c) optional “Moon sign calendar” lookup by month (data available; decide if Phase 2 wants it — D-T08). **Do not render 160/161 sign-ingress rows or Moon combustion windows on public pages.**
- 2027/2028 support counts for internal QA: 160 / 161 Moon sign ingresses; 13 / 12 Moon combustion windows (internal only).
- FAQ topics: Why isn't every Moon sign change listed? How long does the Moon stay in a sign? Why isn't Moon combustion shown? How do I find my Moon sign?

**Mars — `/gochar/2027/mars/`**
- 2027 story: starts in Leo; **retrograde 10 Jan (Leo 16.19°) → direct 1 Apr (Cancer 26.69°)**; re-enters Cancer retrograde 10 Mar; back to Leo direct 26 Apr; then Virgo 5 Jul, Libra 24 Aug, Scorpio 8 Oct, Sagittarius 18 Nov, Capricorn 27 Dec. No public combustion window in 2027.
- Special module: “Mars retrograde in Leo & Cancer (Jan–Apr 2027)” — dates, what retrograde means (reviewing conflict, pacing energy), do/don't framing without fear.
- FAQ topics: When is Mars retrograde in 2027? Is Mars combust in 2027? Why does Mars go back into Cancer? What does Mars retrograde mean for my sign?
- 2028 preview for drafting: 8 direct sign changes; no retrograde station in 2028; long combustion window 4 Jan–5 Jun 2028 (17° orb).

**Mercury — `/gochar/2027/mercury/`**
- 2027 story: 3 retrograde cycles — 9 Feb–3 Mar (Aquarius/Capricorn), 10 Jun–5 Jul (Gemini), 7 Oct–28 Oct (Libra/Virgo); 16 sign ingresses; 7 public combustion windows (first clipped from 2026, last continues to 5 Jan 2028). Note the 23 May–30 Jul Gemini stay is long because the middle retrograde loop stays inside Gemini.
- Special module: “Mercury retrograde & combustion in 2027” — present all 3 retrograde loops and all 7 public combustion windows chronologically (3 combustion windows overlap the retrograde loops with the 12° retrograde orb; 4 are direct-motion windows with 14°); explain retrograde as review/re-check/communication, combustion as “close to the Sun: quieter outward expression”; no fatalism and no cliché-only “backup your data” copy — offer original practical framing.
- FAQ topics: How many Mercury retrogrades in 2027? Is Mercury retrograde a bad time to sign? What does Mercury combust mean? Why is Mercury listed combust near the year's start and end?
- 2028: three retro cycles inside single signs (Capricorn 24 Jan–14 Feb; Taurus 21 May–14 Jun; Virgo 19 Sep–11 Oct), 13 sign ingresses, 7 public combustion windows. Draft from 2028 data.

**Jupiter — `/gochar/2027/jupiter/`**
- 2027 story: starts in Leo (retrograde since a December 2026 station before this edition); enters **Cancer retrograde 25 Jan**, stations **direct in Cancer 13 Apr**, returns **Leo 26 Jun**, enters **Virgo 26 Nov**. Cancer is Jupiter's traditional exaltation sign — mention traditionally, without overpromising. Nakshatra ingresses: Ashlesha→Magha 26 Jun, Magha→Purva Phalguni 31 Aug, Purva Phalguni→Uttara Phalguni 4 Nov (plus Magha→Ashlesha retro 25 Jan). Combustion 16 Aug–15 Sep (11°). 4 nakshatra entries in 2027 (Magha→Ashlesha retro 25 Jan; Ashlesha→Magha direct 26 Jun; Magha→Purva Phalguni 31 Aug; Purva Phalguni→Uttara Phalguni 4 Nov).
- Special module: “Jupiter's three-sign journey” — visual timeline (Cancer → Leo → Virgo), what each phase emphasises; “Jupiter in your chart” house guide.
- FAQ topics: Which sign is Jupiter in 2027? When does Jupiter enter Virgo? Is Jupiter retrograde in 2027? What does Jupiter in Cancer mean?
- 2028: Virgo → Leo retrograde 28 Feb; direct in Leo 14 May; re-enters Virgo 24 Jul; enters Libra 26 Dec; nakshatra changes (Uttara Phalguni→Purva Phalguni retro 25 Mar; back 2 Jul; →Hasta 13 Sep; →Chitra 16 Nov); combustion 16 Sep–15 Oct 2028.

**Venus — `/gochar/2027/venus/`**
- 2027 story: 15 sign ingresses; no retrograde in 2027; enters Scorpio on 1 Jan at 23:23 IST, ends the year entering Capricorn 15 Dec; combustion window 6 Jul–17 Sep 2027 (10° orb) runs through Gemini (6–23 Jul), Cancer (23 Jul–16 Aug), Leo (16 Aug–9 Sep) and Virgo (9–17 Sep).
- Special module: “Venus's long combust period (Jul–Sep 2027)” with practical, calm framing; sign-by-sign highlights for the 15 ingresses.
- FAQ topics: Is Venus retrograde in 2027? When is Venus combust in 2027? What does Venus in my 7th house mean?
- 2028: **Venus retrograde 11 May–23 Jun in Taurus** with combustion 27 May–6 Jun (8° orb); enters Taurus 28 Mar, leaves 1 Aug; 10 sign ingresses total. Include retrograde special module in 2028 drafting.

**Saturn — `/gochar/2027/saturn/`**
- 2027 story: **Pisces→Aries 3 Jun**; **retrograde 9 Aug (Aries 3.63°) → direct 24 Dec (Pisces 26.77°)**; **Aries→Pisces 20 Oct**; combustion 21 Mar–25 Apr (15°); nakshatra: Uttara Bhadrapada→Revati 8 Feb, Revati→Ashwini 3 Jun, Ashwini→Revati 20 Oct. Traditional debilitation in Aries — state traditionally, avoid fear.
- Special modules: (a) “Saturn in Aries & back to Pisces” explainer; (b) Sade Sati/Dhaiya status card for all 12 Moon signs with link to full page (this is sign-level, not personal chart); (c) Saturn retrograde explainer.
- FAQ topics: When does Saturn enter Aries in 2027? Is Saturn retrograde in 2027? What is Sade Sati? Which Moon signs are in Sade Sati in 2027? Is Saturn in Aries bad?
- 2028: enters Aries 23 Feb and stays; retrograde 23 Aug (Aries 17.05°), no direct station in 2028; combustion 3 Apr–8 May; nakshatra Revati→Ashwini 23 Feb, Ashwini→Bharani 16 Jun, Bharani→Ashwini retro 2 Nov.

**Rahu — `/gochar/2027/rahu/`**
- 2027 story: mean Rahu in **Capricorn** all year (entered Capricorn retrograde on 5 Dec 2026, 21:27 IST, before this edition); always retrograde, no station, no combustion; nakshatra Dhanishta→Shravana 10 Apr, Shravana→Uttara Ashadha 18 Dec.
- Special module: “Rahu in Capricorn: working with ambition” (original framing around structure/status/ambition, non-fearful); “Rahu in the 12 houses from your Moon”.
- FAQ topics: Which sign is Rahu in 2027? When does Rahu change sign? Why is Rahu always retrograde? What does Rahu in Capricorn mean for my Moon sign?
- 2028: Rahu enters Sagittarius **23 Jun 2028 23:32 IST** (retrograde); nakshatra Uttara Ashadha→Purva Ashadha 25 Aug 2028.

**Ketu — `/gochar/2027/ketu/`**
- 2027 story: mean Ketu in **Cancer** all year (opposite Rahu); nakshatra Ashlesha→Pushya 14 Aug.
- Special module: “Ketu in Cancer: simplifying the emotional and home side of life” (original, gentle framing); “Ketu in the 12 houses from your Moon”.
- FAQ topics: Which sign is Ketu in 2027? When does Ketu enter Gemini? What does Ketu in Cancer mean for my Moon sign? Is Ketu always retrograde?
- 2028: Ketu enters Gemini 23 Jun 2028 23:32 IST (retrograde); nakshatra Pushya→Punarvasu 22 Apr, Punarvasu→Ardra 29 Dec 2028.

---

## 5. Moon-sign pages (12)

### 5.1 Template
Route: `/gochar/{year}/moon-sign/{slug}/` · HI twin under `/hi/gochar/{year}/moon-sign/{slug}/` (slugs `aries` … `pisces`, matching the site's existing sign slugs).

| # | Module | EN heading pattern (HI twin) | Content | Words (EN) |
|---|---|---|---|---|
| 1 | Hero | Aries Moon Sign in Gochar 2027: Your Year Ahead (मेष चंद्र राशि: गोचर 2027 में आपका वर्ष) | Warm, grounded intro 90–130 words: your Moon sign is the reference point; remind reader this is sign-level guidance (not a full birth-chart reading); year tone | 90–130 |
| 2 | Life-area snapshot | 2027 at a glance (2027 एक नज़र में) | 8 life-area cards with quality tone derived from D17 table for the year's main transits + one-line practical cue; each card shows which planet(s)/house(s) drive it; uses Supportive/Neutral/Challenging labels from rules | 8×18–28 |
| 3 | Slow transits for your sign | Jupiter, Saturn & the nodes for your Moon sign (आपकी राशि के लिए गुरु, शनि और राहु-केतु) | Subsections: Jupiter's houses & periods (Cancer→Leo→Virgo 2027); Saturn's houses & Sade Sati/Dhaiya status with dated phases; Rahu/Ketu houses (Capricorn/Cancer 2027). Each 80–120 words | 260–360 |
| 4 | Life areas in depth | Career, money, love, health & more (करियर, धन, प्रेम, स्वास्थ्य और अधिक) | 8 short paragraphs (one per life area), each naming the responsible planet/house and 1–2 dated periods to note; drawn from library and dated transits; ~55–75 words each | 440–600 |
| 5 | Month-by-month | Month by month in 2027 (2027: महीना दर महीना) | 12 blocks: month name, key dated events relevant to this Moon sign (slow-planet changes, fast-planet sign changes in key houses, Mercury retrograde, eclipses; filtered from all public events), 35–60-word guidance paragraph. Generated draft + editorial review | 12×40–70 |
| 6 | Key dates for you | Dates to note for Aries Moon (मेष राशि के लिए याद रखने योग्य तिथियाँ) | Auto-generated bullet list (date IST · event · house from Moon · quality badge); no more than ~18 items to stay scannable; collapsible | 0–60 |
| 7 | Eclipse note | Eclipses and your Moon sign (ग्रहण और आपकी चंद्र राशि) | Which 2027 eclipses fall in which house from this Moon sign and whether visible from India; local visibility caveat; no doom framing | 70–110 |
| 8 | What can you do? | Simple things you can do (कुछ सरल कदम) | 4–5 practical suggestions tied to this sign's year, non-prescriptive | 80–120 |
| 9 | FAQ | FAQs (सामान्य प्रश्न) | 5–6 Q&A per sign (sign-level vs birth chart, Sade Sati status, retrogrades, eclipses, how we calculate) | 220–300 |
| 10 | Related | Explore more (और जानें) | Other Moon signs selector, planet pages for the year's main transits, Sade Sati page, eclipse page | 20–40 |

**Total EN ~1,800–2,400 words; HI must match module-for-module and key-for-key (not machine-translated).**

### 5.2 Life-area lenses (8) — approved mapping from house-from-Moon
These lenses organise the 12 sign pages. They are **editorial framing on top of the D17 table**, not new rules. A planet's house from Moon gives the primary quality; the life areas it touches are those associated with that house (classical house significations in plain modern language):

| Life area | Primary houses from Moon | Secondary houses | Plain-language scope |
|---|---|---|---|
| Career & Work | 10 | 6, 2, 3 | work direction, authority, service, competition, income from work |
| Business & Money | 11, 2 | 7, 8 | gains, networks, savings, partnerships, shared resources |
| Love & Marriage | 7, 5 | 4, 12 | marriage, committed partnership, romance, private life |
| Family & Home | 4 | 2, 3, 9 | home, emotional base, parents/siblings, family support |
| Health & Energy | 1 | 6, 8, 12 | vitality, routines, rest, stress cycles |
| Education & Learning | 5, 9 | 3, 4 | study, higher learning, mentors, skills |
| Children & Creativity | 5 | 9, 4 | children, creative projects, mentoring, play |
| Inner Life & Practice | 9, 12 | 8, 4 | values, teachers, retreat, inner growth, letting go |

Rules for writing a life-area sentence: name the transit/house it comes from (e.g. “Jupiter's stay in your 9th house…”), keep it conditional (“may bring…”, “a useful window for…”), never promise outcomes, never give financial/medical/legal directives.

### 5.3 House-from-Moon reference table for 2027–2028 (data map for editors)
The numbers are the **house from that Moon sign** that the planet occupies in the period shown. Use the dated ingresses for exact switch dates. (Sade Sati = SS; Dhaiya = D.)

| Moon sign | Jupiter 2027: Cancer (from 25 Jan) → Leo (26 Jun) → Virgo (26 Nov) | Saturn 2027: Pisces → Aries (3 Jun) → Pisces (20 Oct) | Rahu 2027 (Ketu) | Jupiter 2028: Virgo → Leo (28 Feb retro) → Virgo (24 Jul) → Libra (26 Dec) | Saturn 2028: Pisces (to 23 Feb) → Aries (from 23 Feb) | Rahu 2028: Capricorn → Sagittarius (23 Jun) (Ketu) | 2027–28 Saturn phase (from Moon) |
|---|---|---|---|---|---|---|---|
| Aries (मेष) | 4 → 5 → 6 | 12 → 1 → 12 | 10 (4) | 6 → 5 → 6 → 7 | 12 → 1 | 10 → 9 (4 → 3) | **SS** rising (to 3 Jun 2027) → peak (3 Jun–20 Oct 2027) → rising (20 Oct 2027–23 Feb 2028) → peak (from 23 Feb 2028) |
| Taurus (वृषभ) | 3 → 4 → 5 | 11 → 12 → 11 | 9 (3) | 5 → 4 → 5 → 6 | 11 → 12 | 9 → 8 (3 → 2) | **SS** rising from 3 Jun 2027 (folded gap 20 Oct 2027–23 Feb 2028 during Saturn's Pisces dip; resumes 23 Feb 2028) |
| Gemini (मिथुन) | 2 → 3 → 4 | 10 → 11 → 10 | 8 (2) | 4 → 3 → 4 → 5 | 10 → 11 | 8 → 7 (2 → 1) | — |
| Cancer (कर्क) | 1 → 2 → 3 | 9 → 10 → 9 | 7 (1) | 3 → 2 → 3 → 4 | 9 → 10 | 7 → 6 (1 → 12) | — |
| Leo (सिंह) | 12 → 1 → 2 | 8 → 9 → 8 | 6 (12) | 2 → 1 → 2 → 3 | 8 → 9 | 6 → 5 (12 → 11) | **D** 8th during Saturn's Pisces periods (to 23 Feb 2028); 9th while Saturn is in Aries (3 Jun–20 Oct 2027) |
| Virgo (कन्या) | 11 → 12 → 1 | 7 → 8 → 7 | 5 (11) | 1 → 12 → 1 → 2 | 7 → 8 | 5 → 4 (11 → 10) | **D** 8th from 23 Feb 2028 |
| Libra (तुला) | 10 → 11 → 12 | 6 → 7 → 6 | 4 (10) | 12 → 11 → 12 → 1 | 6 → 7 | 4 → 3 (10 → 9) | — |
| Scorpio (वृश्चिक) | 9 → 10 → 11 | 5 → 6 → 5 | 3 (9) | 11 → 10 → 11 → 12 | 5 → 6 | 3 → 2 (9 → 8) | — |
| Sagittarius (धनु) | 8 → 9 → 10 | 4 → 5 → 4 | 2 (8) | 10 → 9 → 10 → 11 | 4 → 5 | 2 → 1 (8 → 7) | **D** 4th during Saturn's Pisces periods (to 23 Feb 2028); 5th while Saturn is in Aries (3 Jun–20 Oct 2027) |
| Capricorn (मकर) | 7 → 8 → 9 | 3 → 4 → 3 | 1 (7) | 9 → 8 → 9 → 10 | 3 → 4 | 1 → 12 (7 → 6) | **D** 4th from 23 Feb 2028 |
| Aquarius (कुम्भ) | 6 → 7 → 8 | 2 → 3 → 2 | 12 (6) | 8 → 7 → 8 → 9 | 2 → 3 | 12 → 11 (6 → 5) | **SS** setting during Saturn's Pisces periods (folded gap 3 Jun–20 Oct 2027 while Saturn is in Aries/3rd); exits 23 Feb 2028 |
| Pisces (मीन) | 5 → 6 → 7 | 1 → 2 → 1 | 11 (5) | 7 → 6 → 7 → 8 | 1 → 2 | 11 → 10 (5 → 4) | **SS** peak (Pisces periods) ↔ setting (Aries periods); window continues beyond 2028 |

*Reading example (Aries): Jupiter starts 2027 in Cancer, the 4th from Aries, enters Leo (5th) on 26 Jun 2027 and Virgo (6th) on 26 Nov 2027. Saturn is in the 12th (Pisces) until 3 Jun 2027, in the 1st (Aries) until 20 Oct 2027, then in the 12th until moving back to Aries on 23 Feb 2028. In the Saturn 2028 column the first number is the continuation of Pisces (1 Jan–23 Feb 2028); the number after the arrow is from 23 Feb 2028. This table is a planning aid only; pages must compute houses and phase windows from the generated data + `sadeSati()`.*

### 5.4 Sign-level editorial cues (planning notes, not final copy)
- **Aries:** Sade Sati rising → peak → rising; keep tone steady and practical; emphasise self-care, patience and steady effort rather than fear. Jupiter visits 4th → 5th → 6th.
- **Taurus:** Sade Sati begins 3 Jun 2027 (rising, 12th house) with a retro gap; Jupiter 3rd → 4th → 5th.
- **Gemini:** no Sade Sati/Dhaiya; Jupiter 2nd → 3rd → 4th; Rahu/Ketu on 8th/2nd axis; Mercury (your ruler) three retro cycles get extra clarity.
- **Cancer:** Jupiter enters own sign Cancer on 25 Jan 2027 (1st house from Moon; traditional exaltation) — a major positive anchor; Saturn 9th → 10th; Rahu/Ketu 7th/1st axis invites balance in relationships.
- **Leo:** Dhaiya (8th) while Saturn is in Pisces, ending 23 Feb 2028 (not during Saturn's Aries stay 3 Jun–20 Oct 2027); Mars retrograde Jan–Apr (Leo → Cancer → Leo); Jupiter in 12th → 1st → 2nd.
- **Virgo:** Dhaiya (8th) from 23 Feb 2028; Jupiter 11th → 12th → 1st; Mercury retrograde cycles.
- **Libra:** Jupiter 10th → 11th → 12th; Saturn 6th → 7th; nodes on 4th/10th axis.
- **Scorpio:** Jupiter 9th → 10th → 11th; Saturn 5th → 6th.
- **Sagittarius:** Dhaiya 4th while Saturn is in Pisces, ending 23 Feb 2028 (not during Saturn's Aries stay 3 Jun–20 Oct 2027); Jupiter (ruler) 8th → 9th → 10th.
- **Capricorn:** Dhaiya 4th from 23 Feb 2028; Jupiter 7th → 8th → 9th; Saturn (ruler) 3rd → 4th.
- **Aquarius:** Sade Sati setting during Saturn's Pisces periods, with a folded gap 3 Jun–20 Oct 2027 (Saturn in Aries = 3rd); exits Sade Sati 23 Feb 2028; Saturn 2nd → 3rd; Jupiter 6th → 7th → 8th.
- **Pisces:** Sade Sati peak (Saturn in Pisces = 1st) alternating with setting (Saturn in Aries = 2nd) through 2027–2028; the window continues beyond 2028; Saturn 1st → 2nd; Jupiter 5th → 6th → 7th.

---

## 6. Sade Sati & Dhaiya page (`/gochar/{year}/sade-sati/`)

**Goal:** explain Saturn's two best-known long transits calmly and clearly, and let the reader check only their **Moon sign** status for 2027 (with 2028 pre-generated status as “next year” context).

| # | Module | EN heading (HI twin) | Content | Words (EN) |
|---|---|---|---|---|
| 1 | Hero | Sade Sati & Dhaiya in 2027 (2027 में साढ़े साती और ढैया) | Plain definition in 80–110 words: Saturn in 12th/1st/2nd from Moon = Sade Sati (~7.5 yrs); 4th or 8th = Dhaiya; this page uses your Moon sign only; not a verdict | 80–110 |
| 2 | How it works | How Sade Sati is counted (साढ़े साती कैसे गिनी जाती है) | Original explanation with a simple inline SVG (12-sign ring / Moon sign + 12th, 1st, 2nd, 4th, 8th highlighted); three phases: rising (12th), peak (1st), setting (2nd); Dhaiya 4th/8th; dip rule in plain language (brief retrograde returns don't start a new cycle) | 180–260 |
| 3 | 2027 status by Moon sign | Who is in Sade Sati or Dhaiya in 2027? (2027 में कौन साढ़े साती या ढैया में है?) | 12-row table/cards: Moon sign · status (SS phase / Dhaiya house / none) · dated windows from engine · link to sign page. **Data from `sadeSati()`**, not hand-typed. 2027: Aries, Taurus, Pisces, Aquarius in SS; Sagittarius, Leo, Capricorn, Virgo in Dhaiya (see §4.7 of rules doc for date spans). 2028 change note (23 Feb 2028). | 160–220 + labels |
| 4 | Phase look | What each phase traditionally emphasises (प्रत्येक चरण का सरल अर्थ) | Original, non-fearful description of rising/peak/setting and 4th/8th Dhaiya; practical suggestions (slow decisions, health routines, honest communication, simplifying commitments); no doom imagery | 220–300 |
| 5 | What it does not mean | What Sade Sati does not mean (साढ़े साती का अर्थ क्या नहीं है) | Myth-busting: it is a 7.5-year Saturn cycle affecting everyone with those Moon signs; it doesn't cancel good transits or guarantee hardship; not a reason to stop living/decisions | 140–190 |
| 6 | Things you can do | Simple ways to work with Saturn (शनि के साथ काम करने के सरल तरीके) | 5–6 practical, ethical suggestions; no fear, no expensive-remedy selling; optional generic traditional practices framed as cultural, not guarantees | 130–180 |
| 7 | FAQ | FAQs (सामान्य प्रश्न) | 6–8 Q&A: What is Sade Sati? How long does it last? Is it only for Aries/Taurus/Pisces/Aquarius this year? What is Dhaiya? What about the 2027 Saturn dip back into Pisces? Does it apply to my Sun sign or Moon sign? | 300–400 |

**Guardrails:** Sade Sati/Dhaiya content follows the same bilingual editorial review and admin publish workflow as every other Gochar page. **Owner direction (25 Dec 2026): no Jyotishi sign-off process or function is required.** The existing internal engine flag is never shown publicly and public copy must not claim to be ?verified?. Never use ?danger zone?, ?curse?, ?ruin?, ?bad luck? or fear-driven copy. Avoid promising that rituals cancel the transit. Link only within the site.

---

## 7. Eclipses & sky events page (`/gochar/{year}/eclipses/`)

**Goal:** one trustworthy page for the year's five eclipses with correct India visibility, plus calm traditional context; later linked from/to the site's Festivals pages.

| # | Module | EN heading (HI twin) | Content | Words (EN) |
|---|---|---|---|---|
| 1 | Hero | Eclipses in 2027: Dates, Visibility from India & Meaning (2027 में ग्रहण: तिथियाँ, भारत से दृश्यता और अर्थ) | 70–100 words: what an eclipse is astronomically; why location matters; promise of accurate IST times and honest visibility; safe-viewing line | 70–100 |
| 2 | At a glance | 2027 eclipses at a glance (2027 के ग्रहण एक नज़र में) | 5 cards (table on desktop): date & peak IST · solar/lunar · global type · visible from India? · local highlight (e.g. “partial from all India, 8% in Delhi”). No clickbait | 100–160 (labels + short lines) |
| 3 | Event details | Each eclipse in detail (प्रत्येक ग्रहण का विवरण) | 5 sections (one per eclipse, generated per edition): what happens astronomically; exact peak IST; where on Earth the global peak occurs in plain region terms; India visibility (city table with 10 reference cities, expandable; New Delhi row open by default); for lunar: phase semidurations → local/global contacts in IST; for solar: local partial begin/peak/end and area obscuration for visible reference cities; explicit “not visible from India” for the 2 invisible events | 5×85–130 |
| 4 | How visibility works | Why location changes what you see (स्थान से दृश्यता क्यों बदलती है) | Short explainer: eclipse is visible where Sun/Moon are above the horizon and alignment covers that location; geometric horizon (no refraction), city-centre reference points; nearby places may differ slightly; never assume a global total eclipse is total everywhere | 120–170 |
| 5 | Viewing safety | Viewing eclipses safely (सुरक्षित ग्रहण दर्शन) | Clear safety guidance: never look at the Sun without certified solar filters; ordinary sunglasses/home filters are unsafe; lunar eclipses are safe to watch directly; local horizon/weather caveats. Keep non-medical, practical | 90–130 |
| 6 | Traditional meaning | Eclipses in the Gochar view (गोचर दृष्टि से ग्रहण) | Short, calm traditional context: eclipses are tied to the lunar nodes Rahu/Ketu; traditional texts treat eclipse periods as sensitive for reflection and routine care, not doom; the effect is not equal everywhere and visibility is personal; no “do this ritual or else” claims. Link to Rahu/Ketu pages | 130–180 |
| 7 | Calendar link | Eclipses & festivals (ग्रहण और पर्व) | Placeholder for in-site link to matching Festivals/Panchang pages once the integration exists; no external link; if not yet live, omit gracefully | 15–30 |
| 8 | FAQ | FAQs (सामान्य प्रश्न) | 5–6 Q&A: Will the 2027 solar eclipse be visible from India? Is the 2 Aug 2027 eclipse total in India? What is a penumbral eclipse? Why does the 18 Jul 2027 lunar eclipse barely show? Are eclipses in 2028 visible from India? (Keep year-specific answers generated from data) | 240–330 |

**2027 event set to describe (from data):** 6 Feb annular solar (not visible India) · 21 Feb penumbral lunar (visible, subtle) · 18 Jul penumbral lunar (visible, barely perceptible) · 2 Aug total solar globally (**partial only** from India) · 17 Aug penumbral lunar (not visible India). **2028:** 12 Jan partial lunar (not visible) · 26 Jan annular solar (not visible) · 6 Jul partial lunar (visible) · 22 Jul total solar globally (**partial only** from far-south India/Andaman) · 31 Dec total lunar (visible, headline). Note “10 reference cities” list: New Delhi, Mumbai, Kolkata, Chennai, Bengaluru, Guwahati, Ahmedabad, Leh, Port Blair, Kanyakumari; city names are data labels (both languages).

---

## 8. Engagement extras (all original, all on our own backend)

| Extra | Route / surface | Content outline | Requirements |
|---|---|---|---|
| Add to calendar | `.ics` download for full-year public events and per-planet subsets (e.g. `/gochar/2027/calendar.ics`, `/gochar/2027/jupiter/calendar.ics`) | One VEVENT per dated public event; entries = sign ingresses (non-Moon), slow-planet nakshatra ingresses, stations, clipped combustion windows, eclipses; title in selected language; short description with link; timezone IST; stable UID derived from event ID + edition; DTSTAMP from build time | Works in major calendar apps; no external service; clipped windows use clipped start/end; eclipse entries note “not visible from India” where applicable; no draft/unpublished years |
| Share cards | Server/build-generated OG image + share card (SVG rendered to PNG by our own code; no external image/font/CDN) | Year card: “Planetary Transit 2027” + 3 headline dates; planet card: key dates; Moon-sign card: sign + 3 highlights; bilingual variants | Locale-specific; text never overflows; brand logo from local assets; safe area; alt text; no claim “verified”; no external URL shorteners |
| Printable summary | `/gochar/{year}/print/` (print stylesheet) | Two-page sheet: page 1 year key dates + slow-planet box; page 2 my Moon sign (if selected) snapshot + Sade Sati status + eclipses with India visibility; footer note on method/IST | No client JS needed to print; black-on-white; links shown as in-site headings not long URLs; works EN & HI; `noindex` |
| FAQs | On each page type | Visible Q&A, generated from FAQ bank + date data for year-specific answers; 4–8 per page; answers 35–70 words | Bilingual pairs; no duplicates across pages without canonical placement; FAQPage structured data only for visible Q&A |
| “What should I do?” | Block on overview, planet, sign, Sade Sati & eclipse pages | 3–5 practical, ethical suggestions per context; calm and actionable (e.g. track dates, use retrograde for review, prepare documents, rest during eclipse/combustion, verify facts); no superstition-selling, no product upsell tied to fear | All original; no deterministic tips; no medical/legal/financial advice |
| Next-transit countdown | Overview, planet pages, sign page | Server-rendered next event text + progressive client refresh; handles pre-edition/rollover moments; “the year has ended” graceful fallback | No external API; time in IST; accessible text not only ticking numbers |
| My Moon sign memory | localStorage | Stores chosen sign slug only; used for highlights and default on sign picker; clear/local-only notice; no personal data | Progressive enhancement; site works without it; no cookies/trackers unless existing site consent covers it |

*Phase 4/5 design & implementation must pull Modern Web Guidance guides for calendar/download/share/copy interactions and record the guide IDs in the handoff (per `frontend/AGENTS.md`).*

---

## 9. Reusable EN + HI interpretation library (keys, counts, word budgets)

Phase 3 authors this library once in both languages so annual pages are assembled from approved, locale-identical units rather than rewritten from scratch. **No prose is written in Phase 1** — this is the key contract and word budget for approval.

### 9.1 Library families
| # | Family | Key pattern | Units (EN+HI pairs) | Target EN words/unit | Used on |
|---|---|---|---|---|---|
| 1 | Planet in sign | `lib.planet_sign.{planet}.{sign}` (`planet` ∈ sun, moon, mars, mercury, jupiter, venus, saturn, rahu, ketu; `sign` ∈ aries…pisces) | 9 × 12 = **108** | 25–40 | Planet pages §4.1 module 6; Moon-sign slow-transit cards; share cards |
| 2 | Planet in house from Moon | `lib.planet_house.{planet}.{house}` (`house` 1–12) | 9 × 12 = **108** | 35–55 | Planet pages §4.1 module 5; Moon-sign life-area paragraphs |
| 3 | House theme | `lib.house_theme.{house}` | **12** | 20–35 | House guide intros; life-area mapping; Sade Sati/Dhaiya explainers |
| 4 | Life-area lens | `lib.life_area.{area}` (`career`, `business_money`, `love_marriage`, `family_home`, `health_energy`, `education_learning`, `children_creativity`, `inner_life`) | **8** | 25–40 | Moon-sign pages §5.1 modules 2 & 4 |
| 5 | Nakshatra transit | `lib.nakshatra_transit.{nakshatra}` (27 nakshatras, canonical engine order Ashwini → Revati) | **27** | 25–40 | Slow-planet nakshatra ingress cards; current-nakshatra panel |
| 6 | Retrograde explainer | `lib.retro.general` + `lib.retro.{planet}` (Mercury, Mars, Jupiter, Venus, Saturn) | **6** | 50–80 | Retrograde calendar; planet special modules |
| 7 | Combustion explainer | `lib.combust.general` + `lib.combust.{planet}` (Mars, Mercury, Jupiter, Venus, Saturn) | **6** | 45–70 | Combustion calendar; planet special modules; FAQs |
| 8 | Saturn phase | `lib.saturn_phase.{rising,peak,setting,dhaiya_4,dhaiya_8}` | **5** | 50–80 | Sade Sati & Dhaiya page; Saturn page; Moon-sign Saturn cards |
| 9 | Eclipse explainer | `lib.eclipse.{solar_total,solar_annular,solar_partial,lunar_total,lunar_partial,lunar_penumbral}` + `lib.eclipse.visibility.{visible_from_india,partial_from_india,not_visible_from_india}` + `lib.eclipse.safety` | **10** | 35–65 (safety 60–90) | Eclipse cards, detail sections, safety block |
| 10 | FAQ blocks | `lib.faq.{topic}` — topics: `what_is_gochar`, `why_dates_differ`, `house_from_moon`, `retrograde`, `combustion`, `eclipse_visibility`, `sade_sati`, `dhaiya`, `moon_sign_vs_birth_chart`, `moon_cycle`, `nakshatra_transit`, `nodes` | **12** | 35–70 | FAQ modules all pages (date/number slots inserted from data) |
| 11 | Practical suggestions | `lib.practical.{context}` — contexts: `year`, `sun`, `moon`, `mars`, `mercury`, `jupiter`, `venus`, `saturn`, `rahu`, `ketu`, `sade_sati`, `eclipses`, `moon_sign` | **13** | 3–5 bullets × 10–20 | “What can you do?” blocks and printable summary |

**Interpretation subtotal:** 108 + 108 + 12 + 8 + 27 + 6 + 6 + 5 + 10 + 12 + 13 = **315 EN/HI pairs** (630 strings), roughly 10,000–14,000 EN words total across the library (never all on one page).

### 9.2 Annual template frames and UI chrome (also bilingual pairs)
| Family | Key pattern | Units | Purpose |
|---|---|---|---|
| Dynamic page frames | `lib.template.{frame}` — frames: `year_hero`, `year_month`, `year_highlight`, `planet_hero`, `planet_meaning`, `planet_special`, `moon_sign_hero`, `moon_sign_life_area`, `moon_sign_month`, `moon_sign_key_date`, `sade_sati_status`, `eclipse_local`, `faq_answer_year`, `print_summary` | **14** | Original sentence frames with validated placeholders; filled at generation time from data and the approved library. Each EN/HI frame + slots re-reviewed when template schema changes. |
| UI/structure labels | `ui.gochar.*` — menu label, edition ribbon, section headings, table headers, badge labels, buttons (calendar/share/print), accessibility labels, archive text, disclaimer/method note | **~90** | Exact bilingual parity; most are short labels (2–8 words), method/safety notes 40–80 words. Final key freeze in Phase 3. |

**Total Phase 3 authoring target:** 315 interpretation pairs + 14 template frames + ~90 UI keys, all with an EN and HI row. Repository totals are checked by the parity test, not by eye.

### 9.3 Placeholder and data-binding contract
- Placeholders use `{lower_snake}` with a fixed registry: `{planet}`, `{planet_hi}`, `{sign}`, `{sign_hi}`, `{house}`, `{nakshatra}`, `{nakshatra_hi}`, `{pada}`, `{date_ist}`, `{time_ist}`, `{direction}`, `{station_type}`, `{quality_label}`, `{phase_label}`, `{eclipse_type}`, `{visibility_label}`, `{city}`, `{city_hi}`, `{year}`, `{next_year}`. The parity test asserts EN and HI rows have **identical placeholder sets** and identical count.
- `{quality_label}` is never free text: it resolves to `ui.gochar.badge.{supportive|neutral|challenging}` after applying D17 rules; `{visibility_label}` resolves to the eclipse visibility label family. Prose rows must not hard-code “good/bad” verdicts for a transit whose Vedha status can change by date.
- All dates, times, signs, houses, nakshatras, combustion/retrograde spans and local eclipse facts come from the edition data, not from library prose. Library units describe stable meaning; templates supply dates and context.
- Authoring rule: write EN directly in clear, calm, modern English (no classical-translation pastiche), then write **new Hindi** for the same unit from the concept — no machine translation, no transliteration padding, no English fallback. Preserve the glossary in §2.2 and keep the tone non-fatalistic.
- Storage proposal (Phase 2): a content-library table with `key`, `locale` (`en`/`hi`), `text`, `version`, `status` (`draft`/`approved`), `updated_at`, `updated_by`; annual editions snapshot the library version they used so later edits cannot silently change published years.

---

## 10. SEO, metadata, structured data and URL rules (D18-compatible)

| Rule | Requirement |
|---|---|
| Indexable set | Only `published` editions are indexable: `/gochar/` (current edition), `/gochar/{year}/`, planet pages, Moon-sign pages, Sade Sati/Dhaiya, eclipses, archive index. Drafts/pre-generated future editions are `noindex` until published; print, calendar, share-image and API utility routes are `noindex`/not in sitemap. |
| Canonical | Every page self-references its trailing-slash canonical. `/gochar/` is the stable current-edition URL and 200s directly (no redirect chain); `/gochar/{year}/` pages keep their year. Language alternates: `en-IN`, `hi-IN`, `x-default` → EN; mechanical `/hi` twin preserves year, planet/sign, anchor. |
| Title formula (EN) | Year: `Planetary Transit {year}: Gochar Dates & Meaning` + brand suffix. Planet: `{Planet} Transit {year}: Dates, Retrograde & Meaning`. Moon sign: `{Sign} Moon Sign Gochar {year}: Year Ahead`. Sade Sati: `Sade Sati {year}: Status by Moon Sign & Dates`. Eclipse: `Eclipses in {year}: India Visibility & Dates` + brand suffix (D18 brand policy); ≤ ~60 chars before suffix ideally, never stuffed. |
| Title formula (HI) | Year: `ग्रह गोचर {year}: प्रमुख गोचर तिथियाँ और अर्थ`; Planet: `{ग्रह} गोचर {year}: तिथियाँ, वक्री और अर्थ`; Moon sign: `{राशि} चंद्र राशि गोचर {year}`; Sade Sati: `साढ़े साती {year}: चंद्र राशि अनुसार स्थिति और तिथियाँ`; Eclipse: `{year} में ग्रहण: भारत से दृश्यता और तिथियाँ` + brand suffix. Keep proper nouns from the approved Hindi glossary. |
| Meta description | 140–160 EN characters (HI 120–160 characters/Devanagari graphemes), unique per page, states what the page gives (dated list / status / meaning) not hype. Never “verified”, “100% accurate”, “guaranteed”. |
| Headings | One `<h1>` per page; chronological `<h2>/<h3>` hierarchy; module headings from the same bilingual UI keys; tables have captions/header cells; timeline/visual diagrams have equivalent accessible text. |
| Structured data | `WebPage`/`Article` (site-appropriate), `BreadcrumbList`, `FAQPage` only for visible Q&A, `Dataset`/`Event` only if fields are truthful and complete. Dates in ISO 8601 with `+05:30`; no invented ratings, reviews, awards, author credentials or “verified” claims. Keep structured data in the same language as the page. |
| Sitemap & robots | Published EN + HI URLs only; lastmod from publish/update time; archive years stay included; future draft editions excluded until publish; no sitemap entries for `/print/`, `.ics`, APIs or OG images. |
| Social cards | Locally generated OG/Twitter image per page type and locale (EN/HI), localized `og:locale` (`en_IN`/`hi_IN`) + alternate; image alt text; no external fonts/CDN/URL shorteners; server-rendered meta from edition data. |
| Internal links | Every page reachable within ≤ 3 clicks from `/gochar/{year}/`; cross-link planet ↔ Moon sign ↔ Sade Sati ↔ eclipse ↔ Kundli/Current Transit Chart ↔ Festivals (when live) ↔ archive. Anchor text is descriptive and localized; no doorway pages. |
| Rollover/404 | After 1 Dec rollover, `/gochar/` shows the new default edition; previous year pages remain live and canonical to their own year with an “archive edition” banner. Unknown/unpublished year returns 404 with links to current edition; no soft-404. |
| Forbidden in all public metadata | Source names/URLs, `SR-xx`, tolerances/deltas, “verified”, third-party site/app names, unsupported accuracy claims, external links/scripts/fonts/images. FAQ schema mirrors visible text only. |

---

## 11. Originality, safety and no-leakage guardrails for Phase 3+

1. **Clean-room writing:** authors work from this outline, the approved glossary and generated data only — not from open competitor pages or translation snippets. No copying, close paraphrase, table structure or illustration from any source. Before publication, run an originality check against the source-register excerpts and flagged competitor leads; record the check in the editorial log.
2. **No external anything:** public HTML, CSS, JS, JSON payloads, OG images, `.ics` files and content-library rows contain no external URLs/links, site/app/person names, APIs, scripts, embeds, trackers, iframes, external fonts or third-party images. Only same-site links (relative paths or the site's own origin) and original inline SVG/SVG-rendered-by-us art. Add a build/test lint for external URL schemes, `www`-prefixed domains, `SR-\d`, `C-\d\d`, `<script src=`, external `@import`/`url(`, and “verified” in public rows.
3. **Evidence stays internal:** verification checks, signed deltas, tolerances, source IDs, internal Moon data and generation audit logs are never included in public API responses or client payloads. The public generator selects only public fields; unit tests assert forbidden keys are absent.
4. **No fear-selling:** no death, disease, accident, bankruptcy, divorce, infertility or ?curse? framing; no guaranteed results; no ?remedy will cancel the transit? claims; no medical/legal/mental-health/financial directives. Sade Sati/Dhaiya content describes phases as traditional themes and encourages calm, practical choices; like all Gochar prose it passes bilingual editorial review before publish, with **no Jyotishi sign-off function**.
5. **Eclipse copy:** always pair every eclipse with its **India local visibility** (visible / partial only / not visible) and viewing safety. Never call a globally total/annular solar eclipse total/annular from India when the local view is partial. Penumbral grazes are described as subtle. The 18 Jul 2027 lunar event is “barely perceptible”; 2 Aug 2027 and 22 Jul 2028 solar events are “partial only” from India (22 Jul 2028 confined to far-south India/Andaman). Lunar eclipses are safe to view directly; solar viewing requires certified solar filters — never look at the Sun without proper protection.
6. **Bilingual integrity:** zero untranslated EN sentences in HI body copy; no mixed-language headings; numerals/time format as agreed in §2.1; Devanagari nakshatra/sign/planet names verified by a Hindi editorial reviewer; line-break/overflow tested for long Hindi labels.
7. **Illustration policy:** all diagrams are original inline SVG created for this site (sign ring, house-from-Moon wheel, retrograde timeline, eclipse geometry, cycle diagram). Existing project icon set stays for generic UI chrome per D19; no new icon packs, stock art, traced classical art or AI-generated images with external provenance. Provide text alternatives for every diagram.
8. **Annual editorial gate:** generated yearly pages are always drafts until human review; auto-publish is forbidden. Admin overrides are audited; library changes versioned. If a check fails or source data is missing, fail closed and alert the admin — never publish partial annual data.

---

## 12. Phase 1 approval checklist and handoff to Phase 2

| Check | Status / owner action |
|---|---|
| Approve D-T01–D-T16 in `README.md` (edition, rollover, engine settings, D17 rules, exclusions, labels, verification policy, workflow, routes, copy guardrails) | Pending owner approval |
| Approve EN/HI labels: “Planetary Transit 2027” / “ग्रह गोचर 2027”; “Planetary Transit Centre (Gochar)” / “ग्रह गोचर केंद्र” | Pending owner approval |
| Approve D-T08 Moon page approach (monthly-cycle overview; optional monthly Moon-sign calendar lookup if wanted) | Pending owner approval |
| Approve D-T09 Sade Sati/Dhaiya framing; no Jyotishi sign-off process or function | Approved 25 Dec 2026 |
| Approve this library key contract/counts or request adjustments before Phase 3 writing begins | Pending owner approval |
| Confirm no external assets/links/names anywhere public; internal register never shipped | Pending owner approval |
| Confirm Phase 2 (John/Winston) should proceed only after this gate | Blocked until approval |

**Phase 2 input pack:** `01-rules-and-methodology.md`, `02-verified-date-set.md`, `03-verified-transit-dates.json`, this outline, `05-source-register-internal.md`, `06-competitor-structure-analysis.md`, `07-risk-register.md`, plus existing `backend/src/engine/*`, `backend/src/horoscope/rules.ts`, `backend/wrangler.jsonc`, `frontend/src/lib/i18n.ts`, `frontend/src/data/navigation.ts` and `frontend/AGENTS.md` for planning constraints. Phase 2 must produce the data model, public/internal API split, generator/verification pipeline, rollover logic, cron/email/admin review workflow and migration plan (with Supabase backup before any DB change). No implementation before Phase 2/owner gate.

---

*End of `04-content-outline-en-hi.md`. Phase 1 deliverable only — no public prose written yet.*