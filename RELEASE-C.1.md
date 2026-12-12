# The Chronicler v4.5.4C.1 — Character creation skill grants and compact health management
Baseline: accepted/reported working v4.5.4B.4.1. Backend checkpoint: user-reported 023G.04. No migration.

- Single clickable header HP tile; removed separate Combat Health module; existing personal HP operations live in a side drawer. No zero-HP transitions or death-state editing exposed.
- Read-only skill indicator (proficient, expert, half proficiency, untrained, legacy unknown), governing ability, clickable roll bonus. No skill-rank editing from sheet.
- Creator Class page gathers skill choices from supported single-class D&D 2014/2024 class lists and curated background/species grants, and level-based Bard/Rogue and 2024 Ranger skill expertise choices. Bard Jack of All Trades applies to other skills. CML computes modifiers. Incomplete choice sets are provisional drafts. Expertise in tools, multiclass, subclass/feat grants, unusual duplicate-grant replacement, weapon masteries and full ruleset coverage are not implemented.
- Persist source selections in existing custom_data.creation_skills_v1; preserve legacy manual sheet ranks and all other stored fields. Existing legacy characters are not automatically converted. No database schema, permissions or campaign execution changes.
- Cache key 4549, version C.1. JS syntax, local calculation assertions and isolated Chromium smoke test with mocked account API passed. No real database/browser acceptance, full application integration or multiplayer security verification.
