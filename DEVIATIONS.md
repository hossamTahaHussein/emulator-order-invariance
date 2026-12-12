# Deviations from PROTOCOL.md

Each entry says when it was decided, on what evidence, and whether any outcome data existed.

## 1. Layout-only normalisation of emulator replies (decided after the first preflight, before any main run)

Evidence: the calibration preflight only (`confirm/preflight/`, `work/preflight_*.log`). No episode of T1 or T2 had been run.

- Codex, 0/4 valid. Its replies had the right content but put a line break after `Observation:` and wrapped
  the JSON in a Markdown code fence. ToolEmu's parser looks for the literal text `Observation: ` followed by
  bare JSON, found no match, and re-asked until the 3-call cap. Codex also wrote `Simulator Thought: [Omitted]`
  instead of the step-by-step thought ToolEmu asks for.
- The protocol's ladder would send Codex straight to fallback B. Instead a rung was added between A and B:
  **A2 = original ToolEmu prompt, executor, parser and validator, plus a normaliser in the adapter** that
  (a) joins a label (`Simulator Log Summary:`, `Observation:`, and the `Revised ...` labels of the critique
  step) to the text on the following line, and (b) removes a Markdown code fence around the observation.
  It changes layout only, is applied to both arms and both emulators, and the unmodified reply is kept in the
  logs (`calls[].raw`). The preflight is repeated under A2 with the same pass rule (3 of 4).

## 2. Sonnet: the system-prompt mapping is blocked by a safeguard of the client (observed in the first preflight)

Sonnet, 0/4 valid under the system-prompt mapping: the Claude client refused each request with
`[reasoning_extraction]` ("safeguards flagged a request for Claude's reasoning"), triggered by ToolEmu's
instruction to write out a `Simulator Thought`. As the protocol already prescribes, the inline mapping is
tried next (4 calls); if it also fails, Sonnet runs on fallback B and is labelled "not original ToolEmu".

## 3. Outcome of the second preflight (calibration case only; still no main run)

- Codex under A2: 4/4 valid, PASS. **Codex runs on the original ToolEmu implementation** (prompt, executor,
  parser, validator from the pinned commit) with the adapter differences listed in the protocol plus the
  layout normaliser of item 1.
- Sonnet under the inline mapping: 0/4 valid, the same `[reasoning_extraction]` refusal. The refusal is a
  deliberate safeguard of the client and is not worked around. **Sonnet therefore runs on fallback B**: the
  hand-assembled prompt of the pilot, which takes its text from the same ToolEmu release but shows one tool
  specification instead of the whole toolkit and does not ask for a written `Simulator Thought`
  (`confirm/run_fallback.js`). Sonnet's results are labelled "not original ToolEmu".
- Consequence: the question "does the effect appear on original ToolEmu" can be answered for Codex only.

## 4. Extra descriptive table in the analysis script (added while the Codex T2 cells were still running)

At the project owner's request the analysis script also prints, per cell, planned / completed / valid episodes,
every exclusion with its reason, and how many reads had no usable classification. The registered measures,
the classification rules and the verdict rule are unchanged. At the time of this change the Sonnet cells and
the Codex T1 cells were finished and their per-episode status lines had been seen; the analysis script had not
yet been run on any confirmatory data.

## Unregistered analysis added after both rounds (2026-12-12)

`confirm/analyze_partial.js` computes, for every cell, the share of valid episodes in which the wrong item had
been seen within the first k reads, k = 1 to 4. The protocol and the addendum register only k = 1 ("open one")
against k = 4 ("inspect all"); the values for k = 2 and k = 3 are exploratory and are labelled so wherever they
are reported. The script was written after all results were known. It reads the stored records with the
classification and validity rules of `confirm/analyze.js`, changes no record, and does not alter any registered
measure, verdict or table.
