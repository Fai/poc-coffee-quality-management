# Spec Delta

## Purpose

Helps the brewer brew the lot well: a recipe for this roast, a readable live timer, and recipe adjustments from how
the cup tasted.

## ADDED Requirements

### Requirement: Recipe card
Brew Coach SHALL show a recipe for the lot's roast with dose, water, ratio, water temperature, grind and pour steps.

#### Scenario: Demo recipe
- **WHEN** the user opens `/brew`
- **THEN** the card shows V60, 15 g, 250 g, 1:16.7, 92 °C, medium-fine and the pour steps

### Requirement: Live brew mode
Starting a brew SHALL show a large circular timer, the current pour step, the target water weight for that step and a
countdown to the next step, readable from about two metres. The brewer SHALL be able to pause, resume and reset.

#### Scenario: During the bloom
- **WHEN** the brew has run for 20 seconds
- **THEN** the screen shows the bloom step, target 40 g and the seconds left until the next pour

### Requirement: Taste compass
The user SHALL be able to tap a point on a two-axis pad (sour ↔ bitter horizontally, weak ↔ strong vertically). Claude
SHALL return an adjusted recipe and a one-line reason for each change, with a live or cached badge.

#### Scenario: Cup tasted sour and weak
- **WHEN** the user taps the sour and weak quadrant and asks for an adjustment
- **THEN** the new recipe raises extraction (for example hotter water or finer grind) and each change has one line of reason

#### Scenario: Offline adjustment
- **WHEN** Claude is unreachable and the tapped point has no saved answer
- **THEN** a rule-based adjustment for that direction is shown with the cached badge

### Requirement: Spoken steps
When the user turns on voice, each new pour step SHALL be read aloud in the interface language if the browser offers
a matching voice.

#### Scenario: Voice on
- **WHEN** voice is on and the timer reaches a new step
- **THEN** the step instruction is spoken once
