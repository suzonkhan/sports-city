# Architecture

One Next.js app. No separate backend and no monorepo.

```text
src/app/         routes and layouts (compose only)
src/features/    business logic and feature UI
src/data/        data interfaces and sample data
src/components/  ui, layout, shared, motion
src/config/      venue and sport configuration
src/lib/         small generic helpers
```

Dependencies point `app → features → data`. `features/` and `data/` are created with their first real code.

## Stack

| Concern         | Choice                                                               |
| --------------- | -------------------------------------------------------------------- |
| Framework       | Next.js 16.5 App Router, React 19.3, Cache Components on             |
| Language        | TypeScript 5, strict                                                 |
| Styling         | Tailwind CSS 4 (through `@tailwindcss/turbopack`), shadcn/ui, Lucide |
| Theme           | next-themes (class strategy)                                         |
| Forms           | React Hook Form and Zod                                              |
| Motion          | CSS first, then Motion Brew                                          |
| Tests           | Vitest, Playwright with axe                                          |
| Package manager | pnpm 12                                                              |

## Data

Sample data is held in server memory behind interfaces, and resets on restart. It is not reliable on serverless hosting. A database replaces the implementation behind the same interfaces; preventing double booking then also needs a database constraint or transaction.

## Public routes

`/`, `/sports/[slug]` (one per sport, from `src/data/sports.ts`), `/academy`, `/membership`, `/prices`, `/contact`, `/book` (sport, date and time filter in the address), `/book/checkout/[id]`, `/book/confirmed/[reference]`, `/bookings`, `/book/reschedule/[reference]`. The menu is `mainMenu` in `src/config/site.ts`.

## Booking

Rules and Server Actions are in `src/features/booking/`; courts, prices and the store are in `src/data/`. A visitor is a random id in an httpOnly cookie, replaced at sign-in. A hold is shown only to the visitor who made it. A booking is shown to the visitor who made it, or anyone signed in with its mobile number.

## Admin

`/admin` (overview dashboard), `/admin/venue` (interactive 3D live venue booking status view), `/admin/schedule` (day schedule and walk-ins), `/admin/lookup`, `/admin/sign-in` and, for admins, `/admin/closures`, `/admin/prices`, `/admin/reports` and `/admin/accounts`, outside the public layout and not indexed. Old `/staff/*` paths redirect to `/admin/*`. Dashboard and 3D venue UI and helpers live in `src/features/admin/`, and domain rules and Server Actions in `src/features/staff/`. Every page and action checks the signed-in session, and admin ones check the role. Prices, holidays, closures and accounts live in the store, so public pages draw court prices at request time (`components/shared/live-price.tsx`). The sign-in is a demo: one server-side passcode (`ADMIN_PASSCODE` or `STAFF_PASSCODE`) opens invented accounts, and the area stays closed when it is not set.

## Rendering

Public pages are static where possible. Availability and anything user-specific renders at request time inside `<Suspense>`.

## Mutations

Server Actions that validate input, check the role, then re-check price and availability.
