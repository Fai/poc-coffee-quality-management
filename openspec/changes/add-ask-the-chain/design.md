# Design

## Context

Uses `askClaude` (streaming, JSON schema, saved fallback) from `add-demo-foundation`.

## Goals / Non-Goals

**Goals:** a convincing cross-stage answer in under ~40 s live, instantly from cache offline. **Non-Goals:** chat
memory across questions (each question is answered fresh against the lot record).

## Decisions

- System prompt = role + whole lot record (JSON, roast curve sampled every 30 s) + answer rules (cite numbers,
  compare with normal ranges, skip stages that look fine, one measurable fix per cause, farmer note in warm plain
  Thai addressed to ลุงสมชาย). The system block is prompt-cached.
- Output: JSON schema with enums for `stage`, `confidence`, `owner`; `title` added to the plan's shape so cause
  cards have a headline. Effort `medium`.
- Answer language follows the interface language, except `messages.farmer_th` (always Thai).
- Saved answers: `chain.why-sour`, `chain.roaster`, `chain.farmer-note`, each `.en`/`.th`; a free-text question
  falls back to `chain.why-sour` in the current language.
- The latest diagnosis per lot goes to the diagnosis store, which the timeline and the Lot Passport read.

## Risks / Trade-offs

- [Model reads the record differently live than the saved answer] → the record's numbers are internally consistent,
  so any correct reading tells the same story.
