# The Chronicler v4.5.4C.2 — Server-connected character preview beta
Baseline: v4.5.4C.1 full application archive. Database checkpoint: user-reported 024C.03 (11/11). No new SQL migration.

## Changes
- Existing character library probes authorized `chronicler_dnd2024_beta_options`; beta controls shown only on success. No account UUID hardcoded. Existing account guard and legacy character workflows retained.
- New Settings-first D&D 2024 server beta builder: class, background, species, subclass, skills, armor, weapon and spell identities retrieved from the authorized options RPC. Seven legal origin allocations per supported background. Explicit calculate button calls `chronicler_preview_personal_dnd2024`; displays baseline stats, skills/source contributions, selected-level progression, equipment/spell details, raw trace and pending domains.
- New drafts created through existing owner-scoped character_library API only after successful preview; save uses `chronicler_save_personal_dnd2024_preview` with revision. Existing owned 2024 drafts can reopen saved inputs using `chronicler_read_personal_dnd2024_preview`. Saved data stays under custom_data.dnd2024_beta_preview_v1. No authoritative attribute, HP, inventory or spell changes. Creating the empty draft and saving preview are separate requests; if the second fails, reopen the draft to retry. Beta drafts are not complete characters.
- Legacy creator starts on Settings. Invalid D&D 2024 origin allocations no longer apply bonuses in local preview and are blocked from saving; above-cap bonuses blocked at save. Existing local editor still uses individual selectors; beta uses valid allocation dropdown.
- Version/cache 4550; new JS included in HTML and service worker. Full replacement archive.

## Validation
All JavaScript files passed Node syntax checks. Isolated Chromium mock test passed: authorized option loading, seven origin choices, preview and draft creation/save, revision propagation, reopen, unauthorized beta controls hidden, legacy Settings first. The mock is not a live Supabase test. No actual production authentication, RPC transport, deployment, full character certification or cross-account security re-test performed locally.

## Known limitations
Separate beta builder rather than authoritative replacement of existing character hub. Single class, fixed HP baseline, one weapon/armor/spell preview; no full feat, species/subclass grants, multiclass composition, resource recovery, complete feature descriptions or spell preparation. Class skill/expertise eligibility is enforced by server when included; UI exposes broad choices rather than filtering all constraints. Weapon training is explicitly attested rather than inferred. Progression and trace display server-provided data only; no complete historical feature expansion. No new gameplay state or content publication. Existing ordinary editor is still local. Existing ready/archived characters cannot save beta previews. No schema changes.
