# The Chronicler v4.5.5A.2 — Map-first Atlas

Base: exact packaged v4.5.5A.1, which was derived from the supplied v4.5.4D.1.2 archive. Backend prerequisite: user-reported 024E.02–04 and 024E.05–07 PASS. Frontend-only; no migration, schema, storage policy, paid service or new external dependency. Live authenticated acceptance remains pending. Older historical v4.5.4D.2 source was not supplied; this release does not merge its uninspected changes.

## Install
1. Back up the currently deployed v4.5.5A.1 frontend and export the local campaign library. If deployed files differ from that version, merge rather than overwrite custom changes. Do not delete database records or clear site data.
2. Extract this ZIP and replace the files in the existing GitHub Pages application directory. Keep the same site origin/path and account configuration.
3. Refresh online and confirm version 4.5.5A.2. Cache identifier 4557. No SQL to run; do not rerun the successful migrations.
4. Open My Campaigns > Campaign Workspace (or the Cloud Atlas & World button inside an existing linked campaign). Choose your disposable test campaign. Existing local atlas is still available separately.

## User-facing changes
- Compact campaign selection and status strip rather than a full technical connection panel.
- Map-first three-column atlas with searchable, collapsible location hierarchy, central image viewport, and contextual location inspector. On narrower screens the inspector moves below the canvas, and the hierarchy stacks on phones.
- Select a location to open its first associated ordinary atlas map when available. Breadcrumbs navigate parent locations. A location with no ordinary map opens an empty canvas, not an unrelated map. The map selector remains available for multiple associated maps.
- Root, child and edit actions open contextual location forms. A child inherits the selected parent; canceling a new-location editor leaves the prior selection intact. Existing location revision checks are preserved. Saving a child can leave the parent map visible so a POI can be linked to the new location.
- Add map opens a contextual file picker/drop zone; filename provides a default name. Existing PNG/JPEG/WebP, 25 MiB and 20,000-pixel constraints and private owner upload flow preserved.
- Map fit at 100% accounts for both viewport dimensions; zoom up to 300%, scroll and pointer-drag pan, browse, POI, polygon, undo and clear tools. Right-click offers pin or boundary creation at the clicked coordinate. Drawing fields are displayed only during a drawing or annotation-edit action. Map labels and linked navigation use current canonical data.
- Private location inspector shows associated maps/scenes, current-map annotation list, child creation, and a route to existing text-disclosure controls. Existing World Builder/DM tabs remain available and unchanged in substance.
- Map View (surface/underground/interior/other), Player View scenery and Tabletop View battle-map designations are selectable on image upload. Multiple images may attach to the same location. Presentation assets are previewable by the DM and excluded from newly created ordinary atlas link targets. They do not auto-broadcast and are not available through the player API.
- Styling inherits the application's existing theme variables; no independent theme setting. No new image assets or third-party libraries. Existing character and gameplay files retained.

## Database implications / implementation decision
The verified atlas-author RPC stores an upload's `layer` string in `maps.metadata.layer` and uses `map_type='custom'`. To avoid an unnecessary migration during the UI release, new presentation designations are stored as `player-view` and `tabletop-view` in that existing metadata field. Existing surface/underground/interior/other values remain unchanged. This is a compatibility designation, not a complete independent presentation schema; later output routing should migrate or interpret these values explicitly and introduce separate role/layer fields if needed. Existing map role changes and asset reassignment are not yet supported. No data is converted during installation. No automatic scene activation, window management or OBS replacement implemented in this release.

All existing RPC authorizations, owner-only atlas permissions, private bucket, revision checks and text-only player disclosure contracts are retained. No player map storage access is granted. Legacy local atlas and canonical atlas remain separate. Upload and registration are not atomic; inspect a failed registration before retrying. Keep confidential campaign images out of disposable tests until live isolation has been verified.

## Verification
- All JavaScript passes Node syntax checks.
- Mocked Chromium full-app boot, owner atlas, World Builder and DM tab access, player disclosure-only request path, and close cleanup pass with no reported page errors.
- Additional stateful mock tests pass contextual editor visibility, cancel preserving selection, child creation with correct parent and new record ID, automatic map open and mock PNG load, POI creation and revision-path editing, three-point polygon creation, Player View preview/designation, Tabletop View selector option, location search and mobile-width layout.
- Desktop and narrow-width screenshots visually reviewed using mock data. The original screenshot's large permanent forms were removed from the atlas default layout. Theme variables used, but full light-theme and Safari acceptance not completed.
- Live Supabase, storage upload/registration, actual drag-and-drop, all gestures and service-worker deployment have not been verified. Mock tests do not establish server-side authorization or real persistence. No SQL executed by assistant.

## Suggested live acceptance
1. Open the existing campaign; check that character and legacy features still load.
2. Create root and child locations; cancel a draft; refresh and check saved hierarchy.
3. Add a real atlas PNG, JPEG or WebP and open it from the tree; verify full-image fit, zoom and pan.
4. Place a pin, draw a region, associate each with a location or destination map, reopen, edit and verify persistence.
5. Upload a separate scenery and battle-map image for one location; verify their role labels persist after refresh, and ordinary map navigation does not automatically activate presentation assets.
6. Verify old World Builder/DM controls still open. Share a location text disclosure and verify from a separate active player; verify an unrelated account cannot access private records or files. Player map images remain disabled.
7. Test Safari, phone and both themes. If a regression appears, restore the backed-up A.1 frontend; do not roll back installed SQL or delete authored records.

## Next
Secure player-map projection and asset delivery; proper independent presentation routing and explicit DM activation; merge atlas/DM modules into the main workspace; Item Vault and Player Hub. Continue UI-first, end-to-end acceptance rather than adding disconnected administrative surfaces.
