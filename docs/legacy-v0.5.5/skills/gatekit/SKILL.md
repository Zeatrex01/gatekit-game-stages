> Historical 0.5.x reference only. GateKit 1.0 uses CORE.md and PRODUCTION.md; the stage, approval, and write-lock rules below are superseded. Do not apply them as requirements.

---
name: gatekit
description: Install or update GateKit in a game project, so the AI works one stage at a time and only the owner opens the next stage by visual selection at seed and play thereafter. Use when the user asks to install, set up or update GateKit, to set up local Codex game guidance, or to add stage gates to a game. Also use when the user asks which games have GateKit, to list their games, or where a game is.
---

# Local Codex across games

For an explicit request to enable GateKit across games in local Codex, use a trusted persistent
checkout of this repository. Run `node core/codex.mjs install --dry-run`, then `node core/codex.mjs install`
and `node core/codex.mjs status` there. Explain that a new Codex session loads the block.
Do not run per-game installers on unrelated games. Use `node core/codex.mjs remove` only on request.
A request to update one project stays local to that project.

# List the owner's games

When the user asks for their GateKit games, run `node "<plugin root>/core/registry.mjs" list`. Show the result as a
short table (game, stage, last change) and give the path of the page it wrote (`~/.gatekit/games.html`): opening it
lists every game with a link to its folder. Every install adds its game to this list; a game installed before the
list existed is added with `node "<plugin root>/core/registry.mjs" add "<game folder>"`. The list lives only on this
machine.


# Install GateKit into a game

## Steps

1. Find the game folder: the folder the user named, otherwise the current working folder. If it is clearly not a
   game (no game files, no idea yet written down) say so in one line and ask which folder.
2. Show what would change, then install. The installer is two folders above this skill (`core/install.mjs` in the
   plugin root):

   ```
   node "<plugin root>/core/install.mjs" "<game folder>" --dry-run
   node "<plugin root>/core/install.mjs" "<game folder>"
   ```

   It needs Node.js 20 or newer. Running it again is safe: it updates GateKit's own files and never overwrites the
   game's `GDD.md`, `.gatekit/DECISIONS.md`, `LATER.md` or `NOTES.md`.
3. Read `.gatekit/CORE.md` and `.gatekit/FEEL.md` in the game. Apply the current stage focus once.
4. On first setup only, if a build exists without a prior GDD, write a few lines in `GDD.md` on what exists and set the `STAGE:` line to the
   earliest stage the owner has not approved (`.gatekit/RULES.md`, "Start-first games").
5. Tell the owner, in their language and in three lines at most: GateKit is installed, the current stage and its
   question, and that the next stage opens only after their explicit visual choices at seed and play thereafter.
6. With a pitch at stage 0, apply .gatekit/DECISION.md and .gatekit/stages/0-seed.md immediately.
   Show illustrated concepts first and wait. Never auto-select a style, lineup or technical plan.

## Limits

- Do not write an `Approved:` line yourself; only explicit owner approval after visual seed review or subsequent play authorizes the record.
- Do not delete or move the game's existing files; the installer only adds a pointer line to old planning files.
