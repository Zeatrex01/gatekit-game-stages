# GateKit delegate-mode delivery prompt (stage 5)

Paste after the setup prompt, in a session that has a game at stage 4 or later. Same delegate rules: the owner is absent, you decide, and the approval line is `Approved: gate <n> · <name> YYYY-MM-DD (delegate: <one-line evidence>)`, written only after the gate report.

---

## MODE: DELEGATE, STAGE 5 (DELIVERY)

Gate 4 must already be approved. If it is not, do the checks on the game as it is, say which stage it is really at, and do not self-approve anything.

Question of this stage: does it work for someone who is not the developer, on a device that is not the developer's?

You cannot hold a phone. Everything below is "verified" only if you verified it by running or reading it. Anything that needs a real device is listed as "needs a device", never as passed.

## Steps

1. **Budget.** Write the limits first: total size, load time on a slow connection, memory you consider safe, target frame time. Then measure what you can (file sizes, request count, how much work one frame does by reading the loop) and report each number with how you got it.
2. **Bug sweep.** Read the code for: unhandled errors, state that survives a restart wrongly, storage calls without a guard, timers that keep running in the background, buttons that can be pressed twice, a round that cannot end. Run the game headless if you can and report what you ran. Fix bugs that do not change rules. Anything that would change a rule is not fixed; it goes to FRICTION.md.
3. **Hostile use.** List what a careless or hostile player can do: rapid taps, resize and rotate, back button, tab in the background, storage cleared, a very small or very large screen. For each: handled / not handled / needs a device.
4. **Offline and failure.** What happens with no network, with blocked storage, with a script that fails to load.
5. **Declarations draft.** Write only what the game really does: what data it stores, whether anything leaves the device, whether it shows ads or sells anything. If the answer is "nothing", say that. Do not add analytics, ads or accounts to fill a form. Mark the text a draft for the owner and a lawyer to read.
6. **Store text draft.** Short description, long description, a list of what the game does not have. Every claim must be something the files show. No promises about future features, no invented numbers, no copied wording from other games.
7. **Gate report** in GATE-REPORTS.md: the four checks, plus each item above as verified / not verified / needs a device.

## Do not

- Add features, change rules or touch the art.
- Write "ready", "polished" or "bug-free". Allowed: the checks you ran and their results.
- Touch core GateKit files.

## Report: DELIVERY-REPORT.md (one page)

1. The budget and the measured numbers, with method.
2. Bugs found, fixed and left, each with a file reference.
3. The "needs a device" list, ordered by how bad it would be to ship without it.
4. What the stage 5 text of GateKit did not cover that you needed.

## Limits

- Stop after stage 5 and the report. Do not start stage 6.
- Reply to the owner in Turkish, at most 8 lines: the file list and the biggest risk left.
