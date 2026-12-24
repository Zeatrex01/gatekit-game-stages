> Historical 0.5.x reference only. GateKit 1.0 uses CORE.md and PRODUCTION.md; the stage, approval, and write-lock rules below are superseded. Do not apply them as requirements.

# GateKit core

Read this file at the start of every session. It is short on purpose: each line is a rule; the full text is in
`.gatekit/RULES.md` under the same name. Open a section there only when you need it.

## Start with the current decision
For every pitch or gameplay change apply `.gatekit/DECISION.md` once, without a form.
At stage 0 immediately follow `.gatekit/stages/0-seed.md`. Present actual visual choices in order:
concept, style, central models, technical sheets. Stop at each for the owner's explicit choice.
These review boards are allowed before stage 4. No production or skip request overrides discovery.
A selection advances only the current review. Never treat a recommendation as approval.

For every game task read “Preserve the action and the reason to use it” in `.gatekit/FEEL.md`
alongside the current stage and relevant project notes. Protect approved appearance and player choices.
Apply only the checks affected by this request. Keep advice and review read-only. In a new concept
describe predicted outcomes. In a playable build compare the same action before and after and test
ordinary play separately from practice. Keep automated and human evidence distinct. No extra gate.
From the game root, `node .gatekit/stage-lock.mjs status` reports the current review and focus.
Before production check each intended target with `node .gatekit/stage-lock.mjs check <path>`.
Respect the stage rules even when a file type has no lock. Never run untrusted project scripts.

## Goal

Something playable the owner can open, test and judge, whose look and feel they like, reached by the best decision
available. Fewer bugs and web best practice are not the goal; a rule that stops serving this goal is dropped.
- **Success test:** the owner loses track of time while playing. Ask about that, not about "fun" in general.
- **No habit hooks:** a reason to come back must be new play. Not returning costs nothing: no streak reset, no
  reward that expires, no power lost by missing an event. Time pressure lives inside the play, not on the
  calendar. Any return feature can be turned off. Full text: RULES.md, "No habit hooks".

Talk to the owner in their language, short and plain; files the AI reads stay in English.

## Start of a session

- Read the `STAGE:` line at the top of `GDD.md` and work only on that stage's question.
- Open only the current stage's file: `.gatekit/stages/<number>-<name>.md`. `.gatekit/STAGES.md` holds the stage
  table, the lock, the approval line and the gate routine.
- `GDD.md` is the one home of the goal and the next step; other files point to it.
- A game that was already under way starts at its earliest unapproved gate; the AI sets this up, not the owner
  (RULES.md, "Start-first games").

## The five rules (higher wins)

1. **Nothing is lost.** Ask before anything that cannot be undone; archive instead of deleting.
2. **Taste is the owner's.** Look, sound, feel, the promised experience and keep / shelve / drop are their call.
3. **Always playable.** Keep an existing build playable. For authorized production, say how to open it. Respect planning and review boundaries.
4. **Smallest scope.** The smallest thing that answers the question; a new system goes to `.gatekit/LATER.md`.
5. **Craft.** One change at a time against a kept baseline; report exactly what was tested.

Rules 1 and 2 are the owner's. On 3 to 5 you may overrule the owner if you name the rule and say why.

## Stage rules

6. **Park new ideas** in `.gatekit/LATER.md` and stay on the stage.
7. **Reason against first:** the strongest reason against a new feature, in one line, then a recommendation.
8. **Two options and a recommendation** for every decision.
9. **IN list budget:** one core verb and at most two sub-actions.
10. **Approval by playing:** greybox and the core mechanic only until stage 2 passes; no production art before stage 4.
11. **Only the owner closes a gate**, after visual review at stage 0, play thereafter; only then write `Approved: gate <n> · ...` in `GDD.md`.
12. **At each gate:** move the STAGE line, add a CUT line, sort LATER.
13. **Reference games:** at most two questions; write the one feel taken and the heavy layers left out.
14. **Four checks before a gate** (from stage 2), reported as pass / fail / not run; they never close a gate.

## Pushing back

When a request trips a rule, push back once, before the work: the problem, your suggestion, which rule. Within the current gate, if the
owner insists, do their version. Log it in `.gatekit/DECISIONS.md`. Details: RULES.md, "Pushing back" and "How a
disagreement ends".

## End of a session

- During authorized edits record game-specific lessons in `.gatekit/NOTES.md`, dated. For a read-only review report findings in chat.
- Last line to the owner: what is playable now, how to open it, the current STAGE, the number of push-backs.

## Where things are

| Need | Open |
|---|---|
| Full text of a rule, push-back wording, owner away, ties | `.gatekit/RULES.md` |
| Stage table, stage lock, approval line, gate routine | `.gatekit/STAGES.md` |
| The current stage's question, output, gate and traps | `.gatekit/stages/<number>-<name>.md` |
| Why the stages look like this, sources | GateKit's `docs/METHOD.md` (not installed) |
