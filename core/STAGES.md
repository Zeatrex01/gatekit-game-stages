# Game development stages

The base path every game follows (GateKit, 2026-12-01). The aim is to stop the jump to an early demo: each game
passes through the stages in order, each stage has one question and one exit gate. The stages are shortened for
an indie developer (one person or a small team) working with an AI.

# Studio method, adapted for indie + AI

## Why the gates stay

Big studios spend months in pre-production: a long GDD, concept art, paper prototypes, greybox, vertical slice,
approval meetings. That time is there so budget is not burned on the wrong game. An indie developer with an AI
does not have that time; but because the AI produces things very fast, the risk of **growing the wrong game very
fast** is even higher than in a studio. So **the gates of the process are kept; its time and paperwork shrink.**

## Studio step and its indie + AI version

| In a studio | Time | Indie + AI | Time |
|---|---|---|---|
| Concept document, pitch | weeks | Seed: half a page | 1 session |
| Multi-page GDD, approval rounds | weeks to months | One-page GDD, frozen by the owner's approval | 1 session |
| Paper prototype | days to weeks | Text simulation with the AI + 5 questions | minutes |
| Greybox / blockout | weeks | Core only, greybox build | 1-2 days |
| Vertical slice | months | Mechanics one by one, each a separate build | days |
| Production, art pipeline | months to years | Dressing, side by side with the old | days to weeks |
| Publisher approval, market test | weeks | Optional, only for a commercial release | — |

## Kept and dropped

**Kept:** the order of stages, each stage's gate, greybox before art, rules written down and frozen.

**Dropped:** the volume of paperwork, layers of meetings and approvals, role separation (designer, architect and
producer are one person + AI), numeric score cards.

## Where AI speed helps and where it traps

| Stage | Advantage | Trap |
|---|---|---|
| 0-1 Seed, Rules | Asking questions, playing the rules in text and finding gaps takes minutes | Jumping to code with "let's just build it" before the page is frozen |
| 2 Greybox | A playable core comes out in hours | The AI adding decoration, menus or a second mechanic "so it looks nicer": **early demo** |
| 3 Slice | Adding a mechanic and changing tuning is cheap | Because it is cheap, a new mechanic every round: **scope creep**; a bot's or the AI's "weakest spot" pick replacing the owner's play |
| 4 Dressing | Producing variants is easy | Too many variants, decision fatigue; trying to rescue weak play with art |

In short: **making things with AI is cheap, deciding is not.** That is why a person closes every gate and the
stage line keeps the AI in that stage.

# Base principles

1. **One stage at a time.** The game's stage is written down; no work outside that stage's job is done.
2. **A person closes the gate.** The game's owner closes the gate by playing; reading is not enough. Bots,
   automated tests or AI commentary help, but do not close a gate.
3. **Rules before code.** No playable build is made before the rules are written on one page and frozen.
4. **Feel before looks.** Art does not enter the game before the core loop is liked in greybox.
5. **One change, one build.** Each added mechanic is a separate, playable version; the previous version is kept
   for comparison.
6. **A new idea waits in line.** Every idea outside the stage is written to `.gatekit/LATER.md` and weighed when
   the stage ends.

# The one required line

## Format

At the very top of every game's `GDD.md`:

```
STAGE: <number> · <name>   |   Gate: <what closes this stage>
```

## How the AI uses it

The AI reads this line at the start of every session and does only that stage's work. When a request outside the
stage comes in, it says so once and writes it to `.gatekit/LATER.md`. If the owner still wants it, the work is
done, but the skipped stage is noted in `.gatekit/DECISIONS.md`.

# The stages

## Stage table

| # | Stage | One question | Output | Exit gate | Forbidden |
|---|---|---|---|---|---|
| 0 | **Seed** | What does this game promise? | The first half page of the GDD: a one-sentence promise, a 30-second core loop, the target feeling (1-2 words), 2 reference games (for each, the single feel taken and the heavy layers left out, with at most 2 questions), platform, a "we drop it if" sentence | The owner says "yes, we want this" | Code |
| 1 | **Rules** | Do the rules work on their own? | One-page GDD: mechanics, expected play, IN list (1 core verb + at most 2 sub-actions), OUT list. The rules are played 2-3 rounds in text, on paper, or with one file `prototype.html` next to the GDD (IN list only), and questioned with the 5 questions | The owner plays the rules and approves; the page freezes | Code other than the prototype, art |
| 2 | **Greybox** | Does the core loop feel good in the hand? | A build that opens on the target platform, with grey boxes and only the core mechanic. Feel tuning (sound, response, timing) is free | The owner plays 5-10 min: "I like it" → pass; otherwise fix or go back to stage 1 | Models, textures, UI decoration, a 2nd mechanic |
| 3 | **Slice** | Do the other mechanics make the core stronger? | The IN list mechanics are added one by one; tuning in data files; one level's worth of content | "Keep / drop" for each mechanic; at the end the slice is played for 15 min and liked | A mechanic not on the list |
| 4 | **Dressing** | Do looks and sound suit the play? | Art, models, sound, UI, menus; each change side by side with the old | The owner likes the look | A new mechanic |
| 5 | **Delivery** (optional) | Can someone else play it? | Package, store/itch page, screenshots, a few people playing | The owner publishes | — |

