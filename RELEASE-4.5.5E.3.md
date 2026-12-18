# Chronicler v4.5.5E.3 — 050X.03
## Integrated level 1–20 manual playtest foundation
Based on v4.5.5E.2. No existing character, campaign, content registry or session migration is modified. Previous creator, player hub, Rules Lab and notebook remain available.

### Install
1. Back up the currently deployed frontend and database. Apply the separately supplied `Chronicler_050X03_Originals_Staging.sql` in Supabase SQL Editor. Expected: staging_present=true, staging_rls=true, policies=3, anon_read=false. SQL not executed or live validated here.
2. Deploy the contents of this ZIP as the frontend. Cache version 4567. Reload; if necessary close all existing tabs and reopen.
3. Open Characters → Integrated level 1–20 builder → Import Chronicler Originals source pack. Select the separate `Chronicler_050X03_Originals_Source_Pack.json` file and import into your account. Do NOT put that file in the public frontend or public GitHub repository. It contains raw preserved source pages, including draft/review discussion. The private table is owner-scoped, not a shared publication surface; each authorized playtester needs their own approved private import or a later published package.
4. Select an edition, class, level, subclass, species, background, final adjusted ability scores and skill ranks. Enter manual HP/AC/speed overrides when required, and manually record additional spell/equipment choices. Review features, resource pools and source pages. Save and open Character Hub. Existing integrated personal drafts can be edited using Manage Character. Level and class/edition selection is single-class; class/edition are locked on edit to prevent loss by conversion.
5. Rules Lab → Progression comparison compares numeric class tables; Private Original source loads the same private pack. Original index and old SRD reference remain unchanged.

### Included
- 240 2014 single-class level rows from SRD 5.1, 240 2024 rows and grant references based on the existing 024D.08B CML definitions, 60 Original class level rows from the preserved sourcebook progression tables.
- All 990 staging registry records, 769 source-linked raw pages and review overlays in separate private JSON. 117 candidate names unresolved; not a canonical sourcebook extraction. No executable entry mechanics or publication certification presumed. Manual selection of compatible 2024 Originals and original subclass/species/background candidates is available. Nonplayer content is searchable reference, not selectable.
- Calculated proficiency, hit die, baseline average HP, ability modifiers, manually confirmed skills/saves and defined resource maxima. No automated resource spend/recovery, typed energy allocation, nested choice validation, spell access, feat eligibility, multiclassing, level-based ASI enforcement, inventory/armor modifiers, subclass feature execution, or campaign/live write authority. Sources are intended for manual playtesting, not mechanically complete character legality. Some tables contain nonnumeric values not modeled as resource pools. Source-linked grants are not automatic effects.
- 2014 and 2024 remain separate; Original designs are 2024-compatible and not automatically transplanted to 2014.
- SRD documentation pages included with CC BY 4.0 attribution; raw Original data not in static assets.
- Personal sheet edits carry recorded expenditure across new maxima rather than refilling to full; no automatic rest.
- 540 class-level cases passed against numeric expected literals and proficiency. Additional bounds and resource assertions, and 29 previous notebook/Rules Lab checks passed. No real browser UI, database execution or two-account authorization tests completed.

### Acceptance
- Verify migration output and confirm with a second account that the first account's pack is not visible.
- Create an SRD 2014 Fighter level 5; SRD 2024 Bard level 8 with CHA 16; Original Runeforger level 20 (24 runic charges), Conduit level 20 (18 shared Energy, 24 Reserve), Harbinger level 20. Open hub and verify fields and resources; decrement a pool, reopen and edit level, verify expenditure persists.
- Ensure 2014 does not offer Originals. Ensure unrelated classes do not expose Original resource pools. Check manual skills, source browser, and Rules Lab comparison. Existing E.2 workflow remains available.
- Next release: canonical per-entry transcription/approval, versioned public Original package, class feature grant and choice validation, guided advancement and session authority. Do not submit integrated drafts as finalized or use them for automatic balance certification.
