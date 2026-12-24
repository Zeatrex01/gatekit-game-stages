# GateKit 1.0 — guidance, not gates

Start from the actual request, source, decisions, last working build, target platform and existing tooling. Choose useful work rather than imposing a fixed sequence. No mandatory STAGE, GDD, approval record, visual boards, gate or write lock. Existing stage/choice records are history, not permissions. Preserve the owner's creative choices, project scope and explicit authorization for consequential, irreversible or external actions. Real tool permissions and project security checks still apply.

## Three work areas (not sequential permissions)

| Work area | Choose when | Evidence/output |
|---|---|---|
| Technical production | Prototype, implement, repair, create art, integrate or optimize | A scoped playable increment or source change; actual checks and limits |
| Gameplay validation, balancing and polish | Improve the first experience, difficulty, economy, interaction or game feel | One question, observable expected behavior, evidence, scoped change or recommendation |
| Player-facing validation | Prepare a beta, soft launch, distribution or release decision | Build identity, stability & distribution checks, applicable player evidence, limitations and decision |

Read **PRODUCTION.md** for technical production choices, gameplay checks, audience tests and the adjacent-effects feedback loop. Read **FEEL.md** for input, contact, consequence, recovery and continued play. Use **DECISION.md** when evaluating uncertain alternatives, not as an extra approval ritual.

For a new idea, clarify the intended core, style and outcome where necessary; make authorized prototypes without additional restrictions. For existing work, do not restart concept discovery. Only apply relevant checks; if asked solely for review or advice, do not edit. Reuse the compatible engine, libraries, native authoring tools, existing project QA and profiling; avoid a second implementation or checklist. Keep approved appearance, gameplay, save, controls and data formats. Choose techniques before creating resources, then validate using the real game. Humans choose subjective style and can validate enjoyment; a scripted run cannot establish fun or retention.

## Each meaningful change

- Identify what must stay and the intended difference. Keep the last good build and editable source.
- Trace the changed feature's dependencies and adjacent consumers. Exercise affected paths on the real build, including nearby states and common input, not only the originally failing example. Fix regressions caused by the patch before claiming completion; separately disclose unrelated pre-existing issues.
- Report what changed, what stayed, actual evidence and what remains unverified. Continue authorized work independently if a human test or device is unavailable; label that evidence gap.
- Preserve project decisions and existing notes. Record lasting decisions accurately, never invent approval. No requirement to create plans, logs, stages or files just to satisfy GateKit.

Use the relevant work area at any point, not as a license to publish, spend, contact testers, change production settings or exceed scope. Keep review-only work read-only. Never run untrusted scripts. Old RULES.md, STAGES.md, stages/ and historical notes do not add active permission requirements.
