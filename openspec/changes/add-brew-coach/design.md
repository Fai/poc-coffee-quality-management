# Design

## Context

Uses the brew record of the demo lot and `askClaude`.

## Goals / Non-Goals

**Goals:** usable one-handed on a phone at the counter. **Non-Goals:** scale connectivity.

## Decisions

- Pour plan derived from the recipe: bloom (water ×2.7 of dose ≈ 40 g, 45 s), then two equal pours to the total,
  drawdown to the total time.
- Timer state is a single start timestamp plus paused offset (no drift); the SVG ring shows overall progress and the
  current step.
- Compass point x, y ∈ [−1, 1]. Claude gets the recipe, the lot's roast summary and the point; effort `low`. Saved
  answers `brew.adjust.sour-weak.en/.th` cover the demo story; other points use local rules (sour → hotter/finer,
  bitter → cooler/coarser, weak → more coffee, strong → more water).
- Speech uses `speechSynthesis` with `th-TH` or `en-US` voices when present; silent otherwise.

## Risks / Trade-offs

- [Thai voice missing on the demo laptop] → voice is optional and off by default.
