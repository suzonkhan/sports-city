---
paths:
  - "src/**"
---

# Security

- Secrets stay on the server and out of the repository. Only `NEXT_PUBLIC_` values reach the browser, and they must be public.
- Validate all input on the server with Zod, and check the user's role in every staff action, not only in the page.
- Simulated sign-in and payment must be visibly marked as demo and must never ask for real card or wallet details.
- Collect no national ID, health or similar sensitive data in the prototype.
- Do not log phone numbers or one-time codes.
