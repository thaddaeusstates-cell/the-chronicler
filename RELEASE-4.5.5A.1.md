# The Chronicler v4.5.5A.1 — Campaign workspace consolidation

Base: exact supplied `Chronicler_v4.5.4D.1.2(1).zip` (December 12). Backend prerequisite: user-reported 024E.05–07 PASS, following 024E.02–04 PASS. No additional SQL, migration reruns, new services or paid infrastructure. Prior project history referenced v4.5.4D.2, but its source was not supplied; this release cannot preserve uninspected changes from that build. Compare against the actual deployed version before replacing it.

## Install
1. Back up current deployed frontend and export existing local campaign library. Do not delete existing Supabase records.
2. If deployed frontend is newer than the supplied D.1.2 archive or has custom modifications, STOP and merge against that source instead of replacing it.
3. Otherwise upload all files in this ZIP to the existing GitHub Pages app directory, retaining the same origin/path and account settings. No SQL to execute.
4. Reload online; confirm 4.5.5A.1. If stale, close/reopen tabs or refresh the service worker. Do not clear site data to resolve cache issues.
5. Open My Campaigns > Campaign Workspace. Choose a disposable owner campaign. Within a linked local campaign, Cloud Atlas & World opens the associated cloud ID. Existing local atlas/codex/initiative paths remain accessible.
6. Select Nested Atlas, World Builder or DM Controls. Player Hub on My Campaigns and joined campaign cards reads the server-filtered text disclosures. Test with a separate active player and unrelated account.

## Changes
- `campaign-live.js` and `campaign-live.css`: modal-integrated canonical workspace, built from supplied 024E.05–07 authoring HTML with isolated Shadow DOM, original account verification and token refresh. No separate login or manually entered key. No persistent second copy of canonical records; map image object URLs cleaned on close. Owner campaign list from verified membership RPC. Current linked campaign is selected explicitly; unavailable preferred ID never silently falls back.
- Nested Atlas: canonical hierarchy, image upload/register/open, POI and normalized polygon creation and revision-checked editing, map-to-map links, layer labels, zoom slider and scroll viewport. Existing supported image constraints retained. Separate map layers rather than composite overlay. Draft location import remains explicit and one-time. No automatic conversion of old local pins/maps.
- World Builder: existing private lore/event/session creation, editable narrative dossiers, JSON record import and text/Markdown draft import, eligible private canon approval. Imports are not automatic entity extraction; repeated record imports duplicate.
- DM Controls: existing private manual clocks, session notes and explicit campaign-wide location text disclosure/revocation. Select location in Nested Atlas before sharing. Player-facing fields intentionally clear on location selection; re-enter exact text when editing a disclosure.
- Player Hub: explicit read-only location hierarchy via `chronicler_player_discoveries`, refresh and account checks. No raw owner tables, no owner atlas RPC, no DM notes, no map image retrieval. Existing personal character editor unchanged. This is the initial player campaign module, not full hub.
- `design.js`: joined campaign name uses actual `campaign_name` RPC field; player entry button. `index.html`, `cloud.js`, `sw.js`: visible version and cache version 4556; new assets cached. Prior source and release notes retained.

## Database and security
No schema changes. Uses `chronicler_get_my_campaigns`, `chronicler_atlas_author`, `chronicler_living_campaign`, `chronicler_player_discoveries`, `chronicler_dm_workspace` and existing authenticated private campaign-assets storage. Existing JSON campaign sync is distinct from canonical rows; no migration or automatic reconciliation between them. No install-time mutations. All new owner reads/writes require existing server authorization; co-DM authoring is not enabled by these RPCs. Player visibility is campaign-wide, not character-specific. Text revocation cannot erase previously copied information. Player map images remain disabled pending secure asset/projection design. Upload may leave orphaned storage if registration fails; inspect before retry. Do not put confidential maps into test campaign until isolation verified.

## Evidence
All application JS files pass Node syntax checks. Mocked Chromium DOM test using supplied application with scripts inlined on about:blank and in-memory storage/fetch passed account boot, owner atlas location display, World Builder and DM tabs, player text discovery, no private RPC calls from player view, and modal close. No page errors in final mock. This is not a deployed-browser/service-worker test; network navigation blocked by local test environment. Actual authentication, server permissions, mutations, map upload, two-account access, Safari/mobile behavior and legacy workflow regressions remain unverified. No SQL executed by assistant. User receipt certifies installation/ACL checks, not live API behavior.

## Live acceptance
- Existing character builder and saved campaigns reopen unchanged; old local maps/codex/initiative remain usable.
- Owner opens exact linked campaign, creates root and child, uploads image and draws marker/polygon, navigates linked map, refreshes and reopens. Edit annotations and verify persistence.
- Owner creates clock and advances it; saves private lore and session notes; shares only chosen location title/text.
- Separate active player opens joined campaign, sees shared text only, then refreshes after revocation. Unrelated account and player-only account cannot open owner workspace or retrieve its maps/private records. Check account switch clears displayed data. Test directly against API as well as UI.
- If any test fails, retain evidence and revert frontend to prior deployed backup; do not roll back installed database or delete authored records automatically.

## Next
4.5.5B: secure player-safe map images and projection, complete nested atlas UX; then Item Vault and ownership, player character passport/journals/handouts, reusable dashboard modules. Audio/AI/licensing expansion deferred. Main existing modular DM screen and new canonical controls have not yet been merged into one rearrangeable canvas; old local features remain separate. No claim of complete Alpha.
