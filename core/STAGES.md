> Historical 0.5.x reference only. GateKit 1.0 uses CORE.md and PRODUCTION.md; the stage, approval, and write-lock rules below are superseded. Do not apply them as requirements.

# Stages: table and shared gate rules

Open this file when the `STAGE:` line is missing, a gate is near, or the stage lock refused a write. For the work
of one stage, open only `.gatekit/stages/<number>-<name>.md`.

# The STAGE line

## Format

At the very top of every game's `GDD.md`:

```
STAGE: <number> · <name>   |   Gate: <what closes this stage>
```

## How the AI uses it

The AI reads this line at the start of every session and does only that stage's work. When a request outside the
stage comes in, it says so once and writes it to `.gatekit/LATER.md`. Discovery and approval requirements cannot be skipped. Within those limits, if the owner still wants it, the work is
done, but the skipped stage is noted in `.gatekit/DECISIONS.md`.

## Examples

```
STAGE: 0 · Seed      |   Gate: promise + loop + "we drop it if" sentence approved
STAGE: 2 · Greybox   |   Gate: the owner plays 10 min and says "I like it"
STAGE: 3 · Slice     |   Gate: keep/drop for each of 3 mechanics; slice 15 min
```

# The stages

Use FEEL.md throughout. The stage 0 boards remain non-playable. Greybox includes provisional
movement, sound and readable reactions for the core rule. Slice tests voluntary continuation.
Neither adds production assets or an approval shortcut.

## Stage table

| # | Stage | One question | Output | Exit gate | Forbidden |
|---|---|---|---|---|---|
| 0 | **Seed** | Which game, look and models? | Illustrated concepts → style frames → central lineup → technical sheets | Explicit choice at each review and gate 0 approval | Game code, prototype, production assets |
| 1 | **Rules** | Do the rules work on their own? | One-page GDD: mechanics, expected play, IN list (1 core verb + at most 2 sub-actions), OUT list. The rules are played 2-3 rounds in text, on paper, or with one file `prototype.html` next to the GDD (IN list only), and questioned with the 5 questions | The owner plays the rules and approves; the page freezes | Code other than the prototype, art |
| 2 | **Greybox** | Does the core loop feel good in the hand? | A build that opens on the target platform, with grey boxes and only the core mechanic. Feel tuning (sound, response, timing) is free | The owner plays 5-10 min: "I like it" → pass; otherwise fix or go back to stage 1 | Models, textures, UI decoration, a 2nd mechanic |
| 3 | **Slice** | Do the other mechanics make the core stronger? | The IN list mechanics are added one by one; tuning in data files; one level's worth of content | "Keep / drop" for each mechanic; at the end the slice is played for 15 min and liked | A mechanic not on the list |
| 4 | **Dressing** | Do looks and sound suit the play? | Art, models, sound, UI, menus; each change side by side with the old | The owner likes the look | A new mechanic |
| 5 | **Delivery** (optional) | Can someone else play it? | Package, store/itch page, screenshots, a few people playing | The owner publishes | — |
| 6 | **Release** (optional, commercial) | Do strangers pick it, stay and gather? | Hook clip, fit test with numbers, a community home, store testing and soft launch; a drop line written before each test | Go / extend / drop after each step, against its drop line | Moving a drop line after the result; scaled paid ads before fit passes; habit hooks |

## One file per stage

`stages/0-seed.md`, `stages/1-rules.md`, `stages/2-greybox.md`, `stages/3-slice.md`, `stages/4-dressing.md`,
`stages/5-delivery.md`, `stages/6-release.md`.

# Gate rules

## The stage lock

When GateKit is installed, `.gatekit/stage-lock.mjs` runs in three places: as a Claude Code hook on the file tools
and on Bash, and as a git pre-commit hook, so a file written by the shell, another AI or a person is caught at the
latest when it is committed. At STAGE 0-1, code, scene and model files cannot be written; at stage 1 the one
exception is `prototype.html` next to the GDD, once gate 0 is approved. At stage N (from 2), they cannot be written
until the GDD holds the approval of gate N-1. At stages 2-3, model files (art) cannot be written. A script that
writes files on its own is caught only at commit.

## Visual selection records (v0.5)

For new games and upgrades still at stage 0, the installer creates .gatekit/discovery-v05.
Existing games already at stages 1–6 retain their approvals. To opt in, preserve history,
return to stage 0, add `DISCOVERY: 0.5` in GDD.md and rerun the installer.
Run `node .gatekit/stage-lock.mjs status` in the game folder to see the next review.

Append one line in GDD.md per explicit selection, in chronological order. Format:
`Selected: concept | C2 | boards/concept-C2.png | 2026-12-10 | owner quote or message link`
Use the keys concept, style, models, plan in that order. Replace all example values.
Use distinct board references (local project file or HTTPS link) and a versioned ID per review.
For a set link to a complete board or a review index. A final message may approve both plan and
gate 0 if it explicitly covers both. Append the dated gate 0 approval after the four selections.
To change a choice return to STAGE: 0 and append e.g. `Reopen: style`. That choice and all
downstream selections and gates must be reviewed again. Keep earlier history. Records are an
audit trail, not identity checks. The lock cannot verify image content or the speaker.

## The approval line

The owner works from chat or a phone and does not write to the file. So the AI writes one line per passed gate,
`Approved: gate <n> · <name> YYYY-MM-DD (<owner's message>)`, but only after the owner reviewed the complete visual seed (later stages require play) and clearly said
"approved" or "pass", with a link to that message or a word-for-word quote in the brackets. Never without the
owner's message, never by hint or silence. An old line without `gate` counts as gate 1 only.

## Time is fixed, scope bends

If a stage runs past its estimated time, the time is not extended; scope is cut (what is cut goes into CUT).

## Four checks before a gate

From stage 2 on, before the owner plays, the AI reports each as passed / failed / not run:

- nothing outside the IN list, nor from OUT or LATER, entered;
- tuning lives in data files;
- the game opens without console errors and resets cleanly;
- player, target and danger read apart without text or colour alone.

The checks do not close a gate.

## Playtest notes (optional)

For a web build, the owner can keep notes per build on one page: copy GateKit's `extras/playtest.html` into the
game folder and open it in a browser. Each build gets a score and a reason for first impression, promise, feel,
look, sound, difficulty and clarity, plus "did time fly?", and annoyed / keep / cut; builds sit side by side.
Saved in the browser and as `playtest.json`. It is evidence only: the gate still closes on the owner's words.

## Going back

When a gate cannot be passed, going back to the previous stage is not failure but part of the path. A core that
was not liked at stage 2 is not rescued with things added at stages 3-4.

## At every gate: tracking and cleanup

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

# A game already halfway

## Where it starts

It does not start over. The one-page GDD is written after the fact. The stage is the earliest unapproved gate
(stage 1 if the promise and rules were not approved, even when a build exists); the current build is played as
that gate's evidence. Existing art stays and is not deleted; but new art is not added before its own stage (4).
The goal and next step in old files (BOARD, README, NOW) move to the GDD; one line pointing to the GDD stays in
the old place.
