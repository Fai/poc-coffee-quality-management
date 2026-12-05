# Proposal

## Why

Coffee data stops at the farm gate: the farmer sees plots and cupping, but never the roast or the cup, and the
brewer never sees the farm. The Lot Passport is the one shared object everyone in the chain can open, and the hero
screen of the demo.

## What Changes

- New page `/lot/:id` showing one lot's journey Cherry → Processing → Green → Roast → Brew → Cup, each stage a card
  with an icon and 3–4 key numbers; tapping a card reveals its details.
- A score strip comparing the farm's SCA cupping score with the brewer's perceived cup score.
- A QR code that opens this passport.
- Red or amber dots on stages where Ask the Chain found a problem.

## Capabilities

### New Capabilities
- `lot-passport`: the farm-to-cup journey view of a single lot.

### Modified Capabilities

## Impact

New `src/pages/LotPassport.tsx` and small shared components; reads `src/demo/lot.ts` and the shared diagnosis
store written by Ask the Chain. Adds a route and i18n keys.
