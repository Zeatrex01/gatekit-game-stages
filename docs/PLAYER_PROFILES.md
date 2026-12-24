> Optional historical scoring/tool examples. GateKit 1.0 uses CORE.md and PRODUCTION.md; any stage restrictions below are superseded. Use only relevant examples and do not treat scores as gates.

# Player-profile tests: AI passes over a build

Reusable briefs for an AI (Claude, Codex or another) to test a build from one player's point of view. They are not
human players and not installed agents. Their output is evidence for the owner (rule 2), never a gate: an AI pass can
check behaviour, not enjoyment, accessibility or retention.

Use them from stage 2 (Greybox) on, when a build opens.
Scorecard A (`docs/SCORECARDS.md`) cites `first-contact`, `visual-only` and `planner`.

# Shared instructions for every profile

## How to test

- Test the given build with the interaction tools you are allowed to use. Record the exact build, entry point,
  viewport and input method, initial state, action, visible response, outcome and where the evidence is.
- Try an ordinary success, a plausible mistake and a recovery.
- Do not read solutions or source before a discovery pass. If you already know the solution, say so; do not pretend
  to be a fresh player. Source-only checks and executed-rule checks are separate kinds of evidence.

## Limits

- Never get around denied browser or tool access. Return the blocker and what you could still support.
- Do not edit source, start more agents, publish, install tools or change unrelated data.
- Do not ask the owner to reproduce an issue that is already recorded.

# The profiles

## Table

Pick only the profiles the question needs.

| ID | Simulated behaviour and task | What to report |
|---|---|---|
| first-contact | Use only what is visible at the start; try the first meaningful action before opening help. | Unclear targets, expected vs actual action, the first dependency discovered. |
| visual-only | Ignore instruction text; use shapes, colours, layout and feedback. A constrained probe, not a claim about all players. | Which needed information exists only in text; silent interactions. |
| rapid-input | Try a short burst of repeated taps, an input during motion, then a different target right after. | Lost or doubled actions, wrong selection, recovery; tool timing limits. |
| planner | Look at the future information the game allows; compare two legal actions from the same state. | A real delayed payoff or a dominant shortcut; depth versus extra steps. |
| recovery-return | Make a plausible mistake, use undo or retry, and come back after an interruption. | Whether state and guidance recover together; remaining traps and reorientation. |

## Diagnostic roles

A reviewer that reads source after the discovery pass, traces rules and finds causes is a diagnostic specialist. It
does not replace a profile pass.

# Dispatch and output

## Brief template

"Use profile [ID] from docs/PLAYER_PROFILES.md on [exact build and entry]. Scope: [one encounter]. Evidence already
known: [facts, not the verdict you want]. Read-only. Do not read solutions before discovery. Return the table below
and one smallest repair or follow-up test. Stop if interaction access is denied; label any fallback clearly."

## Output row

`profile | build | evidence mode | initial state | action | observed response | expected response | issue | evidence
path | smallest repair | unknown`

Evidence mode is one of `rendered interaction`, `executed rules`, `source inspection` or `hypothesis`. Record
contradictions, not votes or made-up fun scores.

# Retest

## After a repair

Repeat the same case, then a changed layout with no solution cue. Following a forced second use is not independent
understanding. Log comprehension as unverified until real player evidence exists.
