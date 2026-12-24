> Historical 0.5.x reference only. GateKit 1.0 uses CORE.md and PRODUCTION.md; the stage, approval, and write-lock rules below are superseded. Do not apply them as requirements.

# GateKit guide

The long version of the README: a walkthrough on one game, what is inside, the rules in short, lessons, evidence
and limits.

## How to use this repo: point your agent at it

GateKit hands you the instructions for a process, not a program to run. Point your AI agent at this repository
and ask it to set up its own version for your game: it reads the rules, keeps what fits you, and installs them
in your project. Nothing is forced. The installer below is one way to do that; an agent that rewrites the rules
in its own words, in your language, for your engine, is another, and just as valid.

What should survive any version, because the rest depends on it: one `STAGE:` line the AI reads every session,
gates that only the owner closes by playing, and an IN list that stays small.

## The problem it solves

Making things with an AI is cheap; deciding is not. Left alone, an AI game-dev assistant:

- **Builds the "full game" first.** The core loop is never tried in a grey box before menus, art and a second
  mechanic pile on top of it.
- **Says yes to every idea.** Each round adds a new mechanic because adding one is cheap. Scope creeps every
  session.
- **Rescues weak play with art.** Graphics arrive before the core feels good, and the game has to be restarted.
- **Treats its own review as approval.** A bot run or the AI's own "this works" stands in for the owner playing it.

"Be more critical" in a prompt does not fix this. GateKit fixes it with structure: steps the AI has to pass
before it says yes.

## What it does

| Instead of… | GateKit gives you |
|---|---|
| The AI deciding what to work on | A `STAGE:` line at the top of `GDD.md`; the AI reads it every session and works only on that stage's question |
| A growing feature list | An IN list of one core verb and at most two sub-actions; a third goes to `.gatekit/LATER.md` unless one leaves |
| "Great idea, let's do it" | Before agreeing to a new feature, the AI states the strongest reason against it, then gives two options and a recommendation |
| Code and art arriving too early | A stage lock (Claude Code hook on file tools and shell, plus a git pre-commit check) that refuses code before the greybox stage, code at stage N without the gate N-1 approval, and 3D models before the dressing stage |
| The AI approving its own work | An `Approved:` line the AI may write only after the owner played and clearly said so, quoting that message |
| Push-backs that vanish | One line per push-back in `.gatekit/DECISIONS.md`, so you can look back and see who was right |
| Taste decided by the AI | Look, sound, feel and keep/drop are always the owner's; the AI may overrule only on scope, order of work and technical approach, and must name the rule |

## See it on one project

These lines are real output from a fresh folder (the path is shortened to `my-game`).

Install:

```text
$ node core/install.mjs my-game
GateKit: my-game
  added: .gatekit/CORE.md
  added: .gatekit/RULES.md
  added: .gatekit/STAGES.md
  added: .gatekit/stage-lock.mjs
  added: .gatekit/DECISIONS.md
  added: .gatekit/LATER.md
  added: GDD.md
  added: CLAUDE.md
  stage lock added: .claude/settings.json
```

The game is at stage 0 (Seed). The AI tries to start coding:

```text
$ node .gatekit/stage-lock.mjs check src/main.js
Stage lock: my-game is at stage 0. Code, scenes and models wait for stage 2 (greybox). Make this stage's output or
ask the owner to pass the gate (.gatekit/stages/).
```

After choosing an illustrated concept, style, central models and technical sheets in order, the owner approved the seed (`Approved: gate 0 · ...`); at stage 1 the one playable rules file is allowed, nothing else:

```text
$ node .gatekit/stage-lock.mjs check prototype.html
allowed
$ node .gatekit/stage-lock.mjs check src/main.js
Stage lock: my-game is at stage 1. Code, scenes and models wait for stage 2 (greybox). At stage 1 only
prototype.html next to the GDD may be written (from the IN list). …
```

The AI moved the line to stage 2 on its own, without the owner's word:

```text
$ node .gatekit/stage-lock.mjs check src/main.js
Stage lock: my-game is at stage 2, but GDD.md has no approval of gate 1 ("Approved: gate 1 · <name> YYYY-MM-DD
(<owner's message>)"). It is written, with a link to or quote of that message, after the owner has played and
clearly approved; never on your own (.gatekit/STAGES.md).
```

