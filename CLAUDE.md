# Pulse — Feedback Management App

Pulse lets teams collect, organize, and act on feedback. Build the smallest thing that works, then iterate.

Stack: React 18 + Vite + TanStack Query / Express 5 + Zod / SQLite (`node-sqlite3-wasm`) / Vitest. Monorepo: `client/` and `server/`.

## Commands

In `server/` (port 3001) and `client/` (Vite proxies `/api` to the server): `npm run dev`, `npm run typecheck`, `npm test`. Server only: `npm run seed`. No linter; typecheck + tests are the gate.

## Patterns

The feedback feature is the reference implementation. Copy its shape for new work: `server/src/**/feedback.*` and `client/src/features/feedback/`.

- Server: `routes → controllers → services → db`, factories wired in `app.ts`. SQL only in `db/`, parameterized. Services throw `AppError`.
- Client: `fetch` only in `lib/api.ts`. Server state in TanStack Query, no global store. Lists and fetches handle loading, empty, and error states.

## Gotchas

- Windows: run `client/` tests from PowerShell. Vitest fails under Git Bash ("failed to find the current suite").
- After starting a dev server for a manual check, stop the actual `node` process, not just the `npx` wrapper.

## Working rules

- Ask when a product decision is ambiguous. Don't add features, dependencies, or abstractions that weren't asked for.
- Run `npm run typecheck` and `npm test` in each affected package before declaring work done, and report results honestly.
