# Proposal

## Why

The breakthrough moment of the demo: a brewer says "this cup tastes sour and thin" and nobody in the chain can see
why, because each person sees only their own stage. Claude can read the whole lot at once and trace the cause back
through brew, roast, processing and farm, then tell each person what to change.

## What Changes

- New page `/chain`: lot timeline on the left, chat panel on the right.
- Preset questions: "Why is this cup sour?", "What should the roaster change?", "Write a note to the farmer in Thai",
  plus free text.
- Claude receives the whole lot record as JSON in the system prompt and answers as structured JSON
  `{ summary, causes: [{ stage, title, evidence, confidence, fix, owner }], messages: { farmer_th, roaster, brewer } }`.
- Causes render as cards linked to stages; clicking one highlights its stage on the timeline. The three messages
  render as ready-to-send notes, the farmer's in Thai.
- While Claude works, a "Tracing the lot…" state shows the streaming reasoning summary.
- Saved answers for each preset in Thai and English.

## Capabilities

### New Capabilities
- `chain-diagnosis`: asking Claude about a lot across all stages and acting on its answer.

### Modified Capabilities

## Impact

New `src/pages/AskTheChain.tsx`, prompt and schema module, saved answers in `src/demo/cached/`, the shared diagnosis
store, i18n keys. Uses `askClaude` from `add-demo-foundation`.
