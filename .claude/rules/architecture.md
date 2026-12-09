---
paths:
  - "src/**"
---

# Architecture

- Layers point one way: `app` → `features` → `data`. `data` never imports from `app` or `features`.
- A feature folder owns its components, rules and types. Move code to `components/shared` or `lib` only when a second feature needs it.
- All reads and writes go through the interfaces in `src/data/`, so a database can replace sample data without touching pages.
- Do not create empty folders or abstractions for later.
