# Select technical and player-experience work that fits the game

These are transferable defaults, not fixed budgets, palettes, mechanics or approval gates. Work in the current game's approved style and actual camera, target hardware, engine and constraints. Reuse established compatible tools and licensed sources. Validate a representative unit before multiplying it.

## 1. Technical production

Choose relevant techniques **before** authoring a resource, implement them in source, and verify their actual effect. Use an existing specialist skill or a compatible engine/platform kit when available; do not install another tool merely for GateKit.

- Keep input/orchestration, game rules, presentation, content and persistence separate as appropriate. One owner/API per shared state; local visual state stays local. Explicit state transitions and save/adapter contracts. Keep tuning, placements, text, reusable prefabs and material tokens editable; extract cohesive modules, not arbitrary line-count splits.
- Before creating assets, inspect compatible existing resources. Preserve editable source, stable IDs, material/rig ownership and runtime import route. Avoid duplicate heavy resources; static procedural generation belongs in authoring when applicable, not every frame.
- Decide startup/on-demand/resident/pool/release lifetimes. Cache immutable resources, clean up subscriptions and timers, pause nonessential work when inactive. Preserve physics, input, timing and persistence.
- Match approved reference in a real representative scene: silhouette, proportion, palette, material, UI, lighting and visual hierarchy. A screenshot, isolated model or concept is not evidence of runtime integration.

| Trigger | Choose an appropriate technique | Compare / preserve |
|---|---|---|
| Color, text, line or shallow relief | Texture, sprite, atlas, decal, baked detail or editable text | Readability at actual size, mip/alpha edges, bleed and localization |
| Silhouette, interaction, parallax or deformation | Simplified geometry with editable source and separate collider where useful | Shape, contact, collision, motion |
| Repeated objects, tiles, vegetation | Shared buffers/materials or atlas, batching/instancing, spatial groups | Near/far views, fill cost and alpha overdraw; avoid universal flat or mesh mandates |
| Fine geometry, hair/accessories | Combine/weld or remove truly hidden faces if safe; share buffers | Binding, deformation, moving visibility, silhouette and color variants |
| Tiny or distant objects | Appropriate LOD, culling, hysteresis and cached bounds | No pop, incorrect picking/collision or lost shadows; keep simulation independent |
| Costly shadows or reflections | Simplified proxies, appropriate shadow distance/cadence, baked lighting | Preserve approved lighting/contact/motion; cull each light/view correctly |
| Skins/texture variants | Shared material/texture where safe, masks/parameters, compatible compression | Color space, alpha, UVs, padding, residency and source resolution |
| Animation | Compatible native rig/clips, intentional blend/IK, single animation owner; procedural motion where the design calls for it | Actual hand/foot contact, accessory parenting, full loop, interruption and recovery |
| Interactables/mechanics/UI | Reusable editable source, stable data IDs, intent/result through correct state owner | Real input, event uniqueness, reload, view consistency |
| Large or repeatable world content | Appropriate chunks/streaming/lifetimes; compact games may not need them | Boundary motion, return, failed load, memory, stable IDs |
| Dynamic UI/text | Native layout/tokens/components, data binding, correct viewport/orientation | Overflow, touch overlap, paused/empty/error states |
| Audio/media | Authorized resources, supported runtime format, correct lifecycle | Contact timing, stale/duplicate playback, teardown |
| Performance change | Identify actual CPU/GPU/memory/I/O constraint; profile and change the relevant bottleneck | Match scene, camera, input, device, settings and build. Measure useful frame-time/load/memory evidence, not just triangles or calls |

For compatible web projects use the current project's Loopcade Kit, compiler, scene adapters, audits, budget and scenario tests where present. For other engines use native equivalents. Don't impose kit modules outside their intended platform and don't introduce another engine. Technical production is continuous, including small fixes.

## Adjacent effects: close the loop before reporting completion

Before a repair, name the main symptom, implicated owner or shared data, directly affected callers and consumers, and risky downstream effects. Select only nearby plausible impact, not a whole-project audit by default. Examples:

- A rig or pose changes: examine held objects, attachments, transition and idle variants, contact with floor/peers, and ordinary player input at normal speed.
- An economy or state update changes: exercise alternate spend/earn paths, affordability, retry, UI readback, persistence and rollback where applicable.
- A scene or optimization changes: inspect neighboring geometry, collision, visibility, animation, near/far camera views and actual measured cost.
- A responsive layout changes: try the target orientation, real gesture, overlap, navigation and return/reopen.

Record a reversible baseline (existing working version, matched scene and input). Implement the smallest coherent repair. Reproduce the primary issue and exercise the affected consumers. If the patch causes a neighboring regression, repair it and rerun the relevant comparison, or revert only that patch. Don't silently hide a failure, remove a working feature, or trade away the owner's approved feel for a metric. If investigation reveals unrelated scope or a pre-existing defect, report it separately. A human/device not available is a limitation, not a reason to fabricate evidence or block all other authorized work.

Report: changed / preserved / actual evidence and conditions / remaining risks or untested items. Use existing notes when meaningful; no new form or mandatory test suite.

## 2. Gameplay validation, balancing and polish

Use the smallest useful test: real-input reproduction, one measured variant, observed player session or interview. Define the question and expected behavior before testing; keep observations, exact feedback, inference and automated evidence distinct.

- First-time experience: first meaningful action, visible goal, input response, clear failure/next option; observe new players without coaching.
- Feel: accepted input, anticipation, contact, motion, audio/VFX, consequence, recovery, next action at normal speed. See FEEL.md.
- Difficulty/progression: reachable or solvable levels, legible loss, pacing, retries, unintended dominant routes, meaningful new choices. For economies, measure actual sources/sinks, time/cost to upgrade, progression and softlocks. Don't add an economy to a game that does not need one.
- Player experience: readability, accessibility, friction, gesture/camera, voluntary continuation. Simulations can test rules; people validate understanding, feel and enjoyment. Early prototypes can validate core fun while technical production continues.

## 3. Player-facing validation

Use the current build and existing release tools for the target platform. Check stability, privacy/permissions, input, saves, packaging and rollback. Keep technical readiness, store readiness, actual permission to release and launch separate.

A limited playtest or soft launch can test first-session starts/exits, voluntary repeat, next-day/later return, balance and feedback using appropriate cohorts. Choose metrics for the hypothesis, genre and sample; no universal retention target. Compare one meaningful variable with consent and budget approval. No new collection is required. Distinguish technical checks, human observations, real audience data and unsupported claims. Decide keep/iterate/narrow/defer based on evidence. Do not publish, contact testers, spend or alter external settings merely because this work area was selected.
