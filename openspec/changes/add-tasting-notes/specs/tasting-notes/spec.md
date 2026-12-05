# Spec Delta

## Purpose

Turns how people actually describe a cup, in Thai or English, into SCA flavour-wheel descriptors and cupping scores.

## ADDED Requirements

### Requirement: Free-text input
The page SHALL accept tasting notes in Thai or English and offer an example text.

#### Scenario: Example text
- **WHEN** the user opens `/brew/taste`
- **THEN** the box offers "หวานเหมือนลำไย เปรี้ยวแบบส้มเขียวหวาน" as an example

### Requirement: Flavour-wheel mapping
Submitting notes SHALL return descriptors from the SCA flavour wheel, each with its category, an English and Thai
name, an intensity from 1 to 5 and the phrase it came from, with a live or cached badge.

#### Scenario: Longan and tangerine
- **WHEN** the user submits the example text
- **THEN** the descriptors include a sweet or fruity descriptor from "ลำไย" and a citrus descriptor from "ส้มเขียวหวาน"

### Requirement: Cupping form and radar
The result SHALL fill a cupping form with fragrance, flavour, aftertaste, acidity, body, balance and sweetness on the
6–10 scale and draw them as a radar chart.

#### Scenario: Radar shown
- **WHEN** a mapping result is shown
- **THEN** a radar chart with the seven attributes appears next to the form values

### Requirement: Offline mapping
When Claude is unreachable and no saved answer matches the text, a keyword-based mapper SHALL produce descriptors for
known words, or say that no descriptor was recognised.

#### Scenario: Unknown words offline
- **WHEN** offline the user submits text with no known flavour words
- **THEN** the page says no descriptor was recognised and suggests example words
