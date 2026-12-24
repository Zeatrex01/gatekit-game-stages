> Historical 0.5.x reference only. GateKit 1.0 uses CORE.md and PRODUCTION.md; the stage, approval, and write-lock rules below are superseded. Do not apply them as requirements.

# Stage 6: Release (optional)

Open this file when the `STAGE:` line says 6. This stage opens only after stage 5, and only when the owner decides
on a commercial release. Shared gate rules (lock, approval line, checks, going back) are in `.gatekit/STAGES.md`.

## Question

Do strangers pick this game, stay with it, and gather around it?

## Output

Four steps, in this order. Before each test, write its drop line in `GDD.md` (the number or sign that means stop).

1. **Hook:** a 5-15 second muted gameplay clip as a short video. Does a stranger stop and ask where to play?
   Views alone are not demand: few viewers go on to wishlist or install.
2. **Fit:** a test with real players and numbers on the target platform: playtime, retention, click-through, and
   for paid installs the install cost and day-1 retention.
3. **Community:** one home for players. Feedback sharpens the game's identity; the promise stays the owner's. Meta
   layers (leaderboards, events, social) open here, one per build, from `.gatekit/LATER.md`.
4. **Store:** meet the store's own testing rules before release (some need a closed test with a minimum number of
   testers over a set time; check the current rule). Then a small soft launch that measures day 1, 7 and 30
   retention before a wide launch; live updates after.

## Exit gate

After each step the owner decides go / extend / drop against the drop line written before the test.

## Forbidden in this stage

- Changing a drop line after seeing the result; a drop line changes only before its test, with the owner's word
  logged in `.gatekit/DECISIONS.md`.
- Paid ads at scale before the fit numbers pass.
- Habit hooks (RULES.md, "No habit hooks"): an event brings new play; missing it costs nothing.

## Where AI speed helps and where it traps

- Helps: clip variants, store page text, reading test data.
- Trap: building meta and live operations before strangers like the core; reading comments as votes instead of
  numbers; a liked game still fails its numbers, and dropping it then is the method working.

## FEEL.md · current check

Use Test B evidence definitions. Report eligible denominators and full observation windows. Separate acquisition from voluntary return. Respect finite games, no habit hooks and existing release authorization.
