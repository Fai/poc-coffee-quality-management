# Spec Delta

## Purpose

Lets the whole Seed to Cup demo run on one laptop without login, without the backend and without internet,
opening straight onto the demo lot.

## ADDED Requirements

### Requirement: Demo mode skips login
When the build-time flag `VITE_DEMO_MODE` is `true`, the app SHALL show every protected page without asking the
user to log in. When the flag is absent or not `true`, the existing login behaviour SHALL stay unchanged.

#### Scenario: Visitor opens a protected page in demo mode
- **WHEN** demo mode is on and a visitor who never logged in opens `/roast`
- **THEN** the Roast Studio page renders instead of the login page

#### Scenario: Demo mode off keeps the login
- **WHEN** demo mode is off and a visitor who never logged in opens `/plots`
- **THEN** the app redirects to `/login`

### Requirement: Demo landing page
In demo mode the root path `/` SHALL open the Lot Passport of lot `DOI-CHANG-2026-07`. The farm dashboard SHALL stay
reachable at `/dashboard`.

#### Scenario: Opening the root path
- **WHEN** demo mode is on and a visitor opens `/`
- **THEN** the browser shows `/lot/DOI-CHANG-2026-07`

### Requirement: Screens work without the backend
Every new Seed to Cup screen SHALL render complete content from the bundled demo dataset when the backend API is
unreachable, with no error message and no empty state.

#### Scenario: Backend switched off
- **WHEN** the backend is not running and a visitor opens any of `/lot/DOI-CHANG-2026-07`, `/chain`, `/roast`,
  `/roast/library`, `/brew` or `/brew/taste`
- **THEN** the page shows the demo lot's data and no error banner

### Requirement: Consistent demo story
The demo dataset SHALL describe lot `DOI-CHANG-2026-07` end to end with numbers that agree with each other:
times, percentages and scores shown on any screen SHALL be derivable from the same underlying values.

#### Scenario: Development percentage matches the roast times
- **WHEN** a screen shows first crack, drop time and development percentage for batch R-0412
- **THEN** development percentage equals (drop − first crack) ÷ drop time, rounded to one decimal
