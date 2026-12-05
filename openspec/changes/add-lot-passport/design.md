# Design

## Context

Builds on `add-demo-foundation` (dataset, roles, i18n). The diagnosis comes from `add-ask-the-chain`.

## Goals / Non-Goals

**Goals:** readable at a glance on a projector and on a phone. **Non-Goals:** editing lot data.

## Decisions

- Desktop: six cards in one row joined by a connector line; the selected card's details open in a full-width panel
  under the row (so the row never reflows). Phone (< md): a vertical timeline with details inline.
- Issue dots read a small zustand store (`useDiagnosisStore`, kept in `sessionStorage`) keyed by lot id, so a
  diagnosis made on `/chain` lights the passport and survives a reload during the demo, but not a new tab.
- QR code via `qrcode.react` (`QRCodeSVG`) encoding `window.location.origin + /lot/:id`.
- Score strip draws both scores on an 75–90 scale bar with tabular figures.

## Risks / Trade-offs

- [Six cards are tight at 1280 px with the sidebar] → compact typography, numbers first, labels small.
