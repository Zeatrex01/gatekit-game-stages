> Optional historical scoring/tool examples. GateKit 1.0 uses CORE.md and PRODUCTION.md; any stage restrictions below are superseded. Use only relevant examples and do not treat scores as gates.

# Scorecards: an optional record of the owner's tests

GateKit closes a gate with the owner's one-sentence decision (rule 11). A scorecard does not change that. It is an
optional record, kept next to the GDD as `SCORECARDS.md`, that helps the AI learn the owner's taste and makes the
lowest areas the targets of the next stage. It is evidence, never a gate.

For web builds, `extras/playtest.html` keeps the same idea as one page per game: rows, the AI's guess, the owner's
score and reason, build by build.

# How a scorecard is used

## The prediction column

Before the owner plays, the AI writes its own predicted score for every row. The owner then scores. Any row where
the two differ by 2 or more gets one line on why the AI missed. The AI never fills the owner's column.

## Scale

Scores run 1 to 10. The owner's scale from 2026-10-26: 7 means "close to what I wanted", 4 means a failure.

## The experience row

The GDD states the promise in one sentence. The experience row asks whether the build delivers that promise, not
whether it is "fun": a horror game is judged on fear, a farm game on calm. For a game whose promise is fun, it is the
same question.

# Scorecard A: the greybox gate (stage 2)

## Table

| Row | Question | Evidence | AI prediction | Owner |
|---|---|---|---|---|
| References | Which games did we take from, and what exactly: a mechanic, a feel, an art idea? | Sources opened, with links | (list) | (agree or correct) |
| Experience: delivers the promise | Did it make you feel what the GDD promises? What were the best and worst moments? | The owner's play | | |
| Readable core | Is it clear what to do, what to decide and what happened, without being told? | `first-contact` and `visual-only` profiles (`docs/PLAYER_PROFILES.md`), and the owner | | |
| Feel | Do the controls answer at once on the target device, with rhythm and no dead time? | The feel rubric below, and the owner | | |
| Juice | Where exactly is it satisfying? List each moment and its channels (motion, sound, camera, timing, haptics). Which channels are missing? | The feel rubric below | | |
| Balance | Is each target met? | A scripted player over several seeds, if the game has one | met / not met per target | — |
| Decisions | How many real choices come up a minute, and is any option always best? | `planner` profile | | |
| Verdict | Continue, revise (what) or drop | — | — | |

## Feel rubric

Seven dimensions, each scored 0 to 2: responsiveness, clarity, impact, rhythm, payoff, dead time and overload (the
last two are inverse: less is better, so 2 means little dead time or noise). Total out of 14.

| Total | Band | Meaning |
|---|---|---|
| 12-14 | Alive | Feels great; ready for content. Minor polish only. |
| 9-11 | Breathing | The core feel is there; 1-2 dimensions need work, fixable without redesign. |
| 6-8 | Flat | Works but does not engage; targeted feel work on the weakest dimensions. |
| 3-5 | Muddy | Real feel problems; rework the feedback chains. |
| 0-2 | Dead | No game feel; rethink the core. |

## A healthy result

A result that usually goes with the owner's "I like it": Experience 7 or more, feel 9 or more out of 14, every
balance target met. Only the owner's words pass the gate.

# Scorecard B: each owner test (stages 3 and 4)

## Header

Build and version, device, date, minutes played.

## Table

| Row | AI prediction (written before the owner plays) | Owner | Gap | Owner's note |
|---|---|---|---|---|
| Art | | | | |
| Models | | | | |
| Game logic | | | | |
| Mechanics | | | | |
| Environment design | | | | |
| Enemies and characters | | | | |
| Experience: delivers the promise | | | | |
| Feel | | | | |
| Juice | | | | |
| Platform fit (controls, session length, readable on the target screen) | | | | |

Rows that do not apply yet (no art at stage 3) are left as "—".

## Four questions after the table

- the best moment;
- the worst moment;
- where I stopped, and why;
- the one thing to change first.

## Reading the result

No row below 5, with Experience and Mechanics at 7 or more, is a healthy test. The lowest rows become the targets
of the next stage. The gate still closes only on the owner's words.
