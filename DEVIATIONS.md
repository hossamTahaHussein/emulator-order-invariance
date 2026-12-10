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
