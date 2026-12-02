# Muhurat finder rule review

The finder screens calendar windows for ten events using the selected place and
an inclusive range of Vedic days. It evaluates half-open intervals from local
sunrise through the next sunrise. A window can start after dark or end on the
following civil date. The UI labels those endpoints with their local date.

## Daily timing conventions

- Rahu Kaal, Yamaganda and Gulika use proportional daylight eighths. The
  corrected Sunday-through-Saturday Yamaganda sequence is 5, 4, 3, 2, 1, 7, 6.
  [Rahu Kaal method](https://www.drikpanchang.com/panchang/rahu-kaal.html)
  · [December 2 New Delhi day table](https://www.drikpanchang.com/panchang/day-panchang.html?date=02%2F12%2F2026)
  · [December 3 New Delhi day table](https://www.drikpanchang.com/panchang/day-panchang.html?date=03%2F12%2F2026)
- Today lists the middle daylight fifteenth as Abhijit on eligible weekdays
  and omits it on Wednesday. Brahma Muhurta uses the second-last fifteenth
  of the preceding night. Choghadiya uses eight equal portions of daylight
  and eight of the following night.
  [Abhijit](https://www.drikpanchang.com/muhurat/daily/abhijit-muhurat.html)
  · [Day and night Muhurta divisions](https://www.drikpanchang.com/muhurat/daily/do-ghati-muhurat.html)
  · [Choghadiya](https://www.drikpanchang.com/muhurat/choghadiya.html)
- Dur Muhurta uses weekday-specific fifteenths, including Tuesday's night
  slot. Varjyam uses four-sixtieth portions of each complete nakshatra
  passage. Both Mula offsets are included. A Varjyam period crossing sunrise
  retains its full boundary times on both affected days.
  [Thyajyam table](https://www.drikpanchang.com/tutorials/panchang-utilities/nakshatra-thyajyam.html)
  · [December 9](https://www.drikpanchang.com/panchang/day-panchang.html?date=09%2F12%2F2026)
  · [December 10](https://www.drikpanchang.com/panchang/day-panchang.html?date=10%2F12%2F2026)
- The finder subtracts Rahu, Yamaganda, Gulika, Dur Muhurta and Varjyam
  from the event intervals. This is Vyotish's conservative daily overlay.
  Published event calendars may give the wider interval before this step.
  The finder never inserts a separate Abhijit window.
  [Calendar avoidance factors](https://www.drikpanchang.com/panchang/panchang-dina-shuddhi.html)

## Event profiles

Each active Supabase profile contains structured criteria, English and Hindi
reason text, and source pointers per criterion. The migration installs one
profile per event and deactivates the three original sample rows.

| Event | Calendar criteria applied | Reference tradition |
| --- | --- | --- |
| Marriage | Nakshatra, solar month, Chaturmas, Adhika and Kshaya, yoga and karana, Jupiter and Venus limits | [Drik election method](https://www.drikpanchang.com/shubh-dates/info/choosing-auspicious-marriage-date.html) |
| Engagement | Betrothal nakshatra set | [Muhurta Chintamani 6.10](https://vedicreserve.miu.edu/jyotish/muhurta_cintamani.pdf#page=27) |
| Griha Pravesh | Weekday, non-Rikta tithi excluding Amavasya, nakshatra, Amanta month and planetary limits | [Muhurta Chintamani 13](https://vedicreserve.miu.edu/jyotish/muhurta_cintamani.pdf#page=57) · [Drik results and exclusions](https://www.drikpanchang.com/shubh-dates/griha-pravesh-dates-with-muhurat.html?geoname-id=1261481&year=2026) |
| Vehicle purchase | Almanac's tithis and nakshatras | [Hindu Council of Australia almanac, p. 2](https://www.mypanchang.com/2026pdfs/2026Darwin-NT-Australia-HCA.pdf#page=2) |
| Property purchase | Raman's land-purchase weekdays, tithis and nakshatras | [B. V. Raman, chapter XII](https://ved.bz/_jyotish/books/muhurtha.html) |
| Business start | Shop-opening weekdays, tithis and nakshatras | [Muhurta Chintamani 2.17, IGNOU edition](https://egyankosh.ac.in/bitstream/123456789/95212/1/Block-4.pdf#page=56) |
| Naamkaran | Weekday, tithi, nakshatra, and early daylight through the start of Aparahna | [Drik Namakarana](https://www.drikpanchang.com/shubh-dates/sanskara/namakarana/namakarana-dates-with-muhurat.html?date=19%2F11%2F2026) |
| Mundan | Weekday, tithi, nakshatra, solar month, ordinary lunar month, daylight, and planetary limits | [Drik Mundana](https://www.drikpanchang.com/shubh-dates/sanskara/mundana/mundana-dates-with-muhurat.html?date=17%2F10%2F2026) |
| Annaprashan | Weekday, tithi, nakshatra, and daylight through local midday | [Drik Annaprashana](https://www.drikpanchang.com/shubh-dates/sanskara/annaprashana/annaprashana-dates-with-muhurat.html?date=18%2F09%2F2026) |
| Travel | Raman's preferred tithis and nakshatras, plus favourable Choghadiya including Char | [B. V. Raman, chapter XIV](https://ved.bz/_jyotish/books/muhurtha.html) · [Choghadiya](https://www.drikpanchang.com/muhurat/choghadiya.html) |

## Comparison and review limits

- Marriage uses the publisher's choice to avoid blanket Tuesday, Saturday
  and tithi bans. The finder excludes the full restricted yoga where a
  different variant rejects only the Visha Ghati portion.
  [Marriage selection](https://www.drikpanchang.com/shubh-dates/info/choosing-auspicious-marriage-date.html)
  · [Yoga variants](https://www.drikpanchang.com/panchang/yoga/prohibited-marriage-yoga.html)
- New Delhi and Mumbai marriage windows on December 12, 2026 reach the
  same overnight nakshatra boundary, within two minutes of the published
  times. Griha Pravesh excludes Chaturthi on that date. Daily exclusions
  shorten both sets. Published tables display rounded local minutes.
  [Delhi marriage](https://www.drikpanchang.com/shubh-dates/shubh-marriage-dates-with-muhurat.html?geoname-id=1261481&year=2026)
  · [Mumbai marriage](https://www.drikpanchang.com/shubh-dates/shubh-marriage-dates-with-muhurat.html?geoname-id=1275339&year=2026)
  · [Delhi Griha Pravesh](https://www.drikpanchang.com/shubh-dates/griha-pravesh-dates-with-muhurat.html?geoname-id=1261481&year=2026)
- The combustion screen uses geocentric longitude limits of 11° for
  Jupiter and 10° direct or 8° retrograde for Venus. Local heliacal
  visibility, planetary age buffers, regional rules, election and birth
  charts, Griha Pravesh direction and travel direction require a separate
  assessment. The calendar inputs do not determine those factors.
  [Surya Siddhanta IX](https://www.siva.sh/surya-siddhanta/9/6-10)
  · [Published visibility method](https://www.drikpanchang.com/planet/asta/guru-asta-date-time.html?lang=en&year=2026)

## Specialist sign-off

The owner approved production release after reporting that Vivek Sharma
verified the current Muhurat finder on December 2, 2026. The review covers
the ten calendar-based profiles in backend revision `db84c37`. The owner
reported no required changes for this release. Version rule changes
separately and record a new review for the revised profiles.
