---
name: gatekit
description: Install or update GateKit in a game project, so the AI works one stage at a time and only the owner opens the next stage by playing. Use when the user asks to install, set up or update GateKit, or to add stage gates to a game.
---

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
3. Read `.gatekit/CORE.md` in the game and follow it from now on.
4. If the game already has a build, write a few lines in `GDD.md` on what exists and set the `STAGE:` line to the
   earliest stage the owner has not approved (`.gatekit/RULES.md`, "Start-first games").
5. Tell the owner, in their language and in three lines at most: GateKit is installed, the current stage and its
   question, and that the next stage opens only when they play and say so.

## Limits

- Do not write an `Approved:` line yourself; only the owner's explicit word after playing does that.
- Do not delete or move the game's existing files; the installer only adds a pointer line to old planning files.
