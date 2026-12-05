# Design

## Context

Uses the generated curve from the demo dataset and `askClaude`.

## Goals / Non-Goals

**Goals:** a chart a roaster recognises (Artisan-style). **Non-Goals:** live machine connection, editing curves by hand.

## Decisions

- Recharts `ComposedChart` with a numeric time axis (seconds, labelled m:ss): bean temperature on the left axis, rate
  of rise on the right axis, `ReferenceLine`s for events, `ReferenceArea` for development; the target curve is a
  second dataset on the same axes drawn dashed.
- Claude returns 10–16 target points `{t, bt}` plus target numbers and three adjustments; effort `medium`. Saved
  answers `roast.plan.en` / `roast.plan.th`.
- CSV: header optional, delimiter comma or semicolon, time in seconds or m:ss; rate of rise over a 30 s window; first
  crack unknown for uploads, so only turning point and drop are marked.
- Library rows come from a small demo list; only R-0412 opens real data.

## Risks / Trade-offs

- [Claude returns points outside the chart range] → clamp the axis to the union of both curves.
