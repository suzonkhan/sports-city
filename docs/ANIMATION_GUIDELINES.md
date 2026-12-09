# Animation guidelines

Motion explains a change. It never decorates a task like booking or paying.

- Use for: state feedback, opening and closing, moving between booking steps, light entrance on public pages.
- Durations: 150ms for feedback, 250ms for panels. Animate `transform` and `opacity` only.
- Reduced motion is disabled globally in CSS; JavaScript animations must also check it.
- Schedules and tables do not animate.

## Motion Brew

https://motion-brew.com/ — MCP server in `.mcp.json`, no key. The site states its components are MIT licensed; the license file has not been checked.

Before adding one: confirm it exists, read the source, list dependencies, check Next.js hydration, adapt it to design tokens. Store it in `src/components/motion/` and keep license notices. `motion` is installed with the first component that needs it. GSAP and Three.js need approval.

## Approved patterns

The public homepage is richer than the rules above, at the owner's request. The booking page has the two state-feedback patterns marked below, also at the owner's request. Staff screens have none.

| Pattern                                     | Where                        | How                                                                           |
| ------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------- |
| Words rise out of a blur                    | Headings (`BlurText`)        | Motion Brew `blur-text`, adapted; uses `filter`                               |
| Number counts up once                       | Venue figures (`CountUp`)    | `motion`                                                                      |
| Section slides over the pinned hero         | Hero                         | CSS sticky                                                                    |
| Rise and wipe tied to scroll                | `.reveal-up`, `.reveal-wipe` | CSS scroll timelines; unsupported browsers: static                            |
| Full-screen push up and down, scroll-driven | Sport showcase               | Pinned section, CSS `translate`, 900ms; rail and arrow keys scroll to a sport |
| Scrolling sport names                       | Bottom of hero               | CSS; stops with the pause button                                              |
| Highlight stretches to the chosen item      | Booking: sport, day, filters | Motion Brew `pill-tabs`, adapted (`SlidingLinks`); animates `width`           |
| Digits roll to the new amount               | Booking: total, rackets      | Motion Brew `rolling-stepper`, adapted (`RollingNumber`)                      |
| Court cards tilt toward the pointer         | Padel page (`TiltCard`)      | Motion Brew `tilt-card`, adapted; mouse only, flat card, flat on touch        |
| Liquid glass header                         | `.liquid-glass`              | CSS blur plus SVG displacement (Chromium only)                                |

With reduced motion the video does not autoplay, the names stand still and wrap, and headings appear at once. Sports change instantly.
