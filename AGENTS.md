# Hydra Graph

<!-- Keep this file under ~60 lines. Rewrite in place; never append history. -->

## What this is
Local-first 2D spatial conversation tree for LLM research (BYOK via OpenRouter or Ollama). Each branch isolates its ancestor context on a React Flow canvas.

## Commands
- Check everything: `scripts/check.sh`
- Run tests: `npm run test`
- Type check: `npm run typecheck`
- Lint: `npm run lint`
- Run the app: `npm run dev`
- Build: `npm run build`

## Layout
- `src/components/` — UI components and colocated `*.test.tsx` tests
- `src/store/` — Zustand 5 stores (`useTreeStore`, `storageStatusStore`)
- `src/db/` — Dexie.js IndexedDB layer
- `src/lib/` — pure tree, layout, ancestry, cost, report, and export logic
- `src/services/` — OpenRouter / Ollama LLM clients
- `src/types/` — shared TypeScript types

## Rules
- Stack: React 19 + Vite 8 + TypeScript 6 (strict), `@xyflow/react` v12, Zustand 5, Dexie 4, Tailwind CSS v4 (dark slate/indigo palette).
- Immutability: never mutate state objects directly (e.g. `node.content += chunk`); always use functional Zustand updates with new object references.
- Database: always use `async/await` for Dexie transactions.
- Modularity: max 150 lines per component file; separate UI rendering from store logic.
- File reads: prefer the Read tool over `cat`/`sed` so `.claude/settings.json` `trim-code-hook` trims large files.
- Main branch: `main`.

## Workflow
- Task state: `.tasks/<branch>.md` (if present, read it first; its `Next` line says what to do).
- Decisions: `docs/decisions/` (grep by area before changing structure; never edit an accepted record).
- Tests are the spec. During `phase: build` test files are locked.

## Lessons
<!-- Promoted by /done. Only things that will apply again. Max ~10 lines; prune when stale. -->
