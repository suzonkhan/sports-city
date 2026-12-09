---
name: create-feature
description: Build a new feature end to end in this project, from business rules to tests and docs.
---

**Inputs:** the feature and who uses it. Ask if the acceptance criteria or a business rule is unclear.

**Applies:** `AGENTS.md`, rules for the touched paths, `docs/PRD.md`, `docs/BUSINESS_RULES.md`.

**Workflow**

1. Check the feature is in scope; if not, say so before building.
2. Write acceptance criteria and a short plan; get approval for anything on the "Ask before" list.
3. Add types and rules in `src/features/<name>/`, data access in `src/data/`, then pages.
4. Handle loading, empty, error and success states.
5. Add unit tests for rules and a browser test for the journey.
6. Run `pnpm check` and `pnpm test:e2e`; view the result in light, dark and phone width.
7. Run `/update-docs`.

**Done when:** every criterion is met and the Definition of Done in `AGENTS.md` holds.

**Output:** changed files, check results, limitations, next step.
