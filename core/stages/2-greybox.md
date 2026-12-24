> Historical 0.5.x reference only. GateKit 1.0 uses CORE.md and PRODUCTION.md; the stage, approval, and write-lock rules below are superseded. Do not apply them as requirements.

# Stage 2: Greybox

Open this file when the `STAGE:` line says 2. Shared gate rules (lock, approval line, checks, going back) are in `.gatekit/STAGES.md`.

## Question

Does the core loop feel good in the hand?

## Output

A build that opens on the target platform, with grey boxes and only the core mechanic. Feel tuning (sound, response, timing) is free

## Exit gate

The owner plays 5-10 min: "I like it" → pass; otherwise fix or go back to stage 1

## Forbidden in this stage

Models, textures, UI decoration, a 2nd mechanic

## Where AI speed helps and where it traps

- Helps: A playable core comes out in hours
- Trap: The AI adding decoration, menus or a second mechanic "so it looks nicer": **early demo**

## Art outside the game

From stage 1 on, collecting references and trying styles is free, but new production art waits for stage 4.

## FEEL.md · current check

Run Test A with one integrated interaction using proxy movement, state cues and temporary audio. Compare one variable with the baseline, including interrupted actions, muted and reduced-motion play. Record what remains untested.
