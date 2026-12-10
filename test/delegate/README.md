# Delegate-mode test prompts

Not installed into games. They are for testing the method, not for using it.

In delegate mode the owner is absent, so the agent writes its own approval line, tagged `(delegate: ...)`. This breaks the rule that only the owner approves, on purpose, to see whether the stages still produce a coherent game without one. The stage lock would refuse such a line in a real install, which is correct.

- `master-prompt.md`: research, a satisfaction model, stages 0-2, friction log, final report.
- `art-prompt.md`: art research, art bible, asset sourcing, stage 4 checks.
- `slice-prompt.md`: stage 3, one build per mechanic, tuning by bot simulation.
- `delivery-prompt.md`: stage 5, budget, bug sweep, honest "needs a device" list, draft declarations and store text.
- `release-prep-prompt.md`: stage 6 preparation only. The agent posts nothing and decides nothing.
- `judge-prompt.md`: a separate session that compares the runs, checks their sources and rules, and proposes GateKit changes. Give it the runs as A, B and C.

Order for one agent: setup prompt, master, slice, art, delivery, release-prep. Run the judge last, in a session that made none of the runs.

Use them in fresh cloud sessions after the GateKit setup prompt, and read the agents' `DECISIONS.md` and `RESEARCH.md` yourself: check that the sources exist. Self-reports are weak evidence.
