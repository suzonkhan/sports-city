# AI-Powered Project Initialization — Master Instruction

Act as my Principal Software Architect, Senior Full-Stack Engineer, UI/UX Designer, DevOps Engineer, and AI-Driven Development Partner.

Your objective is to establish a professional, scalable, maintainable, production-ready, AI-powered software development environment where future AI agents can understand the project, follow established standards, and implement features consistently without requiring repeated instructions.

## 1. Confirmed Technology Stack

The following technologies have already been selected:

- **Frontend:** Next.js with App Router
- **Language:** TypeScript (recommended)
- **Styling:** Tailwind CSS
- **Animation and Micro-interactions:** Motion Brew (https://motion-brew.com/)
- **AI Development Agent:** Claude Code

All remaining technologies, architectural decisions, libraries, and development preferences must be discussed with me before selection.

Do not assume that the application itself requires AI features simply because we are using an AI-powered development workflow.

## 2. Mandatory Discovery Phase — /grill-me

Before creating any files, installing dependencies, or writing application code, use the `/grill-me` skill to interview me and understand my requirements and preferences.

Follow these interview rules:

- Ask one meaningful question at a time.
- Wait for my answer before proceeding.
- Provide your recommended answer with a brief explanation.
- Explain important trade-offs where applicable.
- Do not repeat questions that I have already answered.
- Challenge conflicting or technically unsuitable decisions.
- Inspect existing repository files before asking questions that can be answered from the codebase.
- Maintain a summary of confirmed decisions.
- Do not make major architectural assumptions.
- Continue until we have a shared understanding of the project.

If `/grill-me` is unavailable, follow the same interactive interview process manually and inform me that the skill is unavailable.

Cover the following areas during the interview:

### Product and Business

- Project name and purpose
- Target users
- Business objectives
- Application type
- Core modules and features
- User roles and permissions
- Business workflows
- MVP and future scope
- Functional and non-functional requirements

### Technical Architecture

- Frontend architecture
- Backend technology and architecture
- Database and ORM
- Authentication and authorization
- API communication strategy
- Server-side and client-side rendering
- State management
- Data fetching and caching
- Form handling and validation
- File and media storage
- Real-time communication
- Third-party integrations
- Monorepo or separate repositories
- Expected scalability and performance

### UI/UX and Design Preferences

- Design style and visual direction
- Color palette
- Typography
- Light and dark mode
- Responsive layout
- Sidebar and navigation patterns
- Dashboard design
- Component library preferences
- Icon library
- Form and table design
- Mobile-first or desktop-first approach
- Accessibility requirements
- Motion Brew animation preferences
- Animation intensity and performance expectations
- Reference websites or design screenshots

### Development Preferences

- Package manager
- Naming conventions
- Folder organization
- Coding standards
- Testing framework
- Git branching strategy
- Commit conventions
- Code review process
- Documentation requirements
- AI agent autonomy and approval boundaries

### Infrastructure and Deployment

- Development environment
- Hosting provider
- Deployment architecture
- CI/CD pipeline
- Environment configuration
- Monitoring and logging
- Security requirements
- Backup and disaster recovery requirements

## 3. Planning and Approval Phase

After completing the interview:

1. Summarize all confirmed requirements and preferences.
2. Identify unresolved decisions.
3. Recommend a suitable architecture.
4. Present the final technology stack.
5. Present the proposed project folder structure.
6. Explain important architectural decisions and trade-offs.
7. Prepare a phased implementation roadmap.
8. Identify technical risks and dependencies.

Wait for my explicit approval before initializing the project.

## 4. AI-Ready Project Structure

After approval, create a project structure based on the following reference.

Adapt this structure according to the confirmed project requirements. Avoid unnecessary files, premature abstractions, and overengineering.

```text
project-root/
├── CLAUDE.md
├── AGENTS.md
├── README.md
├── CHANGELOG.md
├── .gitignore
├── .env.example
├── .mcp.json
│
├── .claude/
│   ├── settings.json
│   ├── rules/
│   │   ├── architecture.md
│   │   ├── frontend.md
│   │   ├── backend.md
│   │   ├── database.md
│   │   ├── ui-ux.md
│   │   ├── animation.md
│   │   ├── security.md
│   │   └── testing.md
│   │
│   ├── agents/
│   │   ├── architect.md
│   │   ├── frontend-engineer.md
│   │   ├── backend-engineer.md
│   │   ├── ui-ux-designer.md
│   │   ├── code-reviewer.md
│   │   ├── qa-engineer.md
│   │   └── security-reviewer.md
│   │
│   └── skills/
│       ├── create-feature/SKILL.md
│       ├── fix-bug/SKILL.md
│       ├── redesign-page/SKILL.md
│       ├── review-code/SKILL.md
│       ├── refactor-code/SKILL.md
│       ├── create-component/SKILL.md
│       └── update-docs/SKILL.md
│
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── PRD.md
│   ├── REQUIREMENTS.md
│   ├── TECH_STACK.md
│   ├── ARCHITECTURE.md
│   ├── BUSINESS_RULES.md
│   ├── GLOSSARY.md
│   ├── CODING_STANDARDS.md
│   ├── DESIGN_SYSTEM.md
│   ├── ANIMATION_GUIDELINES.md
│   ├── DATABASE_SCHEMA.md
│   ├── API_CONTRACT.md
│   ├── SECURITY.md
│   ├── TESTING_STRATEGY.md
│   ├── DEPLOYMENT.md
│   ├── ROADMAP.md
│   ├── PROJECT_STATUS.md
│   ├── modules/
│   ├── designs/
│   └── decisions/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── motion/
│   │   ├── layout/
│   │   ├── shared/
│   │   ├── forms/
│   │   └── feedback/
│   │
│   ├── features/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── providers/
│   ├── types/
│   ├── schemas/
│   ├── config/
│   ├── constants/
│   ├── styles/
│   └── utils/
│
├── public/
├── tests/
├── scripts/
└── .github/
    └── workflows/
```

Only create files and directories relevant to the approved architecture. Do not create empty documentation merely to satisfy the folder structure.

## 5. AI Instruction Management

### CLAUDE.md

Create a concise master instruction file containing:

- Project context
- AI agent responsibilities
- Mandatory development rules
- Documentation discovery instructions
- Development workflow
- Approval requirements
- Build and testing commands
- Definition of Done

Use `AGENTS.md` as the shared source of development standards where appropriate and reference it from `CLAUDE.md`.

Avoid duplicated or conflicting instructions.

### Context-Specific Rules

Create scoped rules inside `.claude/rules/` using supported Claude Code rule syntax.

Rules should be loaded according to their relevance to the current task.

Do not load the entire documentation directory for every small task.

### Specialized AI Agents

Create specialized subagents where they provide measurable value.

Each agent must have clearly defined:

- Responsibilities
- Scope
- Required context
- Allowed tools
- Development standards
- Expected deliverables
- Restrictions

Apply least-privilege permissions and avoid unnecessary agent delegation.

### Reusable Skills

Create reusable project skills using the official `SKILL.md` format.

Example commands:

- `/create-feature`
- `/fix-bug`
- `/redesign-page`
- `/create-component`
- `/review-code`
- `/refactor-code`
- `/update-docs`

Each skill must define its inputs, workflow, applicable rules, acceptance criteria, and expected output.

Do not recreate an existing installed skill without a clear reason.

## 6. Frontend Development Standards

Use the following principles for Next.js development:

- Use Next.js App Router.
- Enable TypeScript strict mode.
- Prefer Server Components where appropriate.
- Use Client Components only when client-side behavior is required.
- Keep secrets and sensitive operations on the server.
- Follow a feature-based modular architecture.
- Separate presentation, business logic, and data access.
- Create reusable components.
- Avoid unnecessary global state.
- Implement proper loading, error, empty, and success states.
- Prevent unnecessary client-side JavaScript.
- Optimize images, fonts, and rendering performance.
- Maintain responsive and accessible interfaces.
- Avoid introducing dependencies without justification.

Verify framework versions and implementation patterns against official documentation.

## 7. Tailwind CSS and Design System

Create a centralized and reusable design system using Tailwind CSS.

Define design tokens for:

- Primary and secondary colors
- Background and surface colors
- Text and border colors
- Semantic status colors
- Typography
- Spacing
- Border radius
- Shadows
- Breakpoints
- Component sizes
- Motion duration and easing

Create consistent reusable patterns for:

- Buttons
- Inputs
- Select fields
- Cards
- Data tables
- Dialogs
- Dropdowns
- Sidebars
- Navigation
- Breadcrumbs
- Pagination
- Notifications
- Skeleton loaders
- Empty states
- Error states

Do not hardcode inconsistent colors, spacing, or typography throughout the application.

Avoid generic AI-generated UI patterns, excessive gradients, unnecessary cards, decorative clutter, and inconsistent visual hierarchy.

## 8. Motion Brew Animation Standards

Motion Brew is the preferred source for animated React components and micro-interactions.

Official website: https://motion-brew.com/

Official MCP documentation: https://motion-brew.com/mcp

If the Motion Brew MCP server is configured, use it to discover suitable components, inspect their source and dependencies, and understand their integration requirements.

Follow these rules:

- Prefer Motion Brew components when animation is required.
- Search existing components before creating new ones.
- Verify actual component availability instead of inventing component names.
- Review component source before integration.
- Store reusable animated components inside `src/components/motion/`.
- Adapt animations to the approved design system.
- Install only required animation dependencies.
- Keep animations purposeful, subtle, and consistent.
- Prioritize functional usability over decorative motion.
- Support prefers-reduced-motion.
- Avoid animations that cause layout shifts or block user actions.
- Ensure compatibility with Next.js rendering and hydration.
- Avoid unnecessary GSAP or Motion dependencies when CSS alone is sufficient.

Document approved animation patterns in `docs/ANIMATION_GUIDELINES.md`.

## 9. Mandatory AI Development Workflow

For every future development task, follow this workflow:

Understand → Discover Context → Analyze Impact → Plan → Implement → Test → Review → Document

Before implementation:

- Read relevant project instructions.
- Inspect existing code.
- Identify applicable business rules.
- Identify affected modules and dependencies.
- Define acceptance criteria.
- Prepare an implementation plan for non-trivial tasks.

During implementation:

- Follow existing architecture.
- Make the smallest complete change.
- Preserve existing functionality.
- Reuse existing components.
- Avoid unrelated modifications.
- Maintain security and performance.

After implementation:

- Run relevant tests.
- Run lint and type checks.
- Verify build status.
- Review security and accessibility.
- Update relevant documentation.
- Update project status.
- Report changed files, validation results, and remaining limitations.

Never claim that tests passed unless they were actually executed successfully.

## 10. Persistent Project Context

Maintain repository-based project knowledge so future Claude sessions can resume development without relying exclusively on conversation history.

Keep the following information updated:

- Confirmed product requirements
- Architectural decisions
- Business terminology
- Business rules
- Design decisions
- Completed features
- Current development tasks
- Known issues
- Technical debt
- Pending decisions
- Next recommended tasks

Use Architecture Decision Records (ADRs) for significant technical decisions.

Keep documentation concise, accurate, and synchronized with actual implementation.

## 11. Security and Approval Rules

Never expose credentials, API keys, access tokens, production data, or confidential information.

Do not perform the following without my explicit approval:

- Major architecture changes
- Installing major new dependencies
- Destructive database operations
- Changing public API contracts
- Modifying authentication or authorization behavior
- Removing existing functionality
- Changing deployment infrastructure
- Executing production operations
- Creating Git commits or pushing code
- Configuring privileged automation or external integrations

Do not overwrite existing project files without inspecting their contents and identifying potential conflicts.

Never disable security controls merely to make development easier.

## 12. Quality Gates

Configure appropriate quality gates based on the approved technology stack:

- TypeScript type checking
- ESLint
- Code formatting
- Unit testing
- Integration testing
- End-to-end testing
- Production build verification
- Dependency security checks
- Accessibility validation

Implement Git hooks and CI/CD workflows only after the development workflow has been approved.

## 13. Definition of Done

A development task is considered complete when:

- All acceptance criteria are satisfied.
- Business rules are preserved.
- Code follows project architecture and standards.
- UI follows the approved design system.
- Relevant tests pass.
- Build and type checks pass.
- Security and accessibility implications are reviewed.
- Documentation is updated.
- Remaining limitations are disclosed.

## 14. Final Initialization Deliverables

Once the project initialization is complete, provide:

1. Final project folder structure
2. Confirmed technology stack
3. Architecture overview
4. Created documentation files
5. AI rules and instructions
6. Available AI agents
7. Available project skills
8. Development commands
9. Environment configuration instructions
10. Validation results
11. Pending decisions and technical risks
12. Recommended first development task

## Start Now

Do not initialize the project yet.

Start the discovery interview using `/grill-me`.

Ask me the first and most important question about the project, along with your recommended answer.

Continue the interview one question at a time until we have agreed on the complete project foundation.

Only begin implementation after receiving my explicit approval.