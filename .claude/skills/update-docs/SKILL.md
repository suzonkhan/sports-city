---
name: update-docs
description: Bring project documentation in line with what the code actually does.
---

**Inputs:** the change just made, or an area to audit.

**Workflow**

1. Compare the docs listed in `AGENTS.md` with the code.
2. Update only what changed. Each fact lives in one file; link instead of copying.
3. Update `docs/PROJECT_STATUS.md` and `CHANGELOG.md`.
4. Add an ADR in `docs/decisions/` for a significant technical decision.
5. If code and a business rule disagree, report it; do not silently rewrite the rule.

**Done when:** no changed behaviour is undocumented and nothing planned is described as built.

**Output:** files updated and any conflicts found.
