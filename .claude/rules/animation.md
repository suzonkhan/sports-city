---
paths:
  - "src/components/motion/**"
  - "src/components/**/*.tsx"
  - "src/features/**/*.tsx"
---

# Animation

- Follow `docs/ANIMATION_GUIDELINES.md`.
- Use CSS when it is enough. Otherwise search Motion Brew before writing an animation, and verify the component exists.
- Read the full source and dependencies before copying a component into `src/components/motion/`. Keep license notices.
- Prefer Motion-only components; GSAP or Three.js need approval.
- Respect `prefers-reduced-motion`; never delay or block an action; no layout shift.
