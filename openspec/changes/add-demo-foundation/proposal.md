# Proposal

## Why

The demo must run on a laptop at a venue with unreliable Wi-Fi, without the Rust backend, and must call Claude
without leaking the API key. Today every screen is farmer-only, sits behind a login, and has no way to call Claude.
Everything later in Seed to Cup (Lot Passport, Ask the Chain, Roast Studio, Brew Coach, Tasting Notes) stands on this.

## What Changes

- Demo mode (`VITE_DEMO_MODE=true`): the route guard lets everyone through and `/` opens the Lot Passport of
  `DOI-CHANG-2026-07`.
- One typed demo dataset for lot `DOI-CHANG-2026-07` told end to end (farm, processing, grading, cupping, roast
  with a ~60-point curve, brew, brewer feedback) whose numbers support one consistent story: short roast
  development + low brew temperature + slightly high quakers explain "sour, thin, a bit grassy".
- A Claude gateway: the Vite dev server forwards `/api/claude` to the Anthropic Messages endpoint and adds
  `x-api-key` and `anthropic-version` itself; one browser helper `askClaude({ system, messages, json })` streams
  the answer, falls back to a saved answer on any failure, and reports whether the answer is live or cached.
- A role switcher in the header (Farm, Roast, Brew, Chain) that changes the sidebar and the accent colour.
- Thai and English strings for everything new; the Sarabun font is bundled so the look survives offline.
- `npm run build` type-checks; two existing type errors are fixed.

## Capabilities

### New Capabilities
- `demo-mode`: running the whole app without login and without the backend, landing on the demo lot.
- `claude-gateway`: how the app calls Claude: server-side key, streaming, saved fallback answers, live/cached labelling.
- `role-navigation`: the Farm / Roast / Brew / Chain role switcher, per-role navigation and accent colours.

### Modified Capabilities

## Impact

- Frontend only: `vite.config.ts` (proxy + small dev plugin), `App.tsx` (routes, guard), `components/Layout.tsx`,
  new `src/services/claude.ts`, new `src/demo/`, i18n files, Tailwind config, `package.json` (build script,
  `qrcode.react`, `@fontsource/sarabun`).
- New local file `frontend/.env.local` (git-ignored) holds `ANTHROPIC_API_KEY`.
- No backend, migration or Docker change.
