# The Chronicler v4.5.5C.2 — Compact homepage

Base: actual C.1 archive; user confirmed migration 024E.14–16 PASS. No SQL changes, no new infrastructure. Screenshot showed B.2; deploy the complete C.2 archive, not a partial overwrite of B.2. Back up current application and data first. Existing library export is not a complete cloud database/storage backup.

## Changes
- Reduced header/hero/navigation spacing; removed introductory subtitle and account strip. Four compact personal workspace tabs; existing content starts higher on screen.
- Account email appears in existing cloud account dialog, opened with the cloud status control. Settings in header opens backup/import/restore and fallback campaign access. Menu closes with Escape or outside click.
- Local campaign cards and joined player campaign cards are primary entry points; joined cards now keyboard accessible, no separate Open Player Hub button. Existing global Campaign Workspace and Player Hub routes remain in Settings for cloud-only campaigns/fallback access.
- Inline creation form closes on returning from a campaign, includes Cancel and visible status for creation errors. Existing character library, inventory and campaign functions preserved. Settings accessible across personal tabs.
- Compact responsive layout with natural scrolling for additional records; no forced viewport clipping. Version/cache identifiers updated to C.2 / 4563.

## Evidence
All JS syntax checked. Mocked Chromium homepage checks: two campaign cards fully visible at 1280x720; account email hidden until account dialog opens; backup menu actions visible only on open; Escape closes menu; 390x844 first card visible with no horizontal overflow. Visual desktop and mobile screenshots inspected before final joined-card refinement. Mocked studio create/edit/import and location linking, owner/player routes, campaign overview and navigation regressions passed. C.1 item vault regression passed before final homepage-only refinements. No live Supabase, Safari or actual device tests; character list above-fold behavior not directly measured. No database changes, no data migration. Fallback shortcuts intentionally retained inside Settings until cloud-only owner cards are reconciled.

## Install / rollback
Extract C.2 ZIP and deploy all contents to existing app directory. Refresh/reopen installed app, confirm 4.5.5C.2 in header. If still showing B.2/C.1, verify hosting deployment and refresh cached app assets. Do not rerun SQL. Roll back by redeploying C.1; database stays at 024E.14–16.
