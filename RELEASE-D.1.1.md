# The Chronicler v4.5.4D.1.1 — Character workflow hotfix
December 12, 2026. Base: v4.5.4D.1 frontend ZIP; user-confirmed 024D.05–06 8/8 PASS. No SQL required; no new tables, migrations, permissions or gameplay-state writes.

## Changes
- One primary New character entry, followed by game system selection. For enrolled D&D 2024 users, new characters open the existing server-backed builder automatically. Other systems and existing recorded sheets retain their existing editor. Saved server-only drafts open through Continue character, rather than showing an empty/stale Character Hub. Existing sheets with separate saved server selections retain the recorded editor; the earlier saved selections remain accessible under a collapsed Settings disclosure for recovery. No saved data is converted or deleted.
- Removed separate server beta and original draft buttons from character cards and the hub. Original content drafting is now accessible through My Homebrew, including previously saved original drafts. Existing account slot quota is shared; content-only drafts are listed in My Homebrew, not My Characters. Existing character rows with recorded sheets remain visible in My Characters.
- Scrollable fixed overlay for the server-backed creator and original-content editor, with flex sizing, sticky navigation and accessible bottom controls. Added previous/next navigation. Advanced raw JSON import is collapsed by default; the original-content example is loaded for a new draft. Existing original content remains editable.
- Consistent version label in homepage, campaign, navigation brand and cloud panel; cache and asset query version 4554. The earlier release left several labels at 4.5.4C.1.

## Checks
All application JavaScript passed Node syntax checks. Local Chromium mock tests passed: one character creation entry, system-based routing to D&D 2024, existing ready character hub, server-only draft routing and hub protection, original content routing, scrollHeight/clientHeight and actual scrollTop movement on a 800x500 viewport, Wizard/Paladin review, live collection request wiring, original rank changes and mocked save/reopen. These tests used simulated server responses, not a live database or full deployed app. Safari and actual GitHub Pages acceptance remain pending.

## Boundaries
This is a frontend correction, not completed character finalization. Existing server-backed D&D 2024 selections are still draft-only and original content is not yet an authorized selectable package in the character builder. Existing catalog descriptions and mechanical coverage limits remain. No migration or automatic overwriting of existing sheet data. This deliberately keeps incomplete calculations visibly incomplete rather than presenting them as reliable gameplay data.

## Install and check
Upload all ZIP contents to existing GitHub Pages repository. Reload after deployment; verify v4.5.4D.1.1, select New character -> D&D 2024, scroll down Origin, continue through Review, save and reopen. Report anything preventing normal use. No SQL rerun. Previous frontend ZIP is rollback option.
