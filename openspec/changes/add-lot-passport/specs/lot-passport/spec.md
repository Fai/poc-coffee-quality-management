# Spec Delta

## Purpose

Shows one coffee lot's whole journey from cherry to cup on a single page that farmer, roaster and brewer share.

## ADDED Requirements

### Requirement: Journey of six stages
The passport SHALL show the stages Cherry, Processing, Green, Roast, Brew and Cup in that order, each as a card with
an icon and three or four key numbers from the lot record.

#### Scenario: Opening the demo lot
- **WHEN** the user opens `/lot/DOI-CHANG-2026-07`
- **THEN** six stage cards appear in order, and the Roast card shows first crack 8:40, drop 10:05 and development 14.0 %

### Requirement: Stage details on demand
Tapping a stage card SHALL reveal that stage's full details; tapping it again SHALL hide them.

#### Scenario: Expanding the Green stage
- **WHEN** the user taps the Green card
- **THEN** its details show defects 1.4 % (mostly quakers), screen 16+ and density 0.71 g/ml

### Requirement: Score strip
The passport SHALL compare the farm's SCA score with the brewer's perceived score and show the gap.

#### Scenario: Scores differ
- **WHEN** the farm score is 84.25 and the brewer's perceived score is 79.5
- **THEN** the strip shows both scores and a gap of −4.75 points

### Requirement: Lot QR code
The passport SHALL show a QR code that encodes the passport's own address.

#### Scenario: Scanning the code
- **WHEN** a phone scans the QR code on the passport of `DOI-CHANG-2026-07`
- **THEN** it opens `/lot/DOI-CHANG-2026-07` on the same host

### Requirement: Issue dots from the chain diagnosis
When Ask the Chain has produced a diagnosis for the lot, each stage named in a cause SHALL show a red dot for a
high-confidence cause or an amber dot otherwise. Without a diagnosis, no dots SHALL appear.

#### Scenario: After a diagnosis
- **WHEN** a diagnosis names the roast stage with high confidence and the green stage with medium confidence
- **THEN** the Roast card shows a red dot and the Green card an amber dot

### Requirement: Unknown lot
Opening a lot id that is not in the dataset SHALL show a friendly empty state with a link to the demo lot.

#### Scenario: Mistyped lot id
- **WHEN** the user opens `/lot/UNKNOWN`
- **THEN** the page says the lot was not found and links to `DOI-CHANG-2026-07`
