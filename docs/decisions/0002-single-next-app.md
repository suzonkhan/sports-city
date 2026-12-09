# 0002: One feature-based Next.js app

Accepted 2026-12-08.

**Context:** one team, one product, no external API consumers.
**Decision:** a single Next.js app with `app → features → data` layers; no separate backend or monorepo.
**Consequences:** simple to run and change. A mobile app or third-party access would need an API layer added.
