# Spec Delta

## Purpose

Lets one app serve farmer, roaster and brewer by switching role in the header, each role with its own pages and
accent colour, plus a whole-chain view.

## ADDED Requirements

### Requirement: Role switcher
The header SHALL show four roles: Farm, Roast, Brew and Chain. Choosing a role SHALL open that role's first page.
The active role SHALL follow the current page, so deep links show the right role.

#### Scenario: Switching to Roast
- **WHEN** the user chooses Roast in the role switcher
- **THEN** the app opens `/roast` and Roast is shown as the active role

#### Scenario: Deep link
- **WHEN** the user opens `/brew/taste` directly
- **THEN** Brew is shown as the active role

### Requirement: Per-role navigation
The sidebar SHALL list only the pages of the active role: Farm (Dashboard, Plots, Lots, Quality, Inventory,
Defect scan), Roast (Roast Studio, Roast Library), Brew (Brew Coach, Tasting Notes), Chain (Lot Passport,
Ask the Chain).

#### Scenario: Brew pages
- **WHEN** the active role is Brew
- **THEN** the sidebar lists Brew Coach and Tasting Notes and no farm pages

### Requirement: Role accent colour
Each role SHALL use one accent colour on top of the coffee palette: Farm leaf green `#4F7942`, Roast ember orange
`#D2691E`, Brew water blue `#2F6F8F`, Chain coffee 600 `#6B4423`.

#### Scenario: Accent follows role
- **WHEN** the active role changes from Farm to Brew
- **THEN** the active navigation item and the role highlight change from green to blue

### Requirement: Bilingual navigation
Every role name and page name SHALL be available in Thai and English and follow the language toggle.

#### Scenario: Toggle language
- **WHEN** the user switches the language from Thai to English
- **THEN** role and page names in the header and sidebar appear in English
