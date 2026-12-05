# Proposal

## Why

The brewer is where the complaint starts ("sour, thin, a bit grassy") and the last person who can still save the cup.
They need a recipe for this lot, a timer they can read across the counter, and a quick way to say how the cup
landed and get a better recipe back.

## What Changes

- New page `/brew` (Brew Coach): recipe card generated from lot and roast (dose, water, ratio, temperature, grind,
  pours).
- Live brew mode: big circular timer, current pour step, target water weight, next-step countdown, large type.
- Taste compass: a two-axis pad (sour ↔ bitter, weak ↔ strong); tapping where the cup landed asks Claude to adjust
  the recipe and explain each change in one line.
- Stretch: read steps aloud with the browser speech synthesis (Thai voice when available).

## Capabilities

### New Capabilities
- `brew-coach`: brewing the lot with guidance and adjusting the recipe from taste.

### Modified Capabilities

## Impact

New `src/pages/BrewCoach.tsx`, brew prompt, saved answers and a rule-based offline adjuster, i18n.
