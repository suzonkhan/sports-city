# Design system

Tokens live in `src/app/globals.css` and are the only source of color values. `tests/unit/contrast.test.ts` checks them in both themes.

## Color

| Use                                 | Token classes                                                                                  |
| ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| Page and surfaces                   | `bg-background`, `bg-card`, `bg-muted`, `bg-accent`                                            |
| Text                                | `text-foreground`, `text-muted-foreground`; `text-disabled-foreground` only for disabled items |
| Main action (logo navy)             | `bg-primary text-primary-foreground`                                                           |
| Positive action (sport teal)        | `bg-success text-success-foreground`                                                           |
| Danger                              | `bg-destructive text-destructive-foreground`                                                   |
| Always-dark brand areas (logo navy) | `bg-brand`, `bg-brand-surface`, `text-brand-foreground`, `text-brand-accent`                   |
| Public website & primary surfaces   | `bg-stage`, `bg-stage-deep`, `text-stage-foreground`, `text-stage-muted-foreground`            |
| Public website booking CTA          | `bg-electric text-electric-foreground`; minimal `electric-bright` highlights on dark only      |
| Sport identity                      | `bg-sport-<id>-bg text-sport-<id>`                                                             |
| Booking status                      | `bg-status-<name>-bg text-status-<name>` (paid, pending, cancelled, reserved)                  |

Brand values come from the ABG Sports City logo and brand palette: logo navy `#183B59` (`--stage`, `--brand`, `--primary`, `--admin-brand`) leads across surfaces and UI controls, obsidian `#0D0D0D` (`--stage-deep`, light `--foreground`, dark `--background`) anchors deep sections, cobalt `#030A8C` (`--electric` family) is used sparingly for primary booking CTAs and selected slot states, and sport teal `#038C7F` (`--success`, `--admin-accent-2`, minimal `--electric-bright` `#39D6C6`) provides subtle highlights and dark-mode focus rings. Sport-specific hues (`--sport-*`) remain distinct per discipline for schedule legibility, with `--input`, `--ring`, and `--disabled-foreground` tuned for WCAG contrast.

The public website, booking portal, and admin dashboard all share this unified navy/cobalt/teal/obsidian identity. Add the `on-stage` class to dark sections so focus rings stay visible.

## Type

Plus Jakarta Sans for headings (`font-heading`), Inter for text. Page title `text-3xl sm:text-4xl`, section `text-2xl`, card title `text-lg`, body `text-base`, supporting `text-sm`.

Public website headings are uppercase, extra bold and much larger (up to `text-9xl`), with `max-w-7xl` content width and pill-shaped actions.

## Space, shape, size

Tailwind spacing scale and default breakpoints. Content width `max-w-6xl` with `px-4`. Radius from `--radius` (10px). Shadows only for overlays. Main touch actions are at least 44px (`size="lg"`).

## Motion tokens

`--motion-fast` 150ms, `--motion-base` 250ms, `--motion-ease`.

## Components

Use shadcn/ui primitives, added when first needed (`pnpm dlx shadcn@latest add <name>`). After adding, check the diff: replace imports from the `cn` package with `@/lib/utils`, and check hover, link and destructive colors against these tokens.

Built so far: Button, header (with dropdown menus), footer, theme toggle, and in `components/shared` the page opening (`PageHero`), price table and the two actions: `BookButton` (online booking) and `InfoCallButton` (phone, information only). Never word a phone link as booking. Patterns for forms, tables, dialogs, pagination, notifications, skeletons and empty states are defined when first built.

## Logo

Supplied by the owner, in navy `#183761` and white. Use the `Logo` component (`src/components/layout/logo.tsx`), which picks navy on light and white on dark (`onDark` forces white, as in the header). Do not recolor, stretch or redraw it.

| File in `public/brand/` | Use                                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| `abg-logo-*.png`        | Full original logo: footer and large placements                                                |
| `abg-compact-*.png`     | Header: the original with the group-name line removed, because it is unreadable at small sizes |

The browser icon (`src/app/icon.png`) is the white mark on logo navy. Vector (SVG) files would stay sharper if available.
