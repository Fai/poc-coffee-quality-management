# Tasks

## 1. Build and tooling

- [ ] 1.1 Fix the two existing type errors and make `npm run build` run `tsc --noEmit` before `vite build`; verify the build exits 0
- [ ] 1.2 Add `qrcode.react` and `@fontsource/sarabun`, load Sarabun locally instead of Google Fonts; verify the font loads with the network off
- [ ] 1.3 Add `frontend/.env.example` and `frontend/.env.development` (`VITE_DEMO_MODE=true`); verify `git check-ignore frontend/.env.local` matches

## 2. Claude gateway

- [ ] 2.1 Add the `/api/claude` proxy with server-side key, version header and stripped browser headers; verify against a local mock upstream that the key arrives and `origin` does not
- [ ] 2.2 Add the dev plugin with `/api/claude/status` and `/api/demo-cache`; verify status returns `configured` true/false with and without a key
- [ ] 2.3 Write `src/services/claude.ts` (`askClaude`) with streaming, reasoning-summary callback, JSON parsing, timeouts and saved fallback; verify live and cached paths against the mock upstream
- [ ] 2.4 Add the live/cached badge component; verify it renders both states

## 3. Demo data, demo mode and roles

- [ ] 3.1 Write the typed demo dataset `src/demo/lot.ts` with the generated roast curve; verify development % and extraction yield derive from the raw values
- [ ] 3.2 Add demo mode to the route guard and the `/` → `/lot/DOI-CHANG-2026-07` landing; verify a fresh browser lands on the passport without login
- [ ] 3.3 Build the role switcher, per-role sidebar and accent colour; verify each role highlights and lists the right pages on desktop and phone widths
- [ ] 3.4 Add Thai and English keys for every new string and a key-parity check script; verify the script passes