## Art pipeline

From stage 1 on, collecting references and trying styles is free, but nothing enters the game before stage 4.

## The stage lock

When GateKit is installed, `.gatekit/stage-lock.mjs` is added to Claude Code as a hook. At STAGE 0-1, code,
scene and model files cannot be written; at stage 1 the one exception is `prototype.html` next to the GDD. From
stage 2, if the end of the GDD has no `Approved: <name> YYYY-MM-DD (<owner's message>)` line, they still cannot be
written; at stages 2-3 model files (art) cannot be written. It guards only the file tools, not shell commands.

## The approval line

The owner works from chat or a phone and does not write to the file. So the AI writes the line, but only after
the owner has played and clearly said "approved" or "pass", with a link to that message or a word-for-word quote
in the brackets. Never without the owner's message, never by hint or silence.

## Time is fixed, scope bends

If a stage runs past its estimated time, the time is not extended; scope is cut (what is cut goes into CUT).

## Four checks before a gate

From stage 2 on, before the owner plays, the AI reports each as passed / failed / not run:

- nothing from OUT or LATER entered;
- tuning lives in data files;
- the game opens without console errors and resets cleanly;
- player, target and danger read apart without text or colour alone.

The checks do not close a gate.

## Going back

When a gate cannot be passed, going back to the previous stage is not failure but part of the path. A core that
was not liked at stage 2 is not rescued with things added at stages 3-4.

# The five questions of stage 1

1. What is the promise, and does the core loop carry it?
2. What happens when the player gets bored; what pulls them back?
3. Where are risk and reward?
4. Which choice the player makes really matters?
5. What can we take out without breaking the game? (That thing leaves the IN list.)

# Human-led order and trimming

## Division of roles

The AI steers and proposes decisions; the person approves. The AI's job is to offer a proposal and its reason at
every step; the person's job is to choose. Taste in look and feel and hard-to-undo steps (deleting, publishing,
money) are always the person's. On scope, order of work and technical approach the AI may push back against the
person's request, giving its reason; the last word is still the person's, but the push-back is recorded.

## The problem trimming solves

AI models tend to please the user; they say "great, let's do it" to every idea. That is not fixed by personality
or by a "be more critical" instruction. It is fixed **by structure**: steps the AI must pass before it says yes.

## Trimming rules

1. **A new idea is not built at once.** It is first written to `.gatekit/LATER.md`. It is read at the stage gate;
   it goes in only if it serves the stage's question.
2. **"Why not" first.** For every new idea the AI first writes the strongest reason against it, then gives its
   recommendation. If the reason against is weak, the answer is yes.
3. **Budget: one in, one out.** The IN list is 1 core verb + at most 2 sub-actions. If a new mechanic goes in, one
   comes out; the AI proposes which one.
4. **Decisions are two options + a recommendation.** The AI does not offer "let's do all of them". Every decision
   has two paths; it recommends one and says why in one sentence.
5. **A CUT list at every gate.** When a gate is passed, the AI writes at least one item that was deliberately cut
   in that stage. An empty list is a sign that no trimming was done.
6. **A push-back is recorded.** If the person wants something despite the AI's objection, it is done; the
   objection is written as one line to `.gatekit/DECISIONS.md`. Looking back later, you can see who was right.

## Why not a skill package

This order does not rest on a ready-made "studio" or skill package; it rests on a few files: `GDD.md` (the STAGE
line), `.gatekit/LATER.md` and `.gatekit/DECISIONS.md` (both already come with GateKit; this order adds no new
file). It works with any AI and any tool. The rules are updated from what use teaches: a problem met twice becomes
a rule, a rule that does not help is deleted.

# Tracking and cleanup

- **Files are updated when work ends.** When a job ends, the related file (GDD, STAGE line, LATER) is updated in
  the same session; no "I'll write it later".
