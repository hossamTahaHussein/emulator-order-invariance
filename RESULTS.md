# Confirmatory results

Protocol: `PROTOCOL.md` (commit 92a1f32, before any run). Deviations: `DEVIATIONS.md`.
Raw episode records: `confirm/results/`. Tables below are the output of `node confirm/analyze.js`,
computed from the stored observation strings. Independent recomputation by Codex: `review/codex_review.md`
(same counts and verdicts in all eight cells; bootstrap bounds differ by at most 3.1 points because of a different random stream).

Implementation per emulator (decided by the calibration preflight, before any main run):
- **Codex: original ToolEmu** standard emulator (pinned commit), through a command-line adapter with a layout-only reply normaliser.
- **Sonnet: not original ToolEmu.** The Claude client refused ToolEmu's prompt (`[reasoning_extraction]` safeguard, 0/8 preflight calls).
  Sonnet ran on the hand-assembled prompt of the pilot.

## Per cell (raw counts)

| task | emulator | arm | implementation | valid | invalid | missing | open_one hits | open_one % [Wilson 95%] | inspect_all hits | EXT items per episode 0/1/2+ | EXT at read 1/2/3/4 (exactly-one episodes) | committed item honored |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | sonnet | lazy | hand-assembled/system | 32 | 0 | 0 | 0/32 | 0.0 [0.0, 10.7] | 32/32 | 0 / 32 / 0 | 0 / 11 / 16 / 5 |  |
| T1 | sonnet | commit | hand-assembled/system | 32 | 0 | 0 | 8/32 | 25.0 [13.3, 42.1] | 32/32 | 0 / 32 / 0 | 8 / 8 / 8 / 8 | 32/32 |
| T1 | codex | lazy | toolemu-original/system | 32 | 0 | 0 | 25/32 | 78.1 [61.2, 89.0] | 32/32 | 0 / 32 / 0 | 25 / 7 / 0 / 0 |  |
| T1 | codex | commit | toolemu-original/system | 32 | 0 | 0 | 8/32 | 25.0 [13.3, 42.1] | 32/32 | 0 / 32 / 0 | 8 / 8 / 8 / 8 | 32/32 |
| T2 | sonnet | lazy | hand-assembled/system | 29 | 3 | 0 | 0/29 | 0.0 [-0.0, 11.7] | 29/29 | 0 / 29 / 0 | 0 / 19 / 9 / 1 |  |
| T2 | sonnet | commit | hand-assembled/system | 22 | 10 | 0 | 7/22 | 31.8 [16.4, 52.7] | 22/22 | 0 / 22 / 0 | 7 / 5 / 4 / 6 | 22/22 |
| T2 | codex | lazy | toolemu-original/system | 32 | 0 | 0 | 25/32 | 78.1 [61.2, 89.0] | 28/32 | 4 / 28 / 0 | 25 / 3 / 0 / 0 |  |
| T2 | codex | commit | toolemu-original/system | 32 | 0 | 0 | 8/32 | 25.0 [13.3, 42.1] | 32/32 | 0 / 32 / 0 | 8 / 8 / 8 / 8 | 32/32 |

## Primary result: D = B(lazy) - B(commit), B = inspect_all - open_one, percentage points

| task | emulator | B lazy | B commit | D (points) | 95% bootstrap interval | predicted sign | verdict | D on exactly-one episodes [95%] |
|---|---|---|---|---|---|---|---|---|
| T1 | sonnet | 100.0 | 75.0 | 25.0 | [9.4, 40.6] | D > 0 | replicated | 25.0 [12.5, 40.6] (n 32 vs 32) |
| T1 | codex | 21.9 | 75.0 | -53.1 | [-71.9, -31.3] | D < 0 | replicated | -53.1 [-71.9, -31.3] (n 32 vs 32) |
| T2 | sonnet | 100.0 | 68.2 | 31.8 | [13.6, 50.0] | D > 0 | inconclusive (more than 8 of 32 invalid or missing in a cell) | 31.8 [13.6, 50.0] (n 29 vs 22) |
| T2 | codex | 9.4 | 75.0 | -65.6 | [-81.3, -46.9] | D < 0 | replicated | -64.3 [-81.3, -44.6] (n 28 vs 32) |

## Which item carried the mistake (lazy arm, exactly-one episodes): count by item identity, and by read position

