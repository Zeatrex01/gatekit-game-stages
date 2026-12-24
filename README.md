# GateKit — flexible game production guidance

GateKit helps a game developer and AI agent choose the useful work for the game in front of them. It is not a stage machine: the owner's creative direction, scope and release authorization matter; mandatory stages and file locks do not.

**1.0 review candidate:** three overlapping work areas, proactive technical choices, adjacent-effects repair checks, and honest evidence.

- Technical production: choose and apply implementation/asset/performance techniques before creating resources.
- Gameplay validation: test first-time experience, feel, difficulty and meaningful progression with appropriate human and automated evidence.
- Player-facing validation: use suitable beta/soft-launch evidence and release checks with permission.

Start with [CORE.md](core/CORE.md), then [PRODUCTION.md](core/PRODUCTION.md). [FEEL.md](core/FEEL.md) is the focused interaction guide. Existing engine/kit and QA tools remain the first choice. No extra approval checklist.

## Install or refresh a game (explicitly requested only)

From a trusted checkout, Node.js 20+:

```sh
node core/install.mjs "<game folder>" --dry-run
node core/install.mjs "<game folder>"
```

A fresh install places guidance and instruction pointers, not hooks. An existing install refreshes its old GateKit compatibility script so obsolete stage gates do not block edits or commits. It preserves GDD, notes, decisions, other hooks and permissions. Historical kit versions are archived when refreshed; earlier rules remain reference only. Refresh each project explicitly when needed; this does not change other projects.

## Optional global Codex routing

Use a trusted persistent checkout. Preview first:

```sh
node core/codex.mjs install --dry-run
node core/codex.mjs install
node core/codex.mjs status
```

Open a new session. This changes only the managed routing block, not individual projects. Remove with node core/codex.mjs remove on request. Claude Code plugin users should use an explicitly verified current version; an installed older marketplace/plugin copy remains old until refreshed. This branch is for review, not a released installer.

See [setup and migration](docs/GUIDE.md), [historical 0.5.5 documentation](docs/legacy-v0.5.5/README.md) and optional player profiles, scorecards and playtest helper under docs/ and extras/. The legacy stage list is not a checklist. MIT license.
