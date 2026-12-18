# Chronicler v4.5.5E.4.1 — 050X.04A (Creator experience correction)
Base: v4.5.5E.4. User confirmed database gate 990,109,26,11,1,true,false. This is a frontend-only release. No migration, schema or data changes are required.

## Changes
- New Character opens the page-based creator directly, with the existing visual conventions (full-screen creator header, steps, content area, Previous/Next footer). Settings → Class → Origin → Ability scores → Background & appearance → Spells & abilities → Equipment → Review.
- Settings controls rules edition, level, character name, and allowed sourcebooks independently from rules edition. 2024 permits SRD, Originals, or both (2024 rules still apply); 2014 permits SRD only. Access is based on authorized existing catalog. Removing a required sourcebook from an existing class is blocked; removing other selected content asks before clearing. Selected books save with integrated character data.
- Original metadata is loaded from the authorized database catalog, not the private source archive. Private archive import relocated to Rules Lab → Private Original source. SRD 2024 spell catalog retains existing RPC; 2014 and incomplete choices remain manual. Database counts, raw archive pages and progression-testing interface removed from normal creation.
- Class and Origin choices separated; mechanical background is under Origin, story/appearance/backstory/relationships under Background & appearance. Class/source details are expandable, not the primary view. Class-related spell/ability choices are filtered and equipment has its own screen. Optional stat overrides and manual additions are collapsible.
- Manual/physical, standard array, 27-point buy and digital 4d6 drop lowest score generation use the existing score engine; approved adjustments remain manually recorded, not automatically validated origin/ASI grants. Six ability cards show final modifiers.
- Persistent header portrait control accepts JPEG/PNG/WebP, converts to a bounded square thumbnail, and saves in the existing character custom_data (no new storage bucket, public URL or migration). Change/remove on any step; saved portraits appear in library and hub. Existing portrait_reference untouched. The original full-resolution image is not stored by this feature.
- Existing E.4 personal action data, progression calculations, selected spell/ability metadata and resource expenditure retained when editing integrated characters. Existing earlier guided builder remains accessible from library. Other game systems continue through previous creator.
- Full legal character creation (origin bonuses, automatic training, nested choices, multiclassing, full spellbook and equipment data) is not implemented in this UX fix. No automatic live action resolution added.

## Install
1. Back up existing frontend. Deploy ZIP contents in the same way as E.4; cache version 4569. Reload.
2. No SQL changes or new import required. Existing restricted Originals catalog and private source archive remain unchanged.

## Acceptance
- New Character should open Settings immediately. Switch 2024/2014; choose SRD only, Originals only, or both within 2024; verify class/species/background/available content follows selection.
- Walk through pages; choose an Original class, origin, final scores, ability, equipment and backstory. Change portrait on Settings and again in Equipment; move back and forth, then save and reopen library/hub.
- Edit a previous E.4 Runeforger with expended charges, change story or portrait, save, verify remaining charges and action options retain state. Verify previous guided creator is accessible.
- Automated regression tests include 540 progression cases, E.4 personal action state and a mocked DOM workflow exercising page order, sourcebook filters, edition changes, Original ability save, portrait reference and preservation of spent resources. All five test suites passed locally. Real browser rendering, image decoding and persistence against Supabase require user acceptance; no live database access or migration was executed here.