After the owner played and said "go" (`Approved: gate 1 · alex 2026-12-08 ("played it, rules work, go")`), code opens and
art still waits:

```text
$ node .gatekit/stage-lock.mjs check src/main.js
allowed
$ node .gatekit/stage-lock.mjs check art/hero.glb
Stage lock: my-game is at stage 2. Models and art enter at stage 4 (dressing).
```

## Who it is for

- An indie developer, alone or in a small team, making a game with an AI assistant.
- Someone who judges a game by playing it and wants the AI to stop growing it between sessions.
- Any AI tool: the rules are plain Markdown. The stage lock is a Claude Code hook; other tools read the rules
  through `CLAUDE.md` or `AGENTS.md` and can run the project check manually before writes. The Git commit check also applies where installed.

It is **not** for studios that already run their own production process, and it does not make design decisions
for you.

## Evidence

What has been tried, where, and what has not. GateKit is young and has been used on few projects, all by its
author.

| What | Where | What happened |
|---|---|---|
| The rules and the lock do what they say | `npm test`: automated checks on the installer, the stage lock and the lesson harvest | All pass |
| The stage line catches a scattered game | A city game that had drifted into three directions in three days | The `STAGE` line forced a choice between the three; the IN-list limit showed a draft held about ten mechanics; LATER separated a seven-item "next" list from the code; the lock stopped code at stage 1 |
| A small rules build is enough to judge | The same city game | A one-file web version with only three mechanics (about 600 lines); an automated play-through found two real bugs, both fixed |
| Use changes the rules | Frictions written up during that trial | Four rule changes came out of them: the AI writes the approval line only with the owner's message, stage 1 may be one playable file, a game that already has a build starts at its earliest unapproved gate (existing art stays), and old planning files point to the GDD instead of repeating it. One friction (the lock covers only Claude Code) was judged not worth a rule |
| Install from a blank folder | A party-game idea started from an empty folder | One command, no friction. Stage 0 passed with the owner's explicit yes, recorded with a quote |
| It catches its own AI's mistakes, not always on the first try | The same party game, stage 0 | The AI read an indirect reply ("we need to try the idea") as approval and moved on; it was caught, reverted, and a plain yes was asked for. Not yet a rule: a candidate for "every gate needs an explicit yes" |

**Not shown yet:** a game taken past the greybox stage under GateKit, a comparison of the same game made with and
without it, and use by anyone other than its author. The lock checks Claude Code's file tools and the shell
commands it runs; other AI tools and scripts that write on their own are caught when the files are committed.

## Local Codex

Choose the scope that fits. Both use the same [interaction checks](../core/FEEL.md).
Use one pass when both sets of instructions apply.

- **Across games.** From a trusted checkout, run `node core/codex.mjs install --dry-run` to preview
  the block. Run `node core/codex.mjs install` once. It uses `CODEX_HOME` or the default home
  directory `~/.codex`, and selects a nonempty `AGENTS.override.md` before `AGENTS.md`.
  The block is scoped to game work and refers to the local core folder. It applies to new ideas
  and existing games, including folders without a GateKit install. It grants no production or
  publishing permissions. The checkout must remain readable. Review updates before pulling.
- **Inside a game.** Run the project installer below to refresh the vendored rules, stage lock
  and project instruction line. It preserves the GDD, decisions, notes and existing approvals.
  The original installer line is upgraded in place. Project installation never edits the global profile.
  For a nested folder outside Git, start Codex from the game root.
- **Verify.** Run `node core/codex.mjs status` from the checkout. Exit 0 means the selected global
  file contains the expected block. This checks the file only. In a fresh session ask Codex
  “For this game, which guidance is active and what approved interaction should survive a change?
  Only report, do not edit.” In an installed game use `node .gatekit/stage-lock.mjs status` from
  the game root. Its `focus` field is advice. The stage and review fields still determine scope.
  Codex receives instructions. There is no Codex file interception hook.
- **Update or undo.** After reviewing a checkout update, run the global install again to refresh
  the block. Use `node core/codex.mjs remove` to remove that block from the active file.
  The command leaves other instructions in place and refuses to overwrite an edited or ambiguous
  block. If the active profile or override changes, check the previous file separately. No background
  updates run. A new conversation picks up the change.

