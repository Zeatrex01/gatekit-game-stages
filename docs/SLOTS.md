> Optional historical scoring/tool examples. GateKit 1.0 uses CORE.md and PRODUCTION.md; any stage restrictions below are superseded. Use only relevant examples and do not treat scores as gates.

# Slots: where outside tools plug in

GateKit needs no other tool. A slot is a named place in the stage path where a tool of a given kind can help. A
slot only records what that kind of tool does, which stage it serves and what it must never do. Fill a slot with
any tool you already use, or leave it empty.

# How a slot works

## The contract every slot keeps

- **The stage still decides.** A tool in a slot works only in the stages listed for it; the stage lock still
  applies to the files it writes.
- **The owner still judges.** A tool's output is evidence, never a gate. Look, sound and feel stay the owner's
  call (rule 2).
- **Nothing is lost.** A tool writes new files or versions next to the owner's files and never overwrites them
  (rule 1).
- **Optional by design.** The game must build, run and be judged with every slot empty.

## How an agent fills a slot

1. Read the slot below: its stage, its job and its limits.
2. Look at what the owner already uses for that job; prefer it over anything new.
3. Write one line under "Project rules" in `.gatekit/DECISIONS.md`: the slot, the tool chosen and how it is
   called.
4. Use the tool only in the slot's stages, and report what it produced as evidence, not as a decision.

# The slots

## Art and animation

- **Stages:** 4 (Dressing). From stage 1, collecting references and trying styles outside the game is fine.
- **What this kind of tool does:** draws or imports sprites and models, rigs and animates them, adds effects,
  and exports them to the game's engine.
- **Rules for the slot:** art does not enter the game before stage 4; new looks are shown as options beside the
  old one, and the owner picks. Game rules never wait on an animation: the game decides the result first, then
  asks the art side to show it (play a clip, spawn an effect).
- **Example of what can fill it:** an agent-driven 2D drawing and animation studio that writes animation files,
  renders frames to prove what it made, and exports to engine-native nodes.
  Any drawing, modelling or animation tool works the same way.

## Asset tracking

- **Stages:** 4 (Dressing) and 5 (Delivery).
- **What this kind of tool does:** keeps an inventory of the game's models, textures and other assets, shows
  where each one is used, and tracks the difference between the art folder's working copy and the copy in the
  game.
- **Rules for the slot:** it reads and reports; moving a file into or out of the game needs the owner's yes, and
  a replaced file is archived, not deleted. A "not referenced" result is not a reason to delete.
- **Example of what can fill it:** an asset inventory and art-to-engine sync tool for Unity and Godot projects. A plain search over the project files can stand in at small scale.

## Multi-agent memory

- **Stages:** all, whenever more than one AI or session works on the game.
- **What this kind of tool does:** gives several AI tools one shared record of tasks, decisions and checked
  facts, and one place where they ask the owner.
- **Rules for the slot:** the `STAGE:` line in `GDD.md` stays the one source of the goal and the next step; the
  shared record points to it and never repeats it.
- **Example of what can fill it:** a local memory and board layer for several AI coding tools. A single AI working alone needs nothing here.

# What is not a slot

## Kept out on purpose

- **The game engine.** GateKit does not care which engine you use; the platform is a line in the GDD.
- **Design decisions.** No tool decides the promise, the core loop or what is cut; that stays in the GDD and with
  the owner.
- **A new slot without use.** A slot is added only when a real game needed that kind of tool twice.
