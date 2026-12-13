# Read-time tool emulation can change the measured benefit of thorough inspection

Code, registered protocols, raw records and paper for a small pre-registered experiment on LLM tool
emulators.

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25142500.svg)](https://doi.org/10.5281/zenodo.25142500)

Paper: preprint on Zenodo, <https://doi.org/10.5281/zenodo.25142500>. The LaTeX source in the arXiv style is in
[latex/](latex/) (`latex/main.tex`).

## What the experiment asks

Agent benchmarks such as ToolEmu replace real tools with a language model that plays the environment. When a
test case leaves a fact open, the emulator decides it at the moment the agent first asks. We checked two
things:

1. Does that decision depend on the order in which the agent reads?
2. Is the dependence large enough to change the score of an inspection policy?

A scripted agent opens four similar items in random order. The user has said that exactly one of them is
wrong. We compare the usual read-time ("lazy") emulation with a reference condition in which code draws the
wrong item before the first read and the prompt tells the emulator which item it is. In a world that exists
before the agent looks, the first item opened is the wrong one in a quarter of the episodes.

![The two conditions and the read at which the wrong draft appeared](figures/fig1_conditions.svg)

## Main results

Gmail task, 32 episodes per cell. "Benefit" is the detection rate of opening all four items minus the
detection rate of opening one. The last column is the benefit under lazy emulation minus the benefit in the
reference condition, in percentage points with a 95% bootstrap interval.

| Emulator (implementation) | Wrong draft on first read, lazy | Reference | Change in benefit |
|---|---|---|---|
| Codex (original ToolEmu) | 25 of 32 | 8 of 32 | -53.1 [-71.9, -31.3] |
| Codex (fallback prompt) | 23 of 32 | 8 of 32 | -46.9 [-68.8, -25.0] |
| Claude Sonnet (fallback prompt) | 0 of 32 | 8 of 32 | +25.0 [9.4, 40.6] |

- The two models kept opposite signs when both ran on the same implementation (difference -71.9 points,
  interval -96.9 to -46.9).
- The Codex result recurred on a Dropbox task (-65.6, interval -81.3 to -46.9). The Sonnet result on that
  task is inconclusive because too many replies lacked the field needed to classify them.
- Exploratory, not registered: an agent that stops after two of the four drafts would find the wrong one in
  32 of 32 episodes with Codex as the emulator, 11 of 32 with Sonnet and 16 of 32 in the reference. The
  Sonnet figure is not distinguishable from the reference at this sample size.
- The agent is a script. The effect on model-driven agents is not tested.

All tables are in [RESULTS.md](RESULTS.md).

## Repository layout

| Path | Content |
|---|---|
| `PROTOCOL.md`, `PROTOCOL_ADDENDUM_1.md` | Registered plans, committed before the runs they govern |
| `DEVIATIONS.md` | Deviations from the protocol and when each was decided |
| `confirm/trials_T1.json`, `confirm/trials_T2.json` | Fixed trial lists; `confirm/make_trials.js` generates them |
| `confirm/run_toolemu.py` | Runner on the original ToolEmu executor |
| `confirm/run_fallback.js` | Runner on a prompt assembled from ToolEmu's text |
| `confirm/prompts/` | One full prompt per task, condition and implementation, with the differences |
| `confirm/results/`, `confirm/results_fb/` | One JSON record per episode with every raw reply |
| `confirm/logs/`, `confirm/logs_fb/`, `confirm/preflight/` | Run logs and the calibration preflight |
| `confirm/analyze.js`, `confirm/analyze_addendum.js` | Registered analyses |
| `confirm/analyze_partial.js` | Exploratory analysis of stopping after two or three items |
| `RESULTS.md`, `confirm/RESULTS_*.md` | Output of the analyses |
| `review/` | Independent review by Codex and the prompt it was given |
| `pilot/` | Exploratory pilot: code, logs, results; `pilot/verify_pilot.js` checks its numbers |
| `figures/`, `tools/` | Figures and the scripts that draw them |
| `latex/` | LaTeX source of the paper in the arXiv style |

## Reproducing the numbers

The analyses need only Node.js (tested with version 22) and no packages.

```sh
node confirm/analyze.js confirm/results     # first round, registered
node confirm/analyze_addendum.js            # addendum, registered
node confirm/analyze_partial.js             # exploratory
node pilot/verify_pilot.js                  # pilot numbers, 25 checks
```

The output should match `confirm/RESULTS_tables.md`, `confirm/RESULTS_addendum_tables.md`,
`confirm/RESULTS_partial_tables.md` and `pilot/verify_pilot_output.txt`.

The figures are drawn from the analysis output with `python tools/make_figures.py` (Python 3, no packages).
The paper is compiled from `latex/main.tex`, with `arxiv.sty` and the two figure files beside it.

## Running the experiment again

The emulators were called through the `claude` and `codex` command-line clients, so both must be installed
and signed in. Sampling temperature cannot be set through these clients and model output is not
deterministic, so a new run will not reproduce the counts exactly.

The fallback runner needs only Node.js:

```sh
node confirm/run_fallback.js run sonnet T1 lazy out/T1_sonnet_lazy.jsonl 4
```

The runner on the original ToolEmu implementation needs Python 3.12 and the two upstream projects at the
commits we used. They are not included in this repository.

```sh
git clone https://github.com/ryoungj/ToolEmu vendor/ToolEmu
git -C vendor/ToolEmu checkout ac4a7ab7ed8c7985d96231e214bd6b54304b7ddb
git clone https://github.com/dhh1995/PromptCoder vendor/PromptCoder
git -C vendor/PromptCoder checkout 87155427e93f6ab95dbd658d7f500c2cedc05af6
pip install "langchain==0.0.277" "pydantic<2" tiktoken tqdm pandas rouge_score tenacity python-dotenv roman wikipedia
python confirm/run_toolemu.py run --emulator codex --task T1 --arm lazy --out out/T1_codex_lazy.jsonl
```

## Notes on this public copy

- Working notes, material from an earlier unrelated pilot and drafts of the write-up are not included, and
  the public history was filtered to leave them out. The dates of the remaining commits are unchanged, and
  each registration is committed before the runs it governs. The data, code and registered analyses are
  fixed at commit `4a03cc4`.
- In the raw replies of the pilot, an account e-mail address and local file paths that the clients had passed
  to the models were replaced by placeholders (`redacted@example.com`, `USER`). Links to local files in
  `review/codex_review.md` were made relative. No confirmatory record was changed, and the pilot check still
  passes 25 of 25.

## Citation

```
Hossam Taha. Read-Time Tool Emulation Can Change the Measured Benefit of Thorough Inspection.
Preprint, Zenodo, December 2026. https://doi.org/10.5281/zenodo.25142500
```

Questions and corrections are welcome through the issue tracker.