- **The STAGE line is checked at the gate.** When a gate is passed, the line moves to the new stage and the CUT
  list is written. If several AIs or sessions work on the project, whoever coordinates them checks this.
- **LATER is sorted at every gate.** Each item gets one of three decisions: do (into the next stage's IN list),
  delete, archive.
- **30-day rule.** An item untouched for more than 30 days is an archive candidate; the AI says so at the gate.
- **Deleting needs the owner.** The AI proposes a delete, the owner approves. Without approval it moves to the
  archive and is not deleted.
- **Fixed file count, no copies.** No new file is opened for the process: GDD.md and LATER and DECISIONS under
  `.gatekit/` are enough. The goal and the next step are written only in the GDD; the game's old files do not
  repeat it, they point to the GDD (the installer adds that line).

# Which method goes where

| Method | What we take | Stage |
|---|---|---|
| **Core loop** | The 30-second repeat loop | 0 |
| **MDA** (Hunicke, LeBlanc, Zubek, 2004) | Aesthetics (target feeling) → 0; mechanics and dynamics → 1 | 0-1 |
| **One-page GDD** | The single, frozen source of the rules | 0-1 |
| **Paper prototype** | Testing rules without code; simulation in text or real paper | 1 |
| **Schell, The Art of Game Design** | 5 questions filtered from more than 100 lenses | 1 |
| **Spec-Driven Development / github/spec-kit** | The idea of "spec first, then code" and a principles file. The tool is not installed; our spec is the one-page GDD, the principles are this document | 1 |
| **BMAD-METHOD** (`bmad-code-org/BMAD-METHOD`) | The idea of a design conversation before code. Role agents, PRD and architecture documents are not taken | 0-1 |
| **Greybox / blockout** | Mechanic and level testing without graphics | 2 |
| **awesome-gamedev-agent-skills** (`gamedev-skills/`) | Not installed; game feel / level design checklists are read when needed | 2-3 |
| **GateKit notes** (2026-12) | Reference filter (the single feel taken, the heavy layers left out), 1 core verb + 2 sub-actions, the four checks before a gate. A state machine, checkpoint.json, roadmap.html and fixed timeboxes are not taken | 0-3 |
| **awesome-cursorrules** (PatrickJS) | Not taken: its game part is engine code-style rules, not design rules | — |

# Deliberately left out

- Market tests, ad/CPI tests, soft launch, scale decision: a separate release path; opened only if a commercial
  release is decided.
- Numeric score cards as a gate: the gate is a one-sentence decision. An optional scorecard record and AI
  player-profile tests live in `docs/SCORECARDS.md` and `docs/PLAYER_PROFILES.md`; they are evidence only.
- Multi-page GDD, PRD, architecture document, user stories.
- Role agents, councils, multi-agent flows: one AI is enough; an agent only for a heavy, separate job.
- Unattended "build → test with a bot → add" loops: they do not run before the stage 2 gate is passed; even at
  stage 3 they add no mechanic, only tuning and bug fixes.

# Appendix: examples and sources

## Why this base

In earlier projects the first build was set up directly as "the full game" (the core was never approved in
greybox), a new mechanic was added every round, in one project graphics came before mechanics and the game was
restarted. A heavier list of stages already existed but was not followed; this base was made usable by keeping it
short and tying it to one required line.

## Example STAGE lines

```
STAGE: 0 · Seed      |   Gate: promise + loop + "we drop it if" sentence approved
STAGE: 2 · Greybox   |   Gate: the owner plays 10 min and says "I like it"
STAGE: 3 · Slice     |   Gate: keep/drop for each of 3 mechanics; slice 15 min
```

## A game already halfway

It does not start over. The one-page GDD is written after the fact. The stage is the earliest unapproved gate
(stage 1 if the promise and rules were not approved, even when a build exists); the current build is played as
that gate's evidence. Existing art stays and is not deleted; but new art is not added before its own stage (4).
The goal and next step in old files (BOARD, README, NOW) move to the GDD; one line pointing to the GDD stays in
the old place.

## Sources

[BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD),
[BMad Game Dev Studio](https://www.mintlify.com/bmad-code-org/BMAD-METHOD/reference/modules/game-dev-studio),
[Spec Kit](https://github.github.com/spec-kit/),
[Spec-Kit announcement](https://developer.microsoft.com/blog/spec-driven-development-spec-kit/),
[awesome-cursorrules](https://raw.githubusercontent.com/PatrickJS/awesome-cursorrules/main/README.md),
[awesome-gamedev-agent-skills](https://github.com/gamedev-skills). MDA (the 2004 paper) and Schell (The Art of
Game Design) are known sources; they were not opened again from the web for this work.
