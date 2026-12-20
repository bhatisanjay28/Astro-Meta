# Rules engine specification

## Public input and output
Input document version 1: property_type, subtype optional, scope, floors array. Each floor has floor_key, north reference (true/magnetic/unknown, measured bearing, uncertainty_deg, method), optional outline (future), and spaces array (client-controlled unique key, type, manually selected zone or bearing, measurement uncertainty). No free evaluation storage, no address or DOB. Direction endpoint accepts finite bearing in [0,360) and optional magnetic declination in [-180,180] with reference and date/location provenance. Do not infer declination for India; require measured/known true or caller-provided correction. Unknown reference → unknown output with measurement guidance. Max 20 floors and 100 spaces; validate known enabled taxonomy at release. Reject duplicates, unknown fields/scope, invalid degrees and nonfinite numbers; missing room location is valid unknown.

Output schema 1: normalized property, release version, engine version, locale, assessed_count, unassessed_count, findings per space, warnings, report sections. Each finding includes rule_key/revision, school, evidence status, source refs, geometry model, input candidate zones, result ("aligns_with_traditional_preference" | "different_from_traditional_preference" | "uncertain" | "not_assessed"), explanation, practical option, safety note. Different direction never called defect or harm. Multiple rule findings may coexist with attribution; unverified rules never returned. Education-only verified rules can appear as reference material, without evaluating a room.

## Allowed model/predicates

Direction models enum compass8, compass16. Grid-centre and perimeter display education-only in initial release. Geometry: true=(magnetic+declination+360)%360 or normalize supplied true. Angular bins centred at each compass direction, half-open boundaries; use uncertainty interval and list every intersecting candidate; if more than one, return uncertain. At exact sector boundary with zero uncertainty use documented clockwise sector; if device precision unknown, request uncertainty and do not assert confidence. Named manual zone is valid if user marks it manually, no claimed degree accuracy. Centre distinct from angles and model-specific. Plot scope/floor/entrance facing are separate.

Predicate kind preferred_zones: declarative property_scope, space_type, required_model, zones list, optional restrict_scope. Evaluation when resolved single zone and matching rule; output aligned or differs with neutral wording. No arbitrary JS, database calls, nested expression execution or user-authored strings as code. Additional predicates can be introduced deliberately with schema review and backwards-compatible versioning. Unknown predicate kind or malformed release fails closed. A rule can be marked educational_only or expert_only through data. No automated industrial/electrical safety advice. Initial evaluatable R03 kitchen and R07 worship only after approved source/translation review; literature status alone is insufficient.

## Determinism and tests

Fixtures:
- 0°,359°,22.5° and 11.25° half-open boundaries, wrap-around and ± uncertainty; magnetic 359+2→1, 1-3→358; unknown correction; invalid degrees, negative/NaN, repeated IDs; explicit model vs manual zone.
- Same north-facing 2BHK with kitchen SE and worship NE aligns with historical preference; alternate locations return neutral context, not predictions. No match for toilet/master bedroom.
- Industrial factory and office with identical coordinates: geometry only, no rule verdict.
- Distinct property type and subtype data; same evaluator no hardcoded property branches.
- Draft/disputed/unverified and missing 2 distinct primary work_keys never enter published evaluation; role separation, release CAS conflict and previous version reproducibility.
- All applicable VERIFIED source references reviewed and fixture per rule; educational-only rules verify citations and non-evaluation.
- Tests for absent DB/active pointer, invalid release schema, cache change, bilingual responses, no PII persistence. Report template tests verify ordered allowlisted sections and revision pin.

## Caching and performance

Use release snapshot fetched by pointer; cache versioned immutable snapshots only with bounded TTL/isolate storage. Pointer read (short TTL if needed) ensures rollout; report records release actually used. Anonymous POST no-store; logs only route/status/duration, no request body. Linear evaluation by indexing release rules on space type and property scope. Bound result/metadata sizes. Avoid OCR or polygon complexity on first release; phase 2 geometry overlay remains future schema capability. Never run external model or fetch arbitrary source URL during rule execution.
