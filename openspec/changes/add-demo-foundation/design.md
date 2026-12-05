# Design

## Context

Vite 5 + React 18 + Tailwind + i18next frontend; the Rust backend is out of scope. No API key is available while
building, so the live path is verified against a local mock of the Anthropic streaming endpoint.

## Goals / Non-Goals

**Goals:** one small, dependable path to Claude; a demo that cannot be broken by Wi-Fi; a dataset whose numbers agree.

**Non-Goals:** production hosting of the proxy (dev server only), real authentication, persisting data to the backend.

## Decisions

- **Proxy = Vite `server.proxy` rule for `/api/claude`** (rewrite to `/v1/messages`, target
  `ANTHROPIC_BASE_URL` defaulting to `https://api.anthropic.com`). The key is read in `vite.config.ts` with
  `loadEnv(mode, cwd, '')` and set in a `proxyReq` hook, which also strips `origin`, `referer`, `cookie` and
  `authorization`. Alternative considered: the Anthropic SDK in the browser with `dangerouslyAllowBrowser` pointed
  at the proxy; rejected because the plan asks for a plain proxy and the browser does not need SDK weight.
  `anthropic-version` defaults to `2023-06-01` (overridable with `ANTHROPIC_VERSION`); nothing we send differs
  between that and the newer `2026-10-21` (no sampling parameters are sent).
- **Small dev plugin** adds `GET /api/claude/status` (`{ configured }`, so the UI can skip a doomed call) and, in
  dev only, `POST /api/demo-cache` which saves a live answer as the fallback file for its key (the plan's
  "record the cached fallback once it works", in one click). Keys are restricted to `[a-z0-9.-]`.
- **Request shape** (raw HTTP, streaming): `model` from `VITE_CLAUDE_MODEL` or `claude-fable-5-2`, overridable
  per call; the chat agent (Ask the Chain) uses `CLAUDE_CHAT_MODEL` (`VITE_CLAUDE_CHAT_MODEL` or
  `claude-haiku-5-5`), which is sent without the fallback parameter because Haiku has no server-side fallback;
  `thinking: {type: "adaptive", display: "summarized"}` so a reasoning summary streams for the progress panel;
  `output_config: {effort, format: {type: "json_schema", schema}}` for parsed JSON; the system prompt block carries
  `cache_control` so repeated demo questions reuse the cached lot record; server-side refusal fallbacks
  (`anthropic-beta: server-side-fallback-2026-07-01`, `fallbacks: "default"`). A 400 that names the fallback
  beta is retried once without it.
- **Failure policy**: offline (`navigator.onLine`), no key, HTTP error, stream `error` event, `stop_reason`
  `refusal` or `max_tokens`, unparsable or wrongly shaped JSON, or a timeout (20 s to first byte, 45 s idle,
  150 s total) all resolve to the saved answer with `source: "cached"` and a reason. When no live attempt is made
  the helper waits ~1.2 s so the progress animation still reads naturally.
- **Saved answers** live in `src/demo/cached/*.json`, loaded with `import.meta.glob` (eager), validated by the
  caller's type guard. Some screens add a local rule-based fallback for inputs no saved file covers.
- **Dataset**: `src/demo/lot.ts` (typed). The roast curve is generated deterministically from the event table
  (turning point, first crack 8:40, drop 10:05) so the curve, markers and development % always agree
  (85 s ÷ 605 s = 14.0 %). Brew extraction yield is derived from dose, beverage weight and TDS.
- **Roles** are derived from the URL (`/roast*`, `/brew*`, `/lot/*` and `/chain`, else Farm). The accent colour is a
  CSS variable (`--accent-rgb`) consumed by a Tailwind `accent` colour so `bg-accent/10` etc. follow the role.
- **Offline look**: `@fontsource/sarabun` replaces the Google Fonts link.

## Risks / Trade-offs

- [Fallback beta or structured outputs unavailable to the event organisation] → one automatic retry without the
  fallback beta; any other 400 shows the saved answer, so the demo still flows.
- [Fable 5.2 answers slowly at higher effort] → effort `medium` for the chain diagnosis, `low` for small edits;
  streaming reasoning summary keeps the screen alive.
- [Proxy reachable by anyone who can reach the dev server] → Vite binds to localhost by default; do not start it
  with `--host` on shared Wi-Fi.
