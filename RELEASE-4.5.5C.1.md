# The Chronicler v4.5.5C.1 — Item Vault & UI consolidation

## Install
Prerequisite: user-reported 024E.11–13 PASS (live API and storage tests pending), frontend B.2. Back up application and campaign data, run `Chronicler_024E.14-16.sql` once in Supabase SQL editor, verify receipt below, then deploy contents of `Chronicler_v4.5.5C.1.zip` to existing app directory. Refresh and confirm version. No new paid services. Existing library export does not include these new canonical cloud tables or artwork; use an authorized database/storage backup as well. Do not test on valuable campaigns before access tests.

Expected receipt:
```csv
migration,installation_result,acl_verified,unauthenticated_denied,canonical_rows_created_during_install,live_api,player_storage_test
024E.14-16,PASS,true,true,false,PENDING,PENDING
```

## Changes
- Item Vault in World Builder and live controls: searchable visual cards, custom category text, artwork preview/upload, description, properties, private secrets, rarity, weight and value labels, location association; private bulk JSON import with preview and template (up to 100 per request, no duplicate reconciliation).
- Owner can award a separate inventory instance to an active player membership or shared party, explicitly approving public name/category/description/properties and artwork. Private master edits never silently change the player snapshot. DM can edit quantity/charges, transfer whole instances, reveal updated approved details and see recent history.
- Player Hub Inventory uses separate RPC, shows own and shared loot; players can consume personal quantities/charges, shared loot is read-only to players. No rule automation or character sheet mutation. Membership-scoped inventory is not yet character-scoped; removed membership items stay private pending DM transfer. Quantities and charges are tracked per inventory instance, not separately for each unit in a stack.
- Home: reduced hero/card spacing and padding, create campaign form opens inline; moved fallback global Campaign Workspace and Player Hub shortcuts into Campaign settings & backups. Joined campaign cards remain player entry points. Account & sync remains available, backup tools retained. World Builder scope adds persistent collection rail (horizontal on small screens). Legacy views remain reachable.

## Database impact
Add three private RLS-enabled tables (`chronicler_campaign_items`, `chronicler_campaign_inventory`, `chronicler_inventory_history`), two authenticated application RPCs and a narrowly scoped storage authorization helper. Three storage policies: read awarded artwork and block authenticated update/delete of item-vault artwork paths. Existing `campaign-assets` private bucket reused. No canonical content created at install, no existing functions replaced. All writes authorized through RPCs, owner only for DM operations. Player read projection excludes master record, private properties, other player inventories and full history. Stale revisions reject writes. Artwork must be PNG/JPEG/WebP up to 25 MiB; new immutable upload paths. Artwork sharing is explicit but DM must inspect image for embedded secrets; downloaded copies cannot be recalled. Failed or replaced uploads can leave retained files. No artwork deletion UI. Existing personal character inventory and manual profile contracts unchanged.

## Evidence and limitations
Reviewed B.2 source and release notes, 024E.11–13 and 024E.08–10 SQL and supplied catalog (campaign_members fields confirmed). All application JS passed node syntax checks. Mocked Chromium tests passed owner item create/artwork/edit/award/quantity/transfer/reveal/import; player inventory isolation, shared read-only, consumption and return to atlas; studio create/edit/location association/import and navigation; scoped overview/world/prep/run navigation, People/Lore rail, narrow landing, and no private DM endpoints on player route. No PostgreSQL execution or live Supabase storage/authorization tests performed. No Safari verification or visual screenshot review of final changes. No separate attachment/document uploads, item category registry, currency ledger, partial-stack transfer, NPC/shop association, full item delete/archive, character assignment, character sheet synchronization, or CML effects in this release. Existing local/legacy and canonical collections remain separate. Owner-only editing (not co-DM).

## Live acceptance (disposable campaign, owner plus two players and outsider)
1. Create and reopen a private item, upload image, verify persistence after refresh. Edit master and confirm existing award snapshots unchanged.
2. Award item to player A, approve only safe fields; verify A sees only that instance; B and outsider cannot read its contents or artwork through fresh authenticated requests. Test direct table access denied.
3. Award party item; A and B see it, outsider cannot; shared consumption rejected. A can consume own quantity/charges; stale revisions and B's attempted consumption denied.
4. Transfer item to B, verify A loses fresh access unless another eligible award uses same artwork. Reveal revised approved fields; verify secret never returned. Revoke artwork via reveal without share_art. Existing downloaded files cannot be recalled.
5. Switch campaigns/accounts and verify no old inventory or artwork remains. Test archived/removed membership and unauthenticated rejection. Test old B.2 atlas publications and character tools still work. Test homepage, rail and mobile/Safari. Verify live storage policy behavior before using private content.

## Rollback
Revert application to B.2 and use `Chronicler_024E.14-16_rollback.sql` if necessary. This deactivates the new authenticated RPCs and item artwork sharing, preserves authored tables and artwork and retains immutable artwork protections. It is intentionally non-destructive, not a schema uninstall. Do not rerun installation over retained tables; reactivation needs reviewed SQL. Prior atlas functionality remains.
