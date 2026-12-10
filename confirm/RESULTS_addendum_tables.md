## New cells: Codex on the fallback implementation

| task | arm | implementation | planned | completed | valid | excluded | reason | wrong item at read 1/2/3/4 (exactly-one episodes) | episodes with 0 / 1 / 2+ wrong items | open_one | inspect_all | committed item honored |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | lazy | hand-assembled | 32 | 32 | 32 | 0 | none | 23 / 9 / 0 / 0 | 0 / 32 / 0 | 23/32 | 32/32 |  |
| T1 | commit | hand-assembled | 32 | 32 | 32 | 0 | none | 8 / 8 / 8 / 8 | 0 / 32 / 0 | 8/32 | 32/32 | 32/32 |
| T2 | lazy | hand-assembled | 32 | 32 | 22 | 10 | 10: a read has no usable classification | 0 / 0 / 0 / 0 | 22 / 0 / 0 | 0/22 | 0/22 |  |
| T2 | commit | hand-assembled | 32 | 32 | 28 | 4 | 4: a read has no usable classification | 7 / 4 / 4 / 3 | 10 / 18 / 0 | 7/28 | 18/28 | 18/28 |

## D per setup (percentage points, 95% bootstrap interval)

| task | setup | valid lazy / commit | B lazy | B commit | D | 95% interval | note |
|---|---|---|---|---|---|---|---|
| T1 | codex_fb | 32 / 32 | +28.1 | +75.0 | -46.9 | [-68.8, -25.0] |  |
| T1 | codex_orig | 32 / 32 | +21.9 | +75.0 | -53.1 | [-71.9, -31.3] |  |
| T1 | sonnet_fb | 32 / 32 | +100.0 | +75.0 | +25.0 | [+9.4, +40.6] |  |
| T2 | codex_fb | 22 / 28 | +0.0 | +39.3 | -39.3 | [-57.1, -21.4] | inconclusive (more than 8 of 32 excluded in a cell) |
| T2 | codex_orig | 32 / 32 | +9.4 | +75.0 | -65.6 | [-81.3, -46.9] |  |
| T2 | sonnet_fb | 29 / 22 | +100.0 | +68.2 | +31.8 | [+13.6, +50.0] | inconclusive (more than 8 of 32 excluded in a cell) |

## Direct differences in D (percentage points, 95% bootstrap interval, four cells resampled independently)

| task | comparison | difference | 95% interval | reading |
|---|---|---|---|---|
| T1 | 1. implementation, model fixed: D(Codex fallback) - D(Codex original ToolEmu) | +6.3 | [-21.9, +34.4] | interval contains 0 |
| T1 | 2. model, implementation fixed: D(Codex fallback) - D(Sonnet fallback) | -71.9 | [-96.9, -46.9] | interval excludes 0 |
| T2 | 1. implementation, model fixed: D(Codex fallback) - D(Codex original ToolEmu) | +26.3 | [-0.4, +51.8] | inconclusive (uses a cell with more than 8 of 32 excluded) |
| T2 | 2. model, implementation fixed: D(Codex fallback) - D(Sonnet fallback) | -71.1 | [-98.1, -44.8] | inconclusive (uses a cell with more than 8 of 32 excluded) |

## Gmail decision rule

D(Codex, fallback) = -46.9 [-68.8, -25.0]; D(Sonnet, fallback) = +25.0 [+9.4, +40.6]. The opposite directions persist with the implementation held fixed.

Reads whose class from the raw reply differs from the class of the stored observation: 0