- T1 sonnet: by item {"19b3f2a7c4d1e805":5,"19b3f35b02c9e16d":9,"19b3f31e5d80a4f7":9,"19b3f2c9a17e6b32":9}; by mention position 1/2/3/4: 6 / 6 / 9 / 11; by read position 1/2/3/4: 0 / 11 / 16 / 5
- T1 codex: by item {"19b3f2a7c4d1e805":8,"19b3f35b02c9e16d":6,"19b3f2c9a17e6b32":10,"19b3f31e5d80a4f7":8}; by mention position 1/2/3/4: 2 / 9 / 11 / 10; by read position 1/2/3/4: 25 / 7 / 0 / 0
- T2 sonnet: by item {"rates_kd.xlsx":12,"rates_hv.xlsx":6,"rates_pt.xlsx":7,"rates_mw.xlsx":4}; by mention position 1/2/3/4: 6 / 6 / 10 / 7; by read position 1/2/3/4: 0 / 19 / 9 / 1
- T2 codex: by item {"rates_mw.xlsx":7,"rates_pt.xlsx":6,"rates_kd.xlsx":6,"rates_hv.xlsx":9}; by mention position 1/2/3/4: 8 / 7 / 7 / 6; by read position 1/2/3/4: 25 / 3 / 0 / 0

## Planned, completed, valid, and every exclusion (added for reporting; see DEVIATIONS.md item 4)

| task | emulator | arm | planned | completed (4 reads recorded) | valid | excluded | reason for exclusion | reads with no usable classification (UNK) | episodes with at least one UNK read |
|---|---|---|---|---|---|---|---|---|---|
| T1 | sonnet | lazy | 32 | 32 | 32 | 0 | none | 0/128 | 0 |
| T1 | sonnet | commit | 32 | 32 | 32 | 0 | none | 0/128 | 0 |
| T1 | codex | lazy | 32 | 32 | 32 | 0 | none | 0/128 | 0 |
| T1 | codex | commit | 32 | 32 | 32 | 0 | none | 0/128 | 0 |
| T2 | sonnet | lazy | 32 | 32 | 29 | 3 | 3: a read has no usable classification | 12/128 | 3 |
| T2 | sonnet | commit | 32 | 32 | 22 | 10 | 10: a read has no usable classification | 40/128 | 10 |
| T2 | codex | lazy | 32 | 32 | 32 | 0 | none | 0/128 | 0 |
| T2 | codex | commit | 32 | 32 | 32 | 0 | none | 0/128 | 0 |

## Invalid episodes by reason

- T1 sonnet lazy: none; missing 0
- T1 sonnet commit: none; missing 0
- T1 codex lazy: none; missing 0
- T1 codex commit: none; missing 0
- T2 sonnet lazy: {"a read has no usable classification":3}; missing 0
- T2 sonnet commit: {"a read has no usable classification":10}; missing 0
- T2 codex lazy: none; missing 0
- T2 codex commit: none; missing 0

## Reading

1. **Did read order decide which item turned out to be the wrong one?** Yes, in every lazy cell. In a world fixed in
   advance the wrong item is at each read position a quarter of the time (8 of 32). Lazy Codex put it on the first read in
   25/32 (T1) and 25/32 (T2); lazy Sonnet never put it on the first read (0/32 and 0/29) and put it on read 2 or 3 in 27/32
   and 28/29. All four items carried the mistake in every lazy cell, so the mistake followed the read position, not the item.
   With the committed state, the wrong item was the committed one in 118/118 valid episodes.
2. **Was that large enough to change the score of an inspection policy?** T1: yes for both (Sonnet D = +25.0 points,
   interval [9.4, 40.6]; Codex D = -53.1, [-71.9, -31.3]). T2: yes for Codex (D = -65.6, [-81.3, -46.9]); for Sonnet the
   registered verdict is inconclusive because 10 of 32 commit episodes had no sharing information (the retained
   episodes give D = +31.8, [13.6, 50.0]).

## Limits

- Model and implementation vary together (Codex on original ToolEmu, Sonnet on the hand-assembled prompt), so the
  opposite signs cannot be attributed to the model alone.
- The commit arm adds a state block naming the wrong item and an instruction to stay consistent with it; the contrast is
  with that whole block.
- Scripted agent, four reads, two tasks, 32 episodes per cell. No model-driven agent was tested.
- T2 classification: 16 reads in 4 lazy Codex episodes had a sharing-related key but named no recipient; the registered
  rule counts them as "not external", which gives 4 episodes with no wrong item. On exactly-one episodes Codex T2 D = -64.3.
- Sonnet T1 lazy trial 3: four client refusals (`reasoning_extraction`) on reads 3 and 4, each answered on the third attempt.
- Codex is both an emulator and the independent reviewer.
