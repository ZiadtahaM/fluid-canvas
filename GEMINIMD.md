# Fluid Canvas - Project Specification and Phase Plan

## Project Overview
Fluid Canvas is a local-first, infinite knowledge workspace designed to collect and connect links, notes, PDFs, and images. The stack comprises React, Express, SQLite (via better-sqlite3), and Drizzle ORM.

## Gemini Session Management
The project includes a robust session manager located in `.gemini/` and `scripts/`.
- **Runtime Formats:** `.gemini/session.json` and `.gemini/checkpoint.json` hold active session state and restore points.
- **Auto-Save:** Saves project state every 30 seconds during active development.
- **Resiliency:** Sessions survive app and terminal restarts.

## Phased Workflow
This project strictly follows a phased delivery approach:

- **Phase 1: Critical Bug Fixes**
  - Fix Ctrl+V capture, persistence, CORS issues, and state restoration (viewport/selected node).
  - *Gate:* Must hard-stop on any test failure.

- **Phase 2: Core Productivity Features**
  - Implement quick note mode, daily journal, local AI extraction, and ensure reliable local saving.
  - *Gate:* Must hard-stop on any test failure.

- **Phase 3: Advanced Sharing and Navigation**
  - Add tag galaxy view, focus mode, markdown export, share-as-image, and auto-connect similarities.
  - *Gate:* Minor non-critical test failures can be reviewed, but critical logic must pass.

- **Phase 4: UI/UX Polish**
  - Build onboarding, animations, shortcuts overlay, and robust empty/error states.
  - *Gate:* Minor polish failures allowed.

- **Phase 5: Packaging and Release**
  - Final local executable build, extension packaging, and CI validation.
  - *Gate:* Hard-stop on any packaging failure.

## GitLab CI/CD and Release Workflow
- **CI/CD pipeline** (`.gitlab-ci.yml`) triggers on branch pushes and MRs.
- **Stages:** `lint`, `test` (unit, integration, e2e), `build`, `package`, `deploy` (manual).
- **Push Workflow:** Wait for tests to pass -> add git remote -> push phase by phase.

## Testing & Quality Gates
Every fix/feature MUST be backed by an automated test in `tests/`. Do not proceed to the next phase until `npm run test:phaseX` strictly passes. Use deterministic, offline-safe mock patterns where required.
