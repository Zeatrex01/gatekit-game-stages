> Historical 0.5.x reference only. GateKit 1.0 uses CORE.md and PRODUCTION.md; the stage, approval, and write-lock rules below are superseded. Do not apply them as requirements.

# GateKit: stage gates for making games with an AI

![The six stages, each with one question and a gate only the owner closes](docs/stages.svg)

GateKit is a few plain rule files you add to a game project. They keep the AI that builds with you on one stage
at a time: it works only on that stage's question, pushes back when a request would grow the game too early,
and never moves on by itself. Only you open the next stage, by choosing the visual direction before production and playing later builds.

## 0.5.5 · Protect what works

Before replacing a mechanic, preserve both its approved look and the choice it gave the player.
Compare the same action in motion, check what happens on interruption and look for unprompted
reuse outside a prepared scene. [The review guide](core/FEEL.md) separates automated routes from
player observations. The seven stages keep their current approvals. Status now includes a review focus.

## Local Codex

For game work across folders, use Node.js 20+ and a trusted, permanent checkout. Run once per Codex profile.

```sh
git clone https://github.com/Zeatrex01/gatekit-game-stages.git
cd gatekit-game-stages
node core/codex.mjs install --dry-run
node core/codex.mjs install
node core/codex.mjs status
```

If you already have this checkout, use `git pull --ff-only` there instead of cloning it again.
Open a **new Codex session**. The optional command adds one game-only block to your active global
instructions. It points to this checkout, so keep it in place. It does not edit any game, install
hooks, fetch updates or send data. After moving or updating the checkout rerun the install command.
Undo with `node core/codex.mjs remove`. [Setup, scope and verification](docs/GUIDE.md#local-codex).

For a single game, `node core/install.mjs "<game folder>"` installs or refreshes project rules and the
existing project hooks. This is independent of global setup. Existing copies only update when refreshed.

## 0.5.1 · Game feel and continued play

[FEEL.md](core/FEEL.md) connects the visual promise, control, animation, sound and consequences.
Test one interaction before final art, then observe what remains after familiarity. No extra gate.
[Research and limits](docs/FEEL-RESEARCH.md). Rerun the installer to update a local project.

## 0.5 · Start with a rough idea

Describe the fantasy in your own words. The agent compares illustrated gameplay concepts, waits for
your pick, then shows style frames, central model variants and technical sheets in separate reviews.
You choose each time. No form, prototype or production models before the decisions.
See [the visual workflow](core/stages/0-seed.md), [decision method](core/DECISION.md) and
[selection records](core/STAGES.md#visual-selection-records-v05). A host with image generation
or supplied visual boards is needed. GateKit itself does not render images.
Rerun the installer to upgrade. Existing approved projects keep their stage.

## Who it is for

Indie developers, alone or in a small team, making a game with an AI assistant (Claude Code, Codex or any other),
who judge a game by playing it.

## Start

**Claude Code:** install the plugin once:

```
/plugin install gatekit --marketplace Zeatrex01/gatekit-game-stages
```

On an older Claude Code: `/plugin marketplace add Zeatrex01/gatekit-game-stages`, then `/plugin install gatekit@gatekit`.

Then, in your game's folder: "install GateKit".

**Any other AI agent:** open it in your game's folder and paste:

> Install GateKit from https://github.com/Zeatrex01/gatekit-game-stages into this game and follow it.

Either way, the agent adds the rules, a one-page `GDD.md` and the stage lock, then works from the `STAGE:` line. A
game already under way is fine: it records what exists and starts at the earliest stage you have not approved.

Lost track of your games? Ask "list my GateKit games": every install is remembered on your machine
(`~/.gatekit/`), with each game's stage and a page that links to every game folder.

Prefer to do it by hand? With Node.js 20+: `node core/install.mjs <your game folder>`.

## The stages

0. **Seed:** what does the game promise?
1. **Rules:** do the rules work on their own?
2. **Greybox:** does the core loop feel good in the hand?
3. **Slice:** do the other mechanics make the core stronger?
4. **Dressing:** do looks and sound suit the play?
5. **Delivery** (optional): can someone else play it?
6. **Release** (optional, commercial): do strangers pick it, stay and gather around it?

## More

- [`docs/GUIDE.md`](docs/GUIDE.md): a walkthrough on one game, what is inside, lessons, evidence and limits.
- [`core/CORE.md`](core/CORE.md): the rules the AI reads every session.
- [`docs/METHOD.md`](docs/METHOD.md): why the stages look like this, and the sources.
- [`docs/SCORECARDS.md`](docs/SCORECARDS.md), [`docs/PLAYER_PROFILES.md`](docs/PLAYER_PROFILES.md),
  [`docs/SLOTS.md`](docs/SLOTS.md), [`extras/playtest.html`](extras/playtest.html): optional extras.

MIT license.
