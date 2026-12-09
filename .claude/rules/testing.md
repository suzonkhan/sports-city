---
paths:
  - "tests/**"
  - "src/features/**"
---

# Testing

- Unit tests (`tests/unit/`) cover booking, pricing, rescheduling and permissions.
- Browser tests (`tests/e2e/`) cover main journeys and run an accessibility scan in light and dark.
- Fix the code, not the test, unless the requirement changed. Do not skip tests to get a pass.
- A bug fix starts with a test that fails for the bug.
