# v4.5.4C.2.2 — Persistent character selection beta

Requires user-verified 024C.05; no new SQL. Based on v4.5.4C.2.1. Uses `chronicler_save_personal_dnd2024_selection` and `chronicler_read_personal_dnd2024_selection` for owned enrolled drafts. Existing catalog and baseline preview RPCs remain in use. Cache 4552.

- Saves selected class/background equipment options, class cantrips, known/spellbook and prepared collections, and complete Magic Initiate choices. Restores them when reopening. The backend permits pending choices; these remain incomplete drafts.
- Fighter's third equipment alternative is displayed. Origin feat selections have separate casting ability, two distinct cantrips and one level-one spell, with a clear control. Incomplete nonempty feat choices must be completed or cleared before saving.
- Review shows server-resolved starting inventory, gold, spells, feature summaries, resource maxima and pending choices after save/reopen. This is a saved selection summary, not authoritative gameplay state. Changing inputs invalidates the displayed preview.
- The level-one Wizard with Acolyte or Sage has itemized inventory and feature/resource previews. Other equipment packages persist without claiming complete itemized grants. Spell acquisition history, higher-level and special grants, full descriptions, authoritative sheet promotion, multiclass integration and resource spending remain pending.
- Existing character hub, legacy creator, authorization and normal sheet storage are preserved. No new direct database write privileges. Older baseline-only drafts use the read RPC's fallback; old collection selections can be stale if changed via older preview save.

## Verification
All application JavaScript syntax checked. Chromium test using actual 893-record catalog and mocked RPCs passed: catalog pagination, standard array swapping, point-buy budget, origin allocation, eligible Wizard skills, spell collection counts, automatic baseline preview, save payload including equipment/known/prepared/Magic Initiate choices, resolved inventory/gold display, reopening equipment/spells/feat choices, Fighter third package. Mocked tests verify frontend wiring, not actual network or server validation. User-reported 024C.05 returned 33/33 tests; live application acceptance still required. No production deployment or character mutation performed by this build.
