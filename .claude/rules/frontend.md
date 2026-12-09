---
paths:
  - "src/app/**"
  - "src/components/**"
  - "src/features/**"
---

# Next.js and React

- This Next.js version differs from older ones. Read the matching guide in `node_modules/next/dist/docs/` before using an API.
- `cacheComponents` is on: runtime or changing data must be inside `<Suspense>` or explicitly cached.
- Add `"use client"` only for state, effects, events or browser APIs, as low in the tree as possible.
- Every data view handles loading, empty, error and success.
- Forms use React Hook Form with a Zod schema; validate again on the server.
- No global state library. Prefer URL parameters for filters and selected dates.
- Use `next/image`, `next/font` and `next/link`.
- Files are kebab-case, components PascalCase, hooks `useName`.
