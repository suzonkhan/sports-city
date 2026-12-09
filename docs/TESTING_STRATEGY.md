# Testing strategy

| Level         | Tool                                          | Covers                                                 | State                |
| ------------- | --------------------------------------------- | ------------------------------------------------------ | -------------------- |
| Unit          | Vitest, `tests/unit/`                         | Booking and pricing rules, permissions, token contrast | Contrast only so far |
| Integration   | Vitest                                        | Server Actions with the data layer                     | From booking flow    |
| Browser       | Playwright, `tests/e2e/`, installed Chrome    | Journeys on desktop and phone                          | Home page and theme  |
| Accessibility | axe in Playwright, plus manual keyboard check | Every main page, both themes                           | Home page            |
| Dependencies  | `pnpm audit`                                  | Known vulnerabilities                                  | Manual               |

`pnpm check` is the gate before calling work done. Browser tests need `pnpm build` first. CI and Git hooks are not set up.
