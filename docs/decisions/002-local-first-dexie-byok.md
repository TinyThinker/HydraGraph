# 002. Local-first IndexedDB persistence and BYOK LLM clients

Date: 2026-12-15
Status: accepted

## Context
Hydra Graph has no backend server: users bring their own OpenRouter API key or run a local Ollama instance, and all conversation trees must persist across browser sessions without leaving the machine.

## Decision
Store all tree, node, and report data in browser IndexedDB via Dexie.js v4 (`src/db/`), always using `async/await` for Dexie transactions. Talk directly to OpenRouter and Ollama from browser clients in `src/services/`.

## Consequences
- Zero server cost and strict key privacy; sessions restore offline.
- Automated tests run offline against `fake-indexeddb` and mocked LLM streams; model-specific prompt quality cannot be pinned to one hosted LLM in CI.
