#!/bin/bash
# One command that says whether the project is in a good state.
# /setup fills in the project-specific commands below. Exit non-zero on any failure.
set -u
cd "$(git rev-parse --show-toplevel)" || exit 1
fail=0
run() { echo "== $*"; "$@" || { echo "FAILED: $*"; fail=1; }; }

# --- project checks (edit these) ---
run npm run typecheck
run npm run lint
run npm run test

# --- test contract (do not edit) ---
branch=$(git rev-parse --abbrev-ref HEAD)
task=".tasks/$(printf '%s' "$branch" | tr '/' '-').md"
if [ -f "$task" ]; then
  contract=$(sed -n 's/^contract:[[:space:]]*//p' "$task" | head -1 | tr -d '[:space:]')
  if [ -n "$contract" ]; then
    echo "== test contract vs $contract"
    changed=$(git diff --name-only "$contract" -- tests test __tests__ '*test_*' '*_test.*' '*.test.*' '*.spec.*' 2>&1)
    untracked=$(git ls-files --others --exclude-standard -- tests test __tests__ '*test_*' '*_test.*' '*.test.*' '*.spec.*')
    if [ -n "$changed$untracked" ]; then
      echo "FAILED: tests changed since contract commit $contract:"
      printf '%s\n' "$changed" "$untracked" | sed '/^$/d; s/^/  /'
      echo "  Use /test --amend to change the contract."
      fail=1
    fi
  fi
fi

[ "$fail" = 0 ] && echo "ALL CHECKS PASSED" || echo "CHECKS FAILED"
exit "$fail"
