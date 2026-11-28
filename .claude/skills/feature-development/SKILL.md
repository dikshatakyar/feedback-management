---
name: feature-development
description: Workflow for building a new feature in Pulse, or a change that adds new user-facing behavior. Writes a short spec in specs/<feature>.md, gets approval, then implements. Not for bug fixes, refactors, or small tweaks.
---

# Feature Development

## 1. Spec → `specs/<feature>.md`

Copy the shape of `specs/feedback.md`. If the feature already has a spec, edit it instead of starting a new one. Keep it proportional: a small feature gets a few lines per section.

- **Summary:** who it's for and what they get.
- **Acceptance criteria:** testable bullets with IDs (`XX-1`, `XX-2`). Include validation failures, plus loading, empty, and error states.
- **API:** method, path, body, success, errors.
- **Data:** the migration, if any.
- **Decisions:** non-obvious choices and why.
- **Out of scope:** ideas noted instead of built.
- **Open questions:** product decisions to ask the user about. Otherwise pick the simplest sensible default and say so.
- **Tasks:** a short checklist, bottom up (DB → server → client → verify).

**Stop and get approval before writing code.**

## 2. Implement

- Follow the feedback feature's shape (see CLAUDE.md). Write tests with the code.
- Pause for review twice: after the server side (with its tests passing), and after the client side.
- If the spec turns out to be wrong, update it before changing course.

## 3. Close

- Run typecheck and tests in both packages. Exercise the feature in the running app, including one error case. If you can't, say so.
- In the spec, set the status to `Implemented`, remove the Tasks checklist, and list any untested criteria under "Known gaps".
- Report the key files changed and the verification results.
