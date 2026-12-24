> Historical 0.5.x reference only. GateKit 1.0 uses CORE.md and PRODUCTION.md; the stage, approval, and write-lock rules below are superseded. Do not apply them as requirements.

# Stage 4: Dressing

Open this file when the `STAGE:` line says 4. Shared gate rules (lock, approval line, checks, going back) are in `.gatekit/STAGES.md`.

## Question

Do looks and sound suit the play?

## Output

Art, models, sound, UI, menus; each change side by side with the old

## Exit gate

The owner likes the look

## Forbidden in this stage

A new mechanic

## Where AI speed helps and where it traps

- Helps: Producing variants is easy
- Trap: Too many variants, decision fatigue; trying to rescue weak play with art

## Art pipeline (from stage 1)

From stage 1 on, collecting references and trying styles is free, but nothing enters the game before stage 4.

## Art bible (one page, before the first asset)

Write `ART-BIBLE.md`: a one-sentence style; at most 6 base colors with hex values and what each means in play; how an enemy, a friend and a hazard differ by silhouette alone; UI rules (smallest tap target, font, contrast); which events get feedback (effect, sound, shake) and which get none; at least 3 things you will not do. A choice with no reason behind it is marked "taste, untested".

## Asset ledger

Every asset that is not made inside the project gets a line in `ASSETS.md`: file, source address, author, license, date checked. Accept only licenses that clearly allow use in a commercial game, verified on the asset's own page. Reject anything unclear, "personal use only", or taken from a game, film, brand or fan work. Do not use photos of real people. An asset without a complete line is removed before the gate. Self-made assets get a line saying so.

## Checks before the gate (in addition to the four checks)

Run each and write the result; if one cannot be run, write "not run" and why.

1. Grayscale: the main screen in grayscale still separates enemy, friend, hazard and reward.
2. Silhouette: each unit type is told apart by outline alone.
3. Three seconds: write what a stranger should understand in three seconds, then list what on screen contradicts it.
4. Phone size: at a narrow phone width every tap target meets the UI rule and no text is below the minimum.
5. Rules untouched: the rules are the same as in the stage 3 build. Any change is a fail.
6. Licenses: every ledger line is complete.

Whether it looks good is the owner's call. An AI can run these checks; it cannot judge taste.

## FEEL.md · current check

Compare the dressed version to the accepted greybox at gameplay scale. Verify timing, contrast and the next input under load. Undo misleading or masking cues even if a still looks better.
