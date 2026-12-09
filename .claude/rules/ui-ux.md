---
paths:
  - "src/app/**"
  - "src/components/**"
  - "src/features/**"
---

# UI and accessibility

- Follow `docs/DESIGN_SYSTEM.md`. Use semantic token classes, never raw hex or default Tailwind palette colors.
- Gold is a fill with obsidian text, or text on dark brand surfaces only. Never gold text on light.
- Check every screen in light and dark, at phone and desktop width.
- WCAG AA: keyboard operable, visible focus, labelled controls, errors in text, color never the only signal.
- Customer screens are phone-first; staff screens are desktop and tablet-first.
- Avoid decorative gradients, cards inside cards and clutter.
