---
paths:
  - "**/*.spec.ts"
  - "vitest.config.mts"
---

# Tests

- Unit tests sit next to the code as `*.spec.ts` (Vitest, node environment; logic only: PRs, volume, offline sync).
- Run one file with `pnpm exec vitest run <file>`; all with `pnpm test`.
- Import app code through `@/`, as in the source.
- A failing test is fixed in the code under test, not by loosening the assertion or skipping the test.
