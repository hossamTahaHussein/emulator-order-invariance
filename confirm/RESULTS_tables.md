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
