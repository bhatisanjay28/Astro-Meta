# Planetary Transit Centre production release

Released 27 December 2026. The bilingual 2027 and 2028 editions include all nine planets, twelve Moon signs, monthly life-area guidance, eclipse visibility, Sade Sati, calendar downloads, archive and print views. The public API and navigation use published edition pointers.

## Release references

- Backend main: a20612c5e8ef7fcd06cd859088f48d68a5febe1d.
- Frontend main: 86e1ee8ac2bad2aaa101a29898bcb295cd284897.
- Production forward migration: 20261227133428_gochar_recovery. Verified an encrypted pre-migration backup and isolated restoration; the legacy 2027 row and English-only snapshot survived.
- Production database: 177 public events, 346 internal events, 523 validation ledger entries and 922 translations. Both editions have matching verified English and Hindi snapshot sets.
- Generation workflow: recovered a bounded large-snapshot transfer failure. A subsequent healthy automation run finished successfully without changing the edition pointers.
- The owner approved the shared-engine date set with online spot checks and waived independent ephemeris certification.

Public routes: [English](https://vyotish.com/gochar/), [Hindi](https://vyotish.com/hi/gochar/).

## Operations

GitHub Actions generates and validates upcoming editions daily, with a secondary run. An hourly Worker watchdog monitors missed automation. Prior snapshot revisions remain immutable. To suspend public access or automation, disable the corresponding repository variables and redeploy the backend. Administrative restore uses previously verified published revisions. Preserve production tables and existing Vastu and horoscope schedules.


Follow-up: backend PR 4 records successful hourly watchdog executions in Worker logs. Both deployment gates passed and the production release flags are enabled.
