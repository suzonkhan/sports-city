---
name: fix-bug
description: Reproduce, explain and fix a bug with a regression test.
---

**Inputs:** what happened, what was expected, and steps if known.

**Applies:** `AGENTS.md`, `.claude/rules/testing.md`, `docs/BUSINESS_RULES.md`.

**Workflow**

1. Reproduce it. If you cannot, say so and ask for details instead of guessing.
2. Find the root cause and state it with `file:line`.
3. Write a failing test.
4. Make the smallest fix; check other callers.
5. Run `pnpm check` and relevant browser tests.
6. Record anything left over in `docs/PROJECT_STATUS.md`.

**Done when:** the test failed before the fix and passes after, with nothing else broken.

**Output:** cause, fix, test result, remaining risk.
