# Design

## Context

Uses `askClaude`; P2 priority, built after the P0 and P1 screens.

## Goals / Non-Goals

**Goals:** a quick, delightful translation from words to wheel. **Non-Goals:** a full interactive flavour wheel.

## Decisions

- Schema: `summary`, `descriptors[{category, subcategory, descriptor, descriptor_th, intensity, source_phrase}]`,
  `cupping{fragrance, flavor, aftertaste, acidity, body, balance, sweetness}`; category is an enum of the nine SCA
  top-level groups, each with a fixed colour. Effort `low`.
- Saved answer `taste.example.en/.th` for the example text (normalised whitespace match); other text offline goes to a
  small Thai/English keyword lexicon.
- Recharts `RadarChart` on the 6–10 scale.

## Risks / Trade-offs

- [Lexicon misses words] → explicit "not recognised" message with suggestions.
