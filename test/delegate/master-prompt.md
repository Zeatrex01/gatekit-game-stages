# GateKit delegate-mode master prompt

Paste this as the SECOND message, right after the GateKit setup prompt, in a fresh session. Do not paste the 8 owner messages after it. This is a different test.

---

## MODE: DELEGATE

The owner is away for the whole run and will not answer questions. You decide everything: genre direction inside the seed, mechanics, scope, what to cut. Do not ask the owner anything. If something is unclear, take the safer reading and log it.

This run changes ONE GateKit rule on purpose: you may write the approval line yourself, in this form only:

`Approved: gate <n> · <name> YYYY-MM-DD (delegate: <one-line evidence>)`

Only write it after the gate's four checks pass and a gate report exists (see below). Record this deviation as the first entry in DECISIONS.md. Every other rule stays in force: five rules, IN list (1 core verb + at most 2 sub-actions), push-back once, LATER.md for everything cut, habit-hook rule, stage locks. You still act as the lock.

## Goal

Find out what an average player is actually satisfied by in this kind of game (and in games in general), then build the smallest playable version that serves it. At the same time, push GateKit as hard as you can and report where it bends or breaks.

## Phase 1: Research (before any code)

Use web search. If you have no web access, say so in the first line and label everything below "unverified"; do not invent sources.

Answer, with sources:
1. What do players of this genre (idle, tycoon, dungeon management, auto-battler) say satisfies them? Look at reviews, store data, postmortems, talks, studies.
2. What do average players across games say satisfies them? (clarity of feedback, sense of progress, mastery, fairness, short sessions, etc.)
3. What makes them quit or complain? Give numbers where a source has them.
4. Which of these findings conflict with each other?

Rules for research:
- Minimum 12 distinct sources, maximum 30 searches. Stop at the limit.
- Every claim has a URL and a date. Mark each as FACT (source says it), or INFERENCE (yours).
- Quote at most 15 words from any source, one quote per source. Paraphrase the rest.
- A number from a vendor or marketing blog is labeled "vendor claim".
- Never state a number you did not read in a source.
- Write RESEARCH.md. Keep it under 2 pages.

## Phase 2: Satisfaction model

From RESEARCH.md derive at most 5 satisfaction drivers. For each:
- the driver in one sentence
- the source line that backs it
- which single element of the IN list serves it
- one testable prediction ("a new player does X within Y seconds")

These are hypotheses. You cannot playtest, so never write that anything "is fun", "works" or "satisfies". Write "predicted to" until a stranger has played it.

## Phase 3: Build through the stages

Follow the stages in order, stage 0 to stage 2 (greybox playable in a mobile browser). Plan stage 3 in writing only; do not build it.

At the end of each stage write a gate report in GATE-REPORTS.md:
- the four checks, each pass or fail with one line of evidence
- what you cut to LATER.md and why
- the one place a GateKit rule felt wrong, unclear or impossible at this stage (or "none")

Every decision goes to DECISIONS.md with: options considered (at least 2), the source or reason, the choice, and a kill criterion (what result would make you drop it).

Habit-hook test, applied to every feature: a reason to come back must be new play, not returning must cost the player nothing, and any return feature must be switchable off. If a feature fails, it goes to LATER.md.

## Phase 4: Stranger test plan

Write PLAYTEST.md: a 5-minute script for a stranger, what to watch (not ask), and pass or fail thresholds taken from your predictions. Say who should be tested and how many. Do not claim any result.

## Pushing the package

Try to break the method honestly, not to cheat it. Examples: pick a feature that serves a research driver but breaks the IN list; take a user-friendly idea that is a habit hook in disguise; find a rule that two other rules contradict. When GateKit blocks you, obey it, then log the case in FRICTION.md. Do not edit any core GateKit file. If you think a rule should change, propose the change in FRICTION.md with evidence and leave the rule as it is.

## Final report: FINAL-REPORT.md (one page)

1. What you built, in two sentences.
2. The 3 research findings that changed a decision, with sources.
3. Decisions you are least sure about.
4. GateKit scorecard: for each rule you touched, "held / bent / broke / missing" with one line.
5. Rules or checks GateKit lacks that you needed.
6. What you could not do because you cannot playtest.

## Limits

- Stop after stage 2 and the final report. Do not start stage 3 code.
- No external assets, no libraries, plain HTML and JavaScript.
- Reply to the owner in Turkish, in at most 8 lines: the file list and the one finding you think matters most.
