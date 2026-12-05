# Spec Delta

## Purpose

Defines how the browser asks Claude for an answer without ever holding the API key, and how the demo keeps working
when Claude cannot be reached.

## ADDED Requirements

### Requirement: Server-side API key
The browser SHALL call Claude only through the dev-server path `/api/claude`. The dev server SHALL add the
`x-api-key` header from the server-side `ANTHROPIC_API_KEY` variable and the `anthropic-version` header. The key
SHALL NOT appear in any file served to the browser or committed to git.

#### Scenario: Production bundle contains no key
- **WHEN** the app is built with `ANTHROPIC_API_KEY` set in `frontend/.env.local`
- **THEN** searching the build output for `sk-ant` finds nothing

#### Scenario: Browser identity headers are not forwarded
- **WHEN** the browser sends a request to `/api/claude`
- **THEN** the request that reaches Anthropic carries the server's key and no browser `Origin`, `Referer` or cookie header

### Requirement: Saved fallback answer
Every Claude call SHALL have a saved fallback answer. When the key is missing, the device is offline, the request
fails, times out, is refused, or returns an answer that does not match the expected shape, the app SHALL show the
saved answer instead of an error.

#### Scenario: Wi-Fi is off
- **WHEN** the device is offline and the user asks a question that has a saved answer
- **THEN** the saved answer appears within three seconds

#### Scenario: Invalid live answer
- **WHEN** Claude returns text that is not valid JSON for the requested shape
- **THEN** the app shows the saved answer

### Requirement: Live or cached label
Every answer shown from a Claude call SHALL carry a visible badge saying whether it is live (from Claude now) or
cached (saved answer).

#### Scenario: Answer from Claude
- **WHEN** Claude answers successfully
- **THEN** the answer shows a "live" badge

#### Scenario: Answer from the saved file
- **WHEN** the saved answer is used
- **THEN** the answer shows a "cached" badge

### Requirement: Structured answers
A caller SHALL be able to request a JSON answer that follows a given schema, and SHALL receive a parsed object.

#### Scenario: JSON answer requested
- **WHEN** a screen asks Claude for an answer following its schema
- **THEN** the screen receives an object with the schema's fields, never raw text

### Requirement: Progress while thinking
While a live answer is being produced, the caller SHALL receive Claude's reasoning summary as it streams so the
screen can show progress.

#### Scenario: Long answer
- **WHEN** Claude takes several seconds to answer
- **THEN** the screen shows a progress state that updates before the final answer arrives
