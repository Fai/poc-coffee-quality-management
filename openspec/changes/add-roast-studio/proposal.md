# Proposal

## Why

The roaster is the middle of the chain and the place where the demo lot went wrong (development too short for dense
beans). The roaster needs to see the curve against the events that matter and get a concrete next-roast plan that
accounts for the green bean and the brewer's feedback.

## What Changes

- New page `/roast` (Roast Studio): bean temperature and rate of rise over time, vertical markers for turning point,
  yellowing, first crack and drop, shaded development phase, and number tiles (charge, first crack, drop,
  development %, weight loss).
- "Plan my next roast": Claude reads the green-bean data, this curve and the brewer feedback, returns a target
  curve drawn as a dashed line plus three adjustments.
- Optional upload of a roast log CSV (time, temperature) that replaces the demo curve.
- New page `/roast/library`: list of the roaster's batches with the demo batch first.

## Capabilities

### New Capabilities
- `roast-studio`: viewing a roast profile and planning the next one with Claude.

### Modified Capabilities

## Impact

New `src/pages/RoastStudio.tsx`, `src/pages/RoastLibrary.tsx`, roast prompt and saved answers, CSV parser, i18n.
