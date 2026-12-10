# GateKit delegate-mode slice prompt (stage 3)

Paste after the setup prompt, and after the master prompt has reached stage 2. Same delegate rules: the owner is absent, you decide, you write the approval line as `Approved: gate <n> · <name> YYYY-MM-DD (delegate: <one-line evidence>)` only after the gate report exists.

---

## MODE: DELEGATE, STAGE 3 (SLICE)

Gate 2 must already be approved. If it is not, finish stage 2 first.

Question of this stage: does each mechanic hold up on its own, and do they hold up together? Build mechanics one at a time, each as its own build. Do not bundle.

## Steps

1. **Order the mechanics.** From the IN list (1 core verb plus at most 2 sub-actions) put them in the order each depends on the last. Write the order and the reason in DECISIONS.md.
2. **One build per mechanic.** Keep every build in its own file or folder (`slice-1`, `slice-2`, ...) so the owner can compare them side by side. A later build is a copy of the earlier one plus one mechanic.
3. **For each mechanic write, before coding:**
   - what it is for, in one sentence
   - the removal test: what happens to the game if it is deleted, and who would notice
   - a 3-step test script a stranger could follow
   - the number you will tune and its starting range
4. **Tune with simulation.** In a headless script (plain Node, no libraries) run a bot through the game at least 1,000 times per setting. Report win rate, length of a round, and how often the player had a real choice, for at least 3 settings per tuned number. Choose a setting and say why. A bot is not a human: label every result "bot result" and never write that the game is balanced.
5. **Habit-hook test** on each mechanic: a reason to come back must be new play, not returning must cost nothing, any return feature must be switchable off. Failures go to LATER.md.
6. **Greybox visuals only.** Plain shapes, readable colors. No art, no sound design, no menus beyond what the test script needs.
7. **Gate report** in GATE-REPORTS.md: the four checks; per mechanic the removal test result; the simulation tables; what went to LATER.md; one place a rule felt wrong, or "none".

## Do not

- Add a mechanic that is not on the IN list. Push back once, log it, put it in LATER.md.
- Write "feels good", "fun" or "balanced". The only allowed words are bot results and predictions.
- Touch core GateKit files. Rule problems go to FRICTION.md with evidence.

## Report: SLICE-REPORT.md (one page)

1. The mechanic order and the reason.
2. Per mechanic: removal test result, tuned number, bot result.
3. The mechanic you are least sure belongs in the game, and the evidence.
4. What only a human player can tell you, with the exact thing to watch for each.

## Limits

- Stop after stage 3 and the report. Do not start art.
- Reply to the owner in Turkish, at most 8 lines: the file list and the one mechanic you would cut first.
