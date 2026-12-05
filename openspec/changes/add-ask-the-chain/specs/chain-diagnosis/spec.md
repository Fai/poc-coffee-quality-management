# Spec Delta

## Purpose

Lets anyone in the chain ask Claude why a cup tastes the way it does, with Claude reasoning over the lot's full
record and returning causes per stage plus a note for each person who can act.

## ADDED Requirements

### Requirement: Whole-lot context
Each question SHALL be sent to Claude together with the complete lot record as JSON, so the answer can cite numbers
from any stage.

#### Scenario: Asking why the cup is sour
- **WHEN** the user asks "Why is this cup sour?"
- **THEN** Claude receives the farm, processing, grading, cupping, roast, brew and feedback data of the lot

### Requirement: Preset questions
The page SHALL offer the presets "Why is this cup sour?", "What should the roaster change?" and "Write a note to the
farmer in Thai", and SHALL accept a free-text question.

#### Scenario: Tapping a preset
- **WHEN** the user taps "Write a note to the farmer in Thai"
- **THEN** that question is sent and appears in the chat

### Requirement: Structured diagnosis
The answer SHALL contain a summary, a list of causes each with stage, title, evidence, confidence (high, medium or
low), fix and owner (farmer, roaster or brewer), and three messages: farmer (Thai), roaster and brewer.

#### Scenario: Diagnosis of the demo lot
- **WHEN** the saved answer for "Why is this cup sour?" is shown
- **THEN** it names causes at the roast, brew and green stages, each with evidence numbers from the lot and an owner

### Requirement: Causes linked to stages
Clicking a cause SHALL highlight its stage on the timeline. Stages named in causes SHALL carry a red dot (high
confidence) or amber dot (medium or low), also on the Lot Passport.

#### Scenario: Selecting the roast cause
- **WHEN** the user clicks the roast cause card
- **THEN** the Roast stage on the timeline is highlighted

### Requirement: Ready-to-send notes
The three messages SHALL be shown as separate notes for farmer, roaster and brewer, each with a copy action; the
farmer's note SHALL be in Thai whatever the interface language.

#### Scenario: Copying the farmer note
- **WHEN** the user presses copy on the farmer note
- **THEN** the Thai note is placed on the clipboard and the button confirms it

### Requirement: Tracing progress
While waiting for an answer the page SHALL show a "Tracing the lot…" state that animates through the stages and shows
Claude's reasoning summary when one streams.

#### Scenario: Live answer in progress
- **WHEN** a live request is running
- **THEN** the tracing state is visible until the answer or the saved fallback appears
