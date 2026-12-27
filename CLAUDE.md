# Pulse — Feedback Management App

Pulse lets teams collect, organize, and act on feedback. Build the smallest thing that works, then iterate.

Stack: React 18 + Vite + TanStack Query / Express 5 + Zod / SQLite (`node-sqlite3-wasm`) / Vitest. Monorepo: `client/` and `server/`.

## Commands

**Root commands** (runs on both workspaces):

- `npm run typecheck` — Type check server + client
- `npm run lint` — Lint all TypeScript files
- `npm run lint:fix` — Auto-fix linting issues
- `npm run format` — Format all code with Prettier
- `npm run format:check` — Check formatting without changes
- `npm test` — Run all tests
- `npm run validate` — Run typecheck + tests (use before pushing)

**Per-workspace** (`server/` and `client/`):

- `npm run dev` — Start dev server (server: port 3001, client: Vite proxies `/api`)
- `npm run typecheck` — Type check this workspace
- `npm test` — Run tests for this workspace
- Server only: `npm run seed` — Seed database

**Quality gates**:

- **Pre-commit**: Auto-formats and lints staged files (fast, ~1 second)
- **Pre-push**: Runs full validation - typecheck + all tests (blocks push if failures)
- **Manual**: Run `npm run validate` anytime to check typecheck + tests
- CI should run typecheck + lint + test on all branches

## Patterns

The feedback feature is the reference implementation. Copy its shape for new work: `server/src/**/feedback.*` and `client/src/features/feedback/`.

- Server: `routes → controllers → services → db`, factories wired in `app.ts`. SQL only in `db/`, parameterized. Services throw `AppError`.
- Client: `fetch` only in `lib/api.ts`. Server state in TanStack Query, no global store. Lists and fetches handle loading, empty, and error states.

## Gotchas

- Windows: run `client/` tests from PowerShell. Vitest fails under Git Bash ("failed to find the current suite").
- After starting a dev server for a manual check, stop the actual `node` process, not just the `npx` wrapper.

## Working rules

- Ask when a product decision is ambiguous. Don't add features, dependencies, or abstractions that weren't asked for.
- Run `npm run validate` before pushing to verify typecheck + tests pass.
- Formatting happens automatically on commit. Manual: `npm run format` or `npm run lint:fix`.