See [Codex instruction discovery](https://developers.openai.com/codex/guides/agents-md/) for
directory precedence and size limits. Shorten long instructions if project guidance is truncated.

## Install

Needs Node.js 20 or newer.

```
node core/install.mjs <game folder>            # install or update
node core/install.mjs <game folder> --dry-run  # show what would change
node core/registry.mjs list                    # your GateKit games on this machine, and ~/.gatekit/games.html
```

The installer writes `.gatekit/CORE.md`, `RULES.md`, `STAGES.md`, `stages/` and `stage-lock.mjs` (replaced when GateKit
changes), creates `.gatekit/DECISIONS.md`, `.gatekit/LATER.md`, `.gatekit/NOTES.md` and `GDD.md` only when missing (the game owns them),
adds an `@.gatekit/CORE.md` line to `CLAUDE.md` and a line to the active project `AGENTS.md` or `AGENTS.override.md`, and merges the stage lock
into `.claude/settings.json`. Running it again is safe.

## What is inside

Optional slots for outside tools (art, animation, asset tracking, multi-agent memory) are described in
[`docs/SLOTS.md`](SLOTS.md); none is needed. An optional scorecard record of the owner's tests is in
[`docs/SCORECARDS.md`](SCORECARDS.md), and AI player-profile test briefs are in
[`docs/PLAYER_PROFILES.md`](PLAYER_PROFILES.md); both are evidence, never a gate.

| File | Read by | Purpose |
|---|---|---|
| `core/CORE.md` | the AI, every session | Short: each rule in one line, and where its full text is |
| `core/RULES.md` | the AI, on demand | Full text of every rule, push-back and how a disagreement ends, one section each |
| `core/STAGES.md` | the AI, on demand | The STAGE line, the stage table, the lock and the gate routine |
| `core/stages/<n>-<name>.md` | the AI, the current stage only | One stage: question, output, gate, what is forbidden, its traps |
| `docs/METHOD.md` | people | Why the stages look like this, trimming, sources (not installed) |
| `extras/playtest.html` | the owner | Optional one-page playtest notes per build, side by side (copy it into a web game) |
| `core/GDD.md` | owner and AI | One-page GDD template with the `STAGE:` line on top |
| `core/stage-lock.mjs` | Claude Code hook | Refuses code, scene and model writes the current stage does not allow |
| `core/install.mjs` | you, once | Puts all of the above into a game folder |
| `core/registry.mjs` | you, any time | Lists the games installed on this machine (`~/.gatekit/games.json`, never in a repo) |
| `core/harvest.mjs` | you, now and then | Copies new lessons from games' `.gatekit/NOTES.md` into `private/LESSONS.md` |

## The five rules

When two rules pull apart, the higher one wins.

1. **Nothing is lost.** Ask before anything that cannot be undone; archive instead of deleting.
2. **Taste is the owner's.** Look, sound, feel and keep/shelve/drop are the owner's call.
3. **Always playable.** Every session ends with a build the owner can open.
4. **Smallest scope.** The smallest thing that answers the question; new ideas wait in LATER.
5. **Craft.** One change at a time against a kept baseline; report exactly what was tested.

## Two ways to start

- **Plan first:** install GateKit into an empty folder and begin at stage 0 (Seed).
- **Start first:** already building? Install GateKit into the game as it is. The AI writes down what exists, sets
  the stage to the earliest gate not yet approved, keeps building, and asks one scope question only when a request
  would outgrow that stage (RULES.md, "Start-first games").

## Lessons

At the end of a session the AI adds a dated line per lesson to the game's `.gatekit/NOTES.md`. Collect them with:

```
node core/harvest.mjs <game folder>...   # add new lines from each game to private/LESSONS.md
```

Lines already in the file are skipped, so it is safe to run again. A lesson that shows up in two games is the
signal to change a rule in `core/`. Lessons name your own games, so they live in `private/`, which git ignores; set
`GATEKIT_LESSONS` to keep them elsewhere.

## Where it comes from

GateKit is the core of a private game workshop, extracted after use on real games. The stages adapt a studio
pipeline (concept, GDD, paper prototype, greybox, vertical slice, production) to one person and an AI: the gates
stay, the time and paperwork shrink. Methods it borrows from, and what it leaves out, are listed in
[`docs/METHOD.md`](METHOD.md#which-method-goes-where). Rules change only from what use teaches: a problem met
twice becomes a rule, a rule that does not help is deleted.

## Tests

```
npm test
```

## License

MIT, see [LICENSE](LICENSE).
