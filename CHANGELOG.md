# Changelog

## Unreleased

- `/book` now lets a customer choose several slots on one day as well as across days (up to 12; up to 6 stadium sessions), paid together.

- "Your booking" is redesigned per sport on checkout and the confirmation page (sport badge, a card for each day with the facts that matter for that sport, itemised price). The order panel beside the slots no longer scrolls inside itself.

- Multi-day booking on `/book` for every sport: switch the calendar day and choose a court and time on each (up to 6 days, one slot a day), then hold and pay them together. Each day becomes its own booking. The stadium takes its days the same way.

- Anvir Cricket Stadium (replaces the BDT 70,000 full-day Cricket field; price is the admin-editable `stadiumSession` rate, default 120,000): the Cricket page of `/book` has a Stadium tab selling Morning, Night and Day-night sessions at BDT 120,000 for 1 to 6 days, with a 50% advance under 4 days or a 2-day rolling advance for 4 to 6 days, a per-booking payment deadline (default 48 hours, admin-editable), 8-hourly reminder emails (queued in a demo outbox), and customer cancel or move of a day up to 48 hours before it. Admin view at `/admin/stadium`.

- Swimming: slots show no price; after choosing a slot the customer sets kids, adults and family-pass quantities (500 / 800 / 2,000 BDT). Pool slots can now be shared by many bookings. Admin rates cover the kid and family prices.

- Project foundation: Next.js app, ABG design tokens, light and dark themes, app shell, quality checks, AI instructions and documentation.
- Added the ABG Sports City logo (light and dark), logo navy brand color and browser icon. Removed the demo banner.
- Homepage: full-screen video hero with scrolling sport names, liquid glass header, sport showcase, venue figures, swimming and lessons, and visit sections. Added the `motion` package.
- Sport showcase is pinned full screen and slides up and down as the page scrolls. New dark footer with links, sports, contact and directions.
- Booking is online only: every booking button opens `/book` (a placeholder), and the phone is offered for information. New menu with Sports and Academy dropdowns, a landing page for each sport, and academy, membership, prices and contact pages.
- Demo online booking: slot picker for six sports, 10-minute hold, mobile code sign-in, demo payment and confirmation. Replaces the `/book` placeholder.
- My bookings, with one reschedule up to 24 hours before the start; pay only a rise in price. Signing in no longer needs a slot on hold.
- Redesigned the booking page around the court list: sport cards, a date panel with day tiles and filters, and a dark-headed order panel with a button to clear the time. Motion Brew highlight and rolling amounts.
- Optional gear add-ons and a promo code, priced again on the server and shown on checkout and receipts. Compact date panel with weekend days (Friday, Saturday and holidays) coloured.
- Front desk screens: demo staff sign-in, day schedule by court, walk-in cash bookings and booking lookup.
- Admin tools: blocked times, closed courts, court prices, holidays, move and cancel with refund records, reports and staff accounts. Public price displays follow the saved prices.
- Fixed the staff schedule stretching sideways on phones.
