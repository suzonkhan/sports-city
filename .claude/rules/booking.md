---
paths:
  - "src/features/booking/**"
  - "src/features/admin/**"
  - "src/data/**"
---

# Booking rules

- Read `docs/BUSINESS_RULES.md` first. It is the source of truth for prices, slots and rescheduling.
- Prices are whole BDT integers. Never calculate money with floats.
- Dates and times are Asia/Dhaka, whatever the device or server time zone.
- Check availability and price on the server at confirmation; never trust values sent by the browser.
- Rule changes need unit tests, including boundaries (17:00 peak start, 24-hour cutoff, 10-minute hold expiry).
- Sample customers are invented.
