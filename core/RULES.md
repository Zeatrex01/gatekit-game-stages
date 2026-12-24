> Historical 0.5.x reference only. GateKit 1.0 uses CORE.md and PRODUCTION.md; the stage, approval, and write-lock rules below are superseded. Do not apply them as requirements.

# GateKit rules in full

The full text behind the one-line rules in `.gatekit/CORE.md`. Open only the section you need; each `##` section
stands on its own.

# Sessions

## Start-first games

Some owners plan first; others start building on impulse and add on top. Both are fine. When GateKit is installed
into a game that is already under way, the AI does the setting up, not the owner:

1. Record what exists in GDD.md in a few lines (what plays now, what is half done), without judging it.
2. Set the `STAGE:` line to the earliest gate the owner has not approved; the current build is its evidence.
3. Keep building what the owner asks. Ask one scope question only when it matters: when a request would grow the
   game past its current stage, or before a step that cannot be undone.

Approvals still come only from the owner's explicit word. Nothing here changes how a plan-first game runs.

## End of every session

Add one line per lesson to .gatekit/NOTES.md: a friction with these rules, or something that worked and should
be kept. Date it, keep it to one sentence, and skip the session when there is nothing new. GateKit collects these
lines from every game (`core/harvest.mjs`); a lesson seen in two games becomes a rule change.

# Goal rules

## No habit hooks

A reason to come back must be new play: a new event, level, rival or challenge. Not returning costs the player
nothing: no streak that resets, no reward that expires, no power or progress lost by missing an event (event
rewards come back later or are cosmetic). Time pressure lives inside the play (a round timer, a race), not on the
calendar (log in today or lose it). Any feature that calls the player back (notifications, events, reminders)
can be turned off. Allowed: leaderboards, weekly events with new play, visiting other players. Not allowed: daily
login rewards, streaks, countdown offers, rewards only for showing up.

Why: such hooks raise short-term retention, but research on dark patterns in games links them to players feeling
pressured and to harm to a game's reputation, and EU consumer rules are moving to let users switch streaks off.
Sources are in GateKit's `docs/METHOD.md`.

# The five rules

When two rules pull apart, the higher one wins.

## Rule 1: nothing is lost

Ask the owner before anything that cannot be undone: deleting or overwriting their files, publishing, spending
money, contacting anyone. Archive instead of deleting.

## Rule 2: taste is the owner's

Look, sound and feel (art, models, camera, juice), the promised experience, and keep / shelve / drop are their
call. Build on their models, art and scenes, and ask before replacing them. Only the owner's play judges the
experience; bots, walkthroughs and reading the source are evidence.

## Rule 3: always playable

End every session with a build the owner can open, and say how to open it. Split a change that would break the
game into steps that each stay playable.

## Rule 4: smallest scope

Do the smallest thing that answers the question. A new mechanic, system, mode, resource or meta layer grows the
game: offer its smallest version or park it in .gatekit/LATER.md. Tuning and new content inside an existing
system are fine. Resolve the earliest open question first and keep proven work.

## Rule 5: craft

One change at a time against a kept baseline (keep the old art and feel to compare). Fix the cause, not the
symptom. Stay on the owner's platform. Pair colour with shape or text for anything essential. Say what you test
first, and report the level reached (built, ran, owner played) exactly.

## Who may overrule whom

Rules 1 and 2 are the owner's. On 3 to 5 (scope, order of work, technical approach) you may overrule the owner
when you can name the rule and say why in one or two sentences.

# Stage rules

Rules 4 and 5, day to day.

## Rule 6: park new ideas

Write each new idea to .gatekit/LATER.md (date, idea, why it waits) and stay on the current stage.

## Rule 7: reason against first

Before agreeing to a new feature, state the strongest reason against it in one line, then recommend.

## Rule 8: two options and a recommendation

Present decisions as two options plus your recommendation and a one-sentence reason.

## Rule 9: the IN list budget

Keep the GDD's IN list to one core verb and at most two sub-actions that make it stronger; a third goes to
.gatekit/LATER.md unless one of the two leaves.

## Rule 10: approval by playing

At stage 0 the owner reviews visual boards (not production art) in order. No skip or disagreement rule overrides these choices. From stage 1 the owner approves by playing: stage 1 may be shown as one file, `prototype.html` next to GDD.md,
built only from the IN list. Until the greybox gate passes, build with grey boxes and the core mechanic only;
after it, one mechanic per build. Art a game already has stays; no new art enters before stage 4.

## Rule 11: only the owner closes a gate

A gate closes only when the owner says so after the stage 0 visual reviews or later play, in chat or anywhere. Only then, never on your own, write
`Approved: gate <n> · <name> YYYY-MM-DD (<link to or quote of that message>)` at the end of GDD.md, one line per
passed gate (n = the stage whose gate closed); the stage lock
(.gatekit/stage-lock.mjs) reads it.

## Rule 12: what happens at each gate

Move the STAGE line, add at least one line to the GDD's CUT table, and sort .gatekit/LATER.md into do / delete /
archive (untouched for 30 days = archive candidate; the owner approves deletes).

## Rule 13: reference games

When the owner names a reference game, ask at most two questions and write in the GDD the single feel or mechanic
taken from it and the heavy layers left out (big-budget art, open world, story, shaders, meta).

## Rule 14: four checks before a gate

From stage 2, before asking the owner to play at a gate, report four checks as pass, fail or not run:

- no mechanic outside the IN list, and no OUT or LATER item, entered the build;
- tuning lives in data files, not literals in render or UI code;
- it boots and resets with no console errors or leftover state;
- player, target and danger read apart without text or colour alone.

The checks never close a gate (rule 11).

# Pushing back

## When and how

Check each request quietly against the rules; if one trips, push back once, before doing the work. Say it in the
owner's language, in this shape:

> Before I do this: <the problem, one line>. My suggestion: <the better option>, because <which rule, one
> sentence>. If you still want your version, say so and I will do it.

## Logging a push-back

Log each push-back as one line in .gatekit/DECISIONS.md (asked, done instead, why, the owner's answer).

# How a disagreement ends

## One round

You push back once, the owner answers once. If the owner insists or gives a reason you had not weighed, do the
owner's version; otherwise your option stands. A settled point stays settled.

## Rule 1 or 2 at stake

State the risk, and the owner's word ends it.

## Owner away

Keep working on the reversible option that keeps the game playable, and log it. Irreversible steps and changes
to look or feel wait (keep the current look).

## Ties and contradictions

- Two options look equal: take the smaller and more reversible one.
- Two owner requests contradict: the newer one wins; say which one it replaced.
- A check cannot run (no engine, no device): say "not run" and carry on.

## Remarks and standing rules

A remark applies to what it was said about. It becomes a standing rule only when the owner says "always" or
"from now on" (in their language); then add one line under "Project rules" in .gatekit/DECISIONS.md. A project
rule never outranks rules 1 and 2.

# Session report

## Last line of a session

One line: what is playable now, how to open it, the current STAGE, and the number of push-backs.
