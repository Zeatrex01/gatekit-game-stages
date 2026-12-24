# GateKit setup and migration

Choose the relevant work area in [CORE.md](../core/CORE.md); use [PRODUCTION.md](../core/PRODUCTION.md) and [FEEL.md](../core/FEEL.md) as needed. Read current project decisions and code. The game may use its existing design files and QA tools. No required sequence or approval record.

## Existing projects

An explicit project refresh uses node core/install.mjs "<game folder>" --dry-run, then the command without --dry-run. Old kit-owned docs/scripts are backed up under .gatekit/history/; project-owned GDD, NOTES, DECISIONS and LATER are not rewritten. Existing instruction pointers are updated where recognized, otherwise the current guide is added. Inspect custom instructions that independently impose old gates rather than silently overwriting them.

Older .claude/settings.json and .git/hooks/pre-commit may call .gatekit/stage-lock.mjs. The refreshed compatibility shim returns without blocking based on historic stages; it does not grant file permissions or replace any genuine security/build checks. It is not a security boundary. New installs do not add those hooks. Existing custom hooks are retained unmodified. An old vendored copy will not change until you explicitly refresh it; report this clearly. Never mass-migrate projects without authorization.

Optional node .gatekit/stage-lock.mjs status reports historical stage information and current advisory mode. The historical directory markers have no gating effect. (Do not run a stage check for every edit.)

## Local Codex

Run node core/codex.mjs install --dry-run from a trusted persistent checkout, then install and status after authorization. It replaces only an intact managed block, preserves other instructions and respects the active override. Start a fresh session. It does not update project files or the installed Claude plugin. Repeat explicitly from the updated checkout when moving versions; other copies may be stale. An edited/ambiguous block is reported, not overwritten.

## Evidence

A successful build or scripted run is not human enjoyment, audience retention or deployment proof. Use real game input, nearby effects, representative scene and target hardware when possible; report limitations. No new telemetry or compulsory forms. See CORE.md for the three flexible work areas.

[Historic guide](legacy-v0.5.5/GUIDE.md) is preserved for reference only; previous approval gates are no longer active.
