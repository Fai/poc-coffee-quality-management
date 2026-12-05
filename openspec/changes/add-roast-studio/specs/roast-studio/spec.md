# Spec Delta

## Purpose

Gives the roaster a readable roast curve with its key events and a Claude-made plan for the next roast of the lot.

## ADDED Requirements

### Requirement: Roast curve chart
Roast Studio SHALL chart bean temperature and rate of rise against time, with markers for turning point, yellowing,
first crack and drop, and a shaded development phase between first crack and drop.

#### Scenario: Demo batch R-0412
- **WHEN** the user opens `/roast`
- **THEN** the chart shows the curve with a first-crack marker at 8:40, a drop marker at 10:05 and shading between them

### Requirement: Roast numbers
Roast Studio SHALL show tiles for charge temperature, first crack, drop, development percentage and weight loss.

#### Scenario: Tiles for R-0412
- **WHEN** the demo batch is shown
- **THEN** the tiles read 205 °C, 8:40, 10:05, 14.0 % and 12.7 %

### Requirement: Plan my next roast
Pressing "Plan my next roast" SHALL ask Claude for a target curve and exactly three adjustments, based on the green
bean, the current curve and the brewer feedback. The target SHALL be drawn as a dashed line over the real curve.

#### Scenario: Plan requested
- **WHEN** the user presses "Plan my next roast"
- **THEN** a dashed target curve appears over the real curve with three adjustments and a live or cached badge

### Requirement: Roast log upload
The user SHALL be able to upload a CSV roast log with time and temperature columns to replace the demo curve, and to
return to the demo curve.

#### Scenario: Valid CSV
- **WHEN** the user uploads a CSV with columns time (seconds or m:ss) and bean temperature
- **THEN** the chart shows the uploaded curve with its computed rate of rise

#### Scenario: Invalid CSV
- **WHEN** the file has no usable rows
- **THEN** the page shows an error message and keeps the current curve

### Requirement: Roast library
`/roast/library` SHALL list roast batches with date, lot, development percentage and a link to open the batch in
Roast Studio.

#### Scenario: Opening the library
- **WHEN** the user opens `/roast/library`
- **THEN** batch R-0412 of lot DOI-CHANG-2026-07 is listed first
