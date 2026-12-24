> Historical 0.5.x reference only. GateKit 1.0 uses CORE.md and PRODUCTION.md; the stage, approval, and write-lock rules below are superseded. Do not apply them as requirements.

# Stage 0 · Visual discovery

Start automatically on a rough pitch. Work in the owner's language. You do the sorting and research.
Do not give the owner a form. Resume from the first unapproved review using
`node .gatekit/stage-lock.mjs status` from the game root. Stay at STAGE: 0 throughout discovery.

## 0A · Interpret and show gameplay concepts

Reflect the fantasy, action, feeling and hard constraints in two sentences. Separate tentative
"maybe" ideas from requests. Infer reversible details and label assumptions. In the same turn show
three distinct playable directions by default. Vary the player's decision or loop, not just the skin.
For each show a real original concept image at gameplay camera and aspect ratio, a visible action
and consequence, the first 30 seconds, repeat goal, main risk, excluded scope and a small test.
Keep the visual finish comparable and achievable. Label mockups as concepts. No unrelated poster.
Compare references by the single rule borrowed and what stays out. Recommend one and explain why.
Wait for the owner's concept choice. A remix needs its own revised image and selection.

## 0B · Choose the look

Only for the selected concept, show 2–3 original style frames of the SAME moment. Lock framing,
actors, action and UI footprint. Change shape language, palette, lighting and materials. Compare
readability at target size, estimated production cost and performance risk. Wait for a style choice.

## 0C · Choose the central models

In that style identify the smallest set the player must recognize, control or interact with.
Show labeled design variants per central model, a shared scale lineup and an in-context comparison.
Include the primary tool or puzzle pieces where relevant. Distinguish reusable parts from unique
ones. Allow mixed choices and revisions. Wait for explicit selection of the complete lineup.
A partial choice keeps this review open. Do not choose a different model during technical planning.

## 0D · Show the technical plan

Before any build, show visual technical sheets for the selected set. Use measured diagrams for
dimensions, with units, scale and an annotated part breakdown. Mark proposed values as estimates.
For 3D show front, side, back and a three-quarter view, pivots, rig joints, attachment points,
motion envelopes, collision proxies, clearance risks, materials, texture and mesh budgets and LOD.
For 2D show silhouettes, layer splits, pivots, sprite size/atlas, animation keys and contact bounds.
Adapt to the engine and device. For an abstract game use the board, pieces or primary interactive
components. Explain what will be reused, what must be tested and which model will be built first.
Show the one-sentence promise, 30-second loop, feeling, reference boundaries, platform, exclusions
and drop condition together with the sheets. Ask for explicit approval of the plan and seed.
If only the plan is approved, wait for the seed approval. Never infer either from silence.

## Evidence and changes

Use an available image tool or owner-provided visual material for the actual review boards.
Present images directly, clearly associated with option IDs. Prompts, descriptions and placeholders
cannot substitute for images. If blocked, report the missing visual and stop at that review.
Keep review images outside production assets and source control. Retain accessible project links.
After each explicit owner selection append the matching record in GDD.md as specified in STAGES.md.
Show only the next review. A correction, question or general "go ahead" before seeing choices is
not selection. On changes reopen the affected review and its dependents. Preserve unaffected work.

No playable prototype, game code, scenes, production models, rigs or final assets during discovery.
Only after all four reviews and explicit gate 0 approval advance to stage 1 (rules). Keep the
existing stage gates. Stage 2 uses proxies sized to the approved plan. At stage 4 build one central
model first and compare it to the approved sheets in motion and at gameplay scale before scaling up.

## FEEL.md · current check

For each illustrated direction show one action and its consequence, the anticipated sound and motion, and what remains worth doing after the reveal. At style review hold the action fixed. At model and technical review show the pose change, contact and reset. Use stills or annotated beats only.
