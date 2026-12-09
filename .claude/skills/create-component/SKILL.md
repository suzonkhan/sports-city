---
name: create-component
description: Create or extend a reusable UI component that follows the ABG design system.
---

**Inputs:** purpose, where it is used, variants and states needed.

**Applies:** `docs/DESIGN_SYSTEM.md`, `.claude/rules/ui-ux.md`, `.claude/rules/animation.md`.

**Workflow**

1. Search `src/components/` first, then shadcn/ui, then Motion Brew if it needs motion.
2. Place it: `ui` (primitives), `shared` (cross-feature), `layout`, `motion`, or inside its feature.
3. Use semantic tokens and typed props. Server Component unless interaction requires otherwise.
4. Check keyboard use, focus, disabled and error states, both themes and phone width.

**Done when:** it is used somewhere real, accessible, and `pnpm check` passes.

**Output:** file paths, usage example, anything not verified.
