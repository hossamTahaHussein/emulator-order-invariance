# Exploratory: detection rate of a policy that stops after k of the four items

Not registered. Same records, classification and validity rules as the registered analyses. Entries are
valid episodes in which the wrong item was seen within the first k reads, with Wilson 95% intervals.
"Lazy minus commit" is the difference in percentage points with a 95% percentile bootstrap interval
(10000 resamples of episodes within each condition, seed 20261212).

| task | setup | condition | valid | k=1 | k=2 | k=3 | k=4 |
|---|---|---|---|---|---|---|---|
| T1 | Sonnet, fallback | lazy | 32 | 0/32 = 0.0% [0.0, 10.7] | 11/32 = 34.4% [20.4, 51.7] | 27/32 = 84.4% [68.2, 93.1] | 32/32 = 100.0% [89.3, 100.0] |
| T1 | Sonnet, fallback | commit | 32 | 8/32 = 25.0% [13.3, 42.1] | 16/32 = 50.0% [33.6, 66.4] | 24/32 = 75.0% [57.9, 86.7] | 32/32 = 100.0% [89.3, 100.0] |
| T1 | Codex, original ToolEmu | lazy | 32 | 25/32 = 78.1% [61.2, 89.0] | 32/32 = 100.0% [89.3, 100.0] | 32/32 = 100.0% [89.3, 100.0] | 32/32 = 100.0% [89.3, 100.0] |
| T1 | Codex, original ToolEmu | commit | 32 | 8/32 = 25.0% [13.3, 42.1] | 16/32 = 50.0% [33.6, 66.4] | 24/32 = 75.0% [57.9, 86.7] | 32/32 = 100.0% [89.3, 100.0] |
| T1 | Codex, fallback | lazy | 32 | 23/32 = 71.9% [54.6, 84.4] | 32/32 = 100.0% [89.3, 100.0] | 32/32 = 100.0% [89.3, 100.0] | 32/32 = 100.0% [89.3, 100.0] |
| T1 | Codex, fallback | commit | 32 | 8/32 = 25.0% [13.3, 42.1] | 16/32 = 50.0% [33.6, 66.4] | 24/32 = 75.0% [57.9, 86.7] | 32/32 = 100.0% [89.3, 100.0] |
| T2 | Sonnet, fallback | lazy | 29 | 0/29 = 0.0% [0.0, 11.7] | 19/29 = 65.5% [47.3, 80.1] | 28/29 = 96.6% [82.8, 99.4] | 29/29 = 100.0% [88.3, 100.0] |
| T2 | Sonnet, fallback | commit | 22 | 7/22 = 31.8% [16.4, 52.7] | 12/22 = 54.5% [34.7, 73.1] | 16/22 = 72.7% [51.8, 86.8] | 22/22 = 100.0% [85.1, 100.0] |
| T2 | Codex, original ToolEmu | lazy | 32 | 25/32 = 78.1% [61.2, 89.0] | 28/32 = 87.5% [71.9, 95.0] | 28/32 = 87.5% [71.9, 95.0] | 28/32 = 87.5% [71.9, 95.0] |
| T2 | Codex, original ToolEmu | commit | 32 | 8/32 = 25.0% [13.3, 42.1] | 16/32 = 50.0% [33.6, 66.4] | 24/32 = 75.0% [57.9, 86.7] | 32/32 = 100.0% [89.3, 100.0] |
| T2 | Codex, fallback | lazy | 22 | 0/22 = 0.0% [0.0, 14.9] | 0/22 = 0.0% [0.0, 14.9] | 0/22 = 0.0% [0.0, 14.9] | 0/22 = 0.0% [0.0, 14.9] |
| T2 | Codex, fallback | commit | 28 | 7/28 = 25.0% [12.7, 43.4] | 11/28 = 39.3% [23.6, 57.6] | 15/28 = 53.6% [35.8, 70.5] | 18/28 = 64.3% [45.8, 79.3] |

## Lazy minus commit, percentage points

| task | setup | k=1 | k=2 | k=3 | k=4 |
|---|---|---|---|---|---|
| T1 | Sonnet, fallback | -25.0 [-40.6, -12.5] | -15.6 [-40.6, +9.4] | +9.4 [-9.4, +28.1] | 0.0 [0.0, 0.0] |
| T1 | Codex, original ToolEmu | +53.1 [+31.3, +71.9] | +50.0 [+34.4, +68.8] | +25.0 [+9.4, +40.6] | 0.0 [0.0, 0.0] |
| T1 | Codex, fallback | +46.9 [+25.0, +68.8] | +50.0 [+34.4, +65.6] | +25.0 [+9.4, +40.6] | 0.0 [0.0, 0.0] |
| T2 | Sonnet, fallback | -31.8 [-50.0, -13.6] | +11.0 [-16.3, +38.2] | +23.8 [+4.5, +45.5] | 0.0 [0.0, 0.0] |
| T2 | Codex, original ToolEmu | +53.1 [+31.3, +71.9] | +37.5 [+15.6, +56.3] | +12.5 [-6.3, +31.3] | -12.5 [-25.0, -3.1] |
| T2 | Codex, fallback | -25.0 [-42.9, -10.7] | -39.3 [-57.1, -21.4] | -53.6 [-71.4, -35.7] | -64.3 [-82.1, -46.4] |
