# Proposal

## Why

Brewers and farmers describe taste in their own words, often in Thai ("หวานเหมือนลำไย"), while quality data needs SCA
flavour-wheel terms and cupping scores. Turning free text into structured notes lets tasting feed back into the chain.

## What Changes

- New page `/brew/taste`: a free-text box (Thai or English).
- Claude maps the text to SCA flavour-wheel descriptors with intensity and fills a cupping form.
- A radar chart of fragrance, flavour, aftertaste, acidity, body, balance and sweetness.
- Saved answer for the example text and a keyword-based offline mapper for other text.

## Capabilities

### New Capabilities
- `tasting-notes`: converting free-text tasting notes into flavour-wheel descriptors and cupping scores.

### Modified Capabilities

## Impact

New `src/pages/TastingNotes.tsx`, tasting prompt, saved answers, offline lexicon, i18n.
