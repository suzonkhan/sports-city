<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# ABG Sports City: shared development standards

A clickable prototype for a sports venue in Dhaka: public site, slot booking and a staff dashboard. English only, BDT, Asia/Dhaka time. There is no database, real sign-in or real payment yet.

## Where to look (read only what the task needs)

| Question | File |
|---|---|
| What is in scope | `docs/PRD.md` |
| Prices, slots, booking, roles, terminology | `docs/BUSINESS_RULES.md` |
| Layers, folders, stack | `docs/ARCHITECTURE.md` |
| Colors, type, components | `docs/DESIGN_SYSTEM.md` |
| Motion | `docs/ANIMATION_GUIDELINES.md` |
| Tests and quality gates | `docs/TESTING_STRATEGY.md` |
| Current state, next task, open questions | `docs/PROJECT_STATUS.md` |
| Why a decision was made | `docs/decisions/` |

## Workflow

Understand → discover context → analyze impact → plan → implement → test → review → document.

- Before: inspect existing code, find the business rules that apply, and state acceptance criteria. Plan non-trivial work first.
- During: make the smallest complete change, reuse what exists, leave unrelated code alone.
- After: run the checks, review security and accessibility, update docs and `docs/PROJECT_STATUS.md`, then report changed files, results and limitations.

## Rules that always apply

- TypeScript strict. Server Components unless the browser is required.
- Business logic lives in `src/features/`, data access in `src/data/`. Pages compose; they do not calculate prices or availability.
- Colors come from tokens in `src/app/globals.css`. No hex values in components.
- Never use real customer names or numbers in sample data or tests.
- Never claim a check passed unless it was run and passed.

## Ask before

Major architecture changes or new major dependencies; destructive data operations; changing public API contracts or authentication behaviour; removing functionality; changing deployment infrastructure; production operations; Git commits or pushes; privileged automation or external integrations.

Inspect a file before overwriting it. Never weaken a security control to make development easier.

## Commands

| Command | Does |
|---|---|
| `pnpm dev` | Local server |
| `pnpm check` | Format check, lint, types, unit tests, production build |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | Browser and accessibility tests (run `pnpm build` first) |
| `pnpm format` | Apply formatting |
| `pnpm audit` | Dependency security check |

## Definition of Done

Acceptance criteria met; business rules preserved; architecture and design system followed; `pnpm check` passes and relevant browser tests pass; security and accessibility reviewed; docs updated; limitations stated.
