# The Chronicler v4.5.5D.1 — Expanded World Builder, Calendar & Timeline

Base: inspected actual v4.5.5C.2 ZIP and release notes, 024E.02–04, 024E.05–07, 024E.08–10 and 024E.14–16 source, and the supplied atlas database catalog export. Latest user-reported installation is 024E.14–16 PASS; live API and player storage testing remain pending. This release requires new migration 024E.17–20 before deploying the frontend. No new paid infrastructure or AI dependencies.

## Delivered scope
- Existing owner-only World Builder collections now use a new RPC for entity saves. Reuse `knowledge_documents` and its existing `authoring_release` values; no second NPC/lore library. Existing location associations and details retained. Existing established private canon can be deliberately edited; locked/deprecated/non-private or unrelated source records are denied. Existing canon approval path remains unchanged.
- Bestiary now has a dedicated collection and private creature profiles, manual health, defense, movement, initiative and ability notes. Not a mechanically executable stat block or encounter integration.
- Private PNG/JPEG/WebP artwork, 25 MiB maximum, uses existing campaign-assets bucket and fresh owner/campaign/entity-art/UUID paths; thumbnail and editor display; artwork collection links to its original record. No public image publication. Private artwork is retained after replacement/removal; failed uploads can leave orphan files. Storage policies restrict player reads of this folder, prevent authenticated updates/deletes. Actual Supabase storage RLS remains untested.
- Related private narrative records selected from the current campaign; stable IDs in `details.linked_entities`, server validates current campaign and record eligibility. No wiki parsing, typed relationships, backlinks or graph traversal yet. Missing/unavailable references can be removed when saving via current selection. Existing text-only import contract unchanged (creatures created manually).
- Calendar: per-campaign name, ordered named months of fixed length, weekdays, named historical eras with stable IDs, absolute anchor year, numbering direction and first displayed year 0 or 1. Negative absolute year ordinals support BC-style counting. Example: BC anchor -1 direction -1 first year 1; AD anchor 0 direction +1 first year 1. For equal-length years with fixed months, last day of 1 BC sorts immediately before first day of AD 1. Eras can overlap if deliberately configured; no leap-year or variable-year rules. No real-world calendar assumption.
- Structured timeline dates and statuses on existing private authoring events, sorted by ordinal; free-text dates retained for undated/approximate events (sorted by title after dated events). Calendar arithmetic frozen while any structured dates exist; calendar name, month labels, weekday names and era labels remain editable. Structured event labels render using current calendar, while stored legacy in_world_date text may retain old labels until resaved. Calendar writes revision checked, event writes expected timestamp and calendar revision checked. No automatic time advancement, countdown evaluation or external display changes.
- Persistent World Builder rail now includes Calendar and Artwork. C.2 compact homepage and existing inventory remain intact.

## Database
One new RLS-enabled calendar table with revoked direct privileges, one authenticated owner-only RPC, two private validators, three restrictive storage policies. No existing functions replaced, no new buckets, no authored records inserted during migration. The new RPC checks authenticated DM ownership and nonarchived campaign, validates same-campaign location/entity IDs and private art path/metadata; actual runtime requires Supabase acceptance. Existing owners already have direct RLS-authorized access to their knowledge records; new RPC is not a claim of exclusive write enforcement. Non-destructive rollback revokes execute on new RPC, retaining all authored records, calendar and artwork protections. Redeploy C.2 before rollback. Do not rerun migration after PASS; re-enable only after separate review.

## Test evidence
All JS files passed Node syntax checks. Mocked Chromium: existing NPC create/edit/location link, creature create/manual stats, artwork upload request and saved path, related-record selection, calendar save, structured event create, existing import and navigation, player-only discovery route, campaign creation/overview/world/prep/run, narrow landing. Item Vault owner creation/artwork/edit/award/quantity/transfer/reveal/import and player inventory/read-only shared loot/consumption/atlas return also passed. No page errors in these tests. Mock server does not execute SQL, enforce permissions, or establish actual stored image decoding; no PostgreSQL server available. SQL checks run only on installation. No Safari or actual-device test, calendar editing/reload across accounts, chronological sort with actual saved event rows, or live player denial tested.

## Installation
1. Back up application and database/storage. Existing library export alone is not a complete backup.
2. Run Chronicler_024E.17-20.sql in Supabase SQL editor, only once after 024E.14–16 PASS. If any error, stop and send full error, do not deploy frontend until PASS.
3. Deploy all contents of Chronicler_v4.5.5D.1.zip; refresh, confirm 4.5.5D.1.
4. Disposable campaign: create/edit NPC and creature, attach artwork and link records, reopen; configure era/month calendar, create two dated events around epoch boundary and verify order, rename labels, verify rejection of arithmetic changes, test old textual event, reload. Verify private artwork and world studio RPC denied to player/unrelated account. Retest item awards and atlas storage.

Expected receipt:
```csv
migration,installation_result,calendar_checks,acl_verified,unauthenticated_denied,canonical_rows_created_during_install,live_api
024E.17-20,PASS,4,true,true,false,PENDING
```

## Deferred
Document attachments, full central reusable asset registry, fully structured faction memberships/business merchandise, CML creature mechanics/encounter execution, seasons/holidays/custom day length/leap rules, approximate-date range arithmetic, calendar live clock/player timeline, typed relationships, wiki links, bulk creature imports, existing local/canonical data reconciliation, external display routing. No claim of full D milestone completion or live security certification.
