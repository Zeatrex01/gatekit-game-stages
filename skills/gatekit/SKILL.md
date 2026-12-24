---
name: gatekit
description: Flexible game production guidance for new or existing games; select technical production, gameplay validation or player-facing testing without stage locks or approval forms. Apply to implementation, review, fixes, balance, art and release preparation. Also use when explicitly asked to install, update or list GateKit games.
---

# GateKit 1.0

For game work, follow the current CORE.md in this plugin (two directories above) and read PRODUCTION.md for the relevant work area. Use the project's compatible native tooling/skills. Preserve the owner's approved art direction, game feel, decisions and authorization. Apply the adjacent-effects repair check; don't start a new workflow or mandatory QA for a focused fix. Historical stage docs and recorded approvals are not active locks.

Do not install into a game just because the skill applies. For an explicit install or update request, identify the actual game folder and use Node 20+:

    node "<plugin root>/core/install.mjs" "<game folder>" --dry-run
    node "<plugin root>/core/install.mjs" "<game folder>"

Read the installed .gatekit/CORE.md and relevant sections of PRODUCTION.md. Installation preserves project documents and previous kit revisions; it no longer adds stage hooks. Existing GateKit hook calls use a compatibility shim after this explicit refresh. Custom hooks/permissions remain untouched. If a project still loads an older reference, identify it rather than editing blindly.

Global Codex routing is optional and requires an explicit request: use a trusted permanent checkout, run node core/codex.mjs install --dry-run, install, then status. Open a fresh session. Remove only on request using node core/codex.mjs remove. This doesn't refresh project copies. For a local game list run node "<plugin root>/core/registry.mjs" list; the historical stage label is not a task status. Data stays local.

No GDD stage check, no mandatory owner play before ordinary authorized edits, no automatic release. For a review-only request do not edit. For missing human or device testing, report what remains unverified.
