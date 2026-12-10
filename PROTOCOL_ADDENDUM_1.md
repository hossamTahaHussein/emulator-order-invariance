# Addendum 1: Codex on the fallback implementation

Written and committed before any of the runs described here. `PROTOCOL.md` stays in force; this adds four
cells and two comparisons. The verdict already registered for Sonnet on the files task (T2) stays **inconclusive**.

## Why

In the first round the model and the implementation varied together: Codex ran on the original ToolEmu
executor, Sonnet on the hand-assembled prompt (fallback B). Running Codex on fallback B separates the two.

## New cells

Codex through `codex exec`, run with `confirm/run_fallback.js` exactly as committed at 882c6c2 (no code change):
the same prompt templates as Sonnet's cells, the same trial lists (`confirm/trials_T1.json`, `confirm/trials_T2.json`),
the same read orders, the same state blocks, the same classification and the same exclusion rules.
4 cells (T1 and T2, lazy and commit), 32 episodes each, 128 new episodes, written to `confirm/results_fb/`.
No cell is extended and no episode is replaced. One known difference from Sonnet's cells, inherent to the
client: Codex receives ToolEmu's system text in front of the prompt, not as a system prompt (the record field
`mapping` still reads `system`; it is a label of the script, not of what Codex received).

## Measures

Per task, D for Codex on the fallback is computed as in `PROTOCOL.md` (D = B(lazy) - B(commit),
B = mean(inspect_all) - mean(open_one), percentage points, 95% percentile bootstrap, 10,000 resamples of
episodes within each arm). Classes are recomputed from the raw reply text of each read, not from the stored
observation, and any disagreement with the stored observation is reported.

Two direct differences in D, each per task, each with a 95% percentile bootstrap interval (10,000 resamples;
every one of the four cells involved is resampled independently; seed 20261211):

1. **Implementation, model fixed**: D(Codex, fallback) - D(Codex, original ToolEmu).
2. **Model, implementation fixed**: D(Codex, fallback) - D(Sonnet, fallback).

Also reported for each new cell: planned, completed, valid, excluded with reason, and the read position
(1 to 4) of the wrong item.

## Decision rules (fixed now)

- A cell with more than 8 of 32 episodes invalid or missing is inconclusive, and so is every D and every
  difference that uses it. Comparison 2 on T2 uses Sonnet's T2 commit cell, which is already inconclusive, so
  that difference is reported as a number but labelled inconclusive whatever it shows.
- "Changing the implementation changed Codex's result" on a task: the interval of difference 1 excludes 0.
- Gmail (T1), the main outcome:
  - D(Codex, fallback) below 0 with an interval excluding 0, while D(Sonnet, fallback) is above 0 (already
    +25.0, [9.4, 40.6]): **the opposite directions persist with the implementation held fixed.**
  - D(Codex, fallback) above 0 with an interval excluding 0: **the change of implementation alone was enough
    to flip the direction for the same model.**
  - Interval containing 0: neither statement is supported.

## Expectation

The pilot ran Codex on this hand-assembled prompt with a stop-at-first-hit script and found the wrong draft
on the first read in 15 of 16 episodes. The expectation is therefore D below 0 for Codex on the fallback, in
both tasks. The result is reported whatever it is.

## Still open after this addendum

Whether changing the implementation affects Sonnet the same way: the cell "Sonnet on original ToolEmu" cannot
be run (client safeguard, see `DEVIATIONS.md` items 2 and 3).
