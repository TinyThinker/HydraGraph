# 001. Immutable Zustand updates for React Flow

Date: 2026-12-15
Status: accepted

## Context
Hydra Graph renders conversation nodes on `@xyflow/react` v12 while streaming LLM chunks into Zustand 5 stores (`useTreeStore`). React Flow relies on reference equality to detect node/edge changes; in-place mutation causes missed renders or re-render locks.

## Decision
Never mutate store state objects directly (e.g. `node.content += chunk`). Always apply functional Zustand updates returning new object/array references, and keep UI rendering separated from store logic (max 150 lines per component file).

## Consequences
- Streaming updates and canvas selection stay predictable with React Flow v12.
- Store actions are slightly more verbose and must be tested for reference changes where relevant.
