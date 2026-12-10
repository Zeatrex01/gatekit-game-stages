# GateKit delegate-mode art prompt

Paste as the THIRD message, after the GateKit setup prompt and the delegate master prompt, in the same session. Same delegate rules apply (owner absent, you decide, self-approval line with `(delegate: ...)`).

---

## MODE: DELEGATE, ART

You own the whole art side: direction, style, UI, effects, assets. The owner will not answer questions and will not review until the end. Make every art decision yourself and log it.

Art is stage 4 (Dressing). Stage 4 code and assets need gate 3. If gate 3 is not approved yet, finish the stage 3 slice first (one level, the full core loop, no art beyond readable shapes), write its gate report, self-approve with the `(delegate: ...)` line, then start stage 4.

The rule that does not bend: art may not change the rules. If an art idea needs a new mechanic, a new sub-action or a new screen flow, it goes to LATER.md.

## Phase 1: Art research (before any asset)

Use web search. If you have no web access, say so in the first line, skip to procedural art, and label everything "unverified".

Find out, with sources:
1. What visual style do successful games of this genre use, and what makes the best ones readable at a glance on a phone?
2. What do players say they like or dislike about art and feedback in this genre (clarity, juice, clutter, color, UI size)?
3. Which art choices are cheap to produce and still read as high quality?

Rules: at least 8 sources, at most 20 searches. Every claim has a URL and a date, marked FACT or INFERENCE. Quote at most 15 words per source, one quote per source. Never state a number you did not read. Write ART-RESEARCH.md, under 1 page.

## Phase 2: Art bible (ART-BIBLE.md, one page)

Decide and write down:
- one-sentence style statement
- palette: at most 6 base colors with hex values, and what each color means in play (enemy, friendly, danger, reward, UI, background)
- shape language: how an enemy, a hero and a trap differ by silhouette alone
- UI rules: minimum tap target, font, contrast ratio, what is always visible
- feedback rules: what gets a hit effect, a sound cue, a screen shake, and what gets none
- what you will NOT do (at least 3 items)

Every choice must point to a research finding or be marked "my taste, untested".

## Phase 3: Assets, two allowed routes

Route A, make it yourself: procedural drawing with canvas or inline SVG, CSS, generated sprites, synthesized sound. No tools beyond plain HTML and JavaScript.

Route B, find it on the web: only if the license allows reuse and you can verify it on the asset's own page. Accept CC0, public domain, or a license that clearly allows use in a commercial game. Reject anything unclear, "free for personal use", or taken from a game, film, brand or fan art. Do not download or use photos of real people. If the download is blocked in your environment, say so and use Route A.

For every non-self-made asset add a line to ASSETS.md: file, source URL, author, license, date checked. An asset without a complete line is removed before the gate report. Self-made assets get a line saying "self-made".

You may mix routes. Pick whichever gives the most readable result for the least weight, and log the choice with one rejected alternative.

## Phase 4: Dress the game

Apply the art bible to the stage 3 slice. Keep the game one HTML file or one small folder, loadable on a phone browser. Budget: total size under 2 MB, no external requests at runtime, no libraries.

## Checks before the stage 4 gate

Run each and write the result in GATE-REPORTS.md. If you cannot run one, write "not run" and why. Never write "looks good".
1. **Grayscale test:** render the main screen in grayscale. Can you still tell enemy, friend, danger and reward apart? List what failed.
2. **Silhouette test:** each unit type distinguishable by outline alone.
3. **Three-second test:** write what a stranger should understand in 3 seconds, then list what on screen contradicts it.
4. **Phone size test:** at 360 px width, all tap targets meet your own rule, no text under your minimum.
5. **Rules untouched:** diff the rules between the stage 3 slice and now. Any change is a fail.
6. **Habit-hook test:** no daily-login visuals, streak flames, countdown pressure or return rewards in the art or UI.
7. **License check:** every asset line complete.

## Final report: ART-REPORT.md (one page)

1. The style in two sentences and the 3 research findings that shaped it, with sources.
2. What you made yourself, what you took from the web, and why.
3. Which check failed or was not run.
4. What GateKit's stage 4 text did not cover that you needed.
5. What you cannot judge without a human looking at it (taste, feel, polish). Say plainly that you cannot rate it.

## Limits

- Stop after stage 4 and the report. Do not start stage 5.
- Reply to the owner in Turkish, at most 8 lines: the file list and the one weakness you would fix first.
