# Delegate-mode test prompts

Not installed into games. They are for testing the method, not for using it.

In delegate mode the owner is absent, so the agent writes its own approval line, tagged `(delegate: ...)`. This breaks the rule that only the owner approves, on purpose, to see whether the stages still produce a coherent game without one. The stage lock would refuse such a line in a real install, which is correct.

- `master-prompt.md`: research, a satisfaction model, stages 0-2, friction log, final report.
- `art-prompt.md`: art research, art bible, asset sourcing, stage 4 checks.

Use them in fresh cloud sessions after the GateKit setup prompt, and read the agents' `DECISIONS.md` and `RESEARCH.md` yourself: check that the sources exist. Self-reports are weak evidence.
