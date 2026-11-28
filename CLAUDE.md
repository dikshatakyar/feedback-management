# Pulse — Feedback Management App

Pulse lets teams collect, organize, and act on feedback. Build the smallest thing that works, then iterate.

Stack: React 18 + Vite + TanStack Query / Express 5 + Zod / SQLite (`node-sqlite3-wasm`) / Vitest. Monorepo: `client/` and `server/`.

## Commands

In `server/` (port 3001) and `client/` (Vite proxies `/api` to the server): `npm run dev`, `npm run typecheck`, `npm test`. Server only: `npm run seed`. No linter; typecheck + tests are the gate.

## Patterns

The feedback feature is the reference implementation. Copy its shape for new work: `server/src/**/feedback.*` and `client/src/features/feedback/`.

- Server layers point one way: `routes → controllers → services → db`. Each is a factory with injected deps (`createXService(repo)`), wired only in `app.ts`, so tests can use a `:memory:` DB.
- SQL only in `server/src/db/`, parameterized. Errors: services throw `AppError(status, CODE, message)`; the one `errorHandler` returns `{ error: { code, message } }`.
- Client: `fetch` only in `client/src/lib/api.ts`. Server state in TanStack Query, no global store. Every list/fetch handles loading, empty, and error states.
- Schema changes: use the `add-migration` skill.

## Gotchas

- Windows: run `client/` tests from PowerShell. Vitest fails under Git Bash ("failed to find the current suite").
- `node-sqlite3-wasm` is CJS: `import sqlite from 'node-sqlite3-wasm'` (a named import fails).
- After starting a dev server for a manual check, stop the actual `node` process, not just the `npx` wrapper.
- `server/.env` is gitignored. Defaults: `PORT=3001`, `DB_PATH=pulse.db`.

## Working rules

- New features get a short spec in `specs/<feature>.md` first (see the `feature-development` skill). Small changes and fixes don't need one.
- Ask when a product decision is ambiguous. Don't add features, dependencies, or abstractions that weren't asked for.
- Run `npm run typecheck` and `npm test` in each affected package before declaring work done, and report results honestly.
