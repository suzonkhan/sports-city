# Project status

Updated 2026-12-09.

## Roadmap

1. [x] Foundation
2. [x] Public site
3. [x] Booking flow with simulated sign-in and payment
4. [x] My bookings and rescheduling
5. [x] Staff dashboard (demo)
6. [ ] Accessibility and testing pass

Later: database, real SMS codes, payment gateway, hosting, monitoring, backups, CI.

## Next task

The staff dashboard works as a demo at `/staff`: front desk schedule, walk-ins and lookup, plus admin closures, prices, holidays, cancel and refund records, reports and staff accounts. It needs `STAFF_PASSCODE` (see `.env.example`). Next: the accessibility and testing pass.

The owner approved the booking mock-up's layout with ABG's own rules, so pay at venue, a peak surcharge and a service fee are not built. Gear add-ons and a promo code were added on 2026-12-09 at the owner's request. The mock-up's QR gate pass is not built either; the confirmation shows a reference. The sport cards, date panel and order panel follow the mock-up; the court list was left as it was, as the owner asked.

To confirm with the owner: the assumed rules marked in `BUSINESS_RULES.md`.

The padel page (`/sports/padel`) was redesigned on 2026-12-09 with its own layout (`padel-landing.tsx`): figures strip, indoor and outdoor court cards, booking steps, daily slot times and price tables. It borrows the section order of the ISD padel page, with none of its text. It also has a features section, a photo gallery and a review carousel, fed by invented sample content in `src/data/padel-content.ts` (labelled as sample on the page; replace with real photos and quotes). An upcoming-events row and three blog cards were added with sample data too; the events have no sign-up and are not in `BUSINESS_RULES.md`. The blog is built as a demo: `/blog` and `/blog/[slug]` read invented posts from `src/data/blog.ts` (no CMS, not in the main menu, not in `PRD.md`). Replace the posts with the venue's own articles before launch. Court counts (12 indoor, 16 outdoor) and "14 days ahead" are written in the page, not read from data.

Competitor notes and ideas awaiting a choice are in `REFERENCE_ISD.md`.

## Needs venue confirmation

- Add-on items and prices, and the `ARENA10` promo code and its terms.
- Badminton court count (12, handwritten).
- Squash building name (typed "Zulcan", handwritten note differs).
- The overview says 9 disciplines; 7 are listed. Cricket and boxing (seen in the video) are probably the other two; courts and prices unknown.
- Single padel court price.
- Football and basketball prices are marked proposed.
- Floodlit price start time; weekend days.
- No-refund policy for courts.
- Real venue photos; right to use the ABG name (flyers say "Bashundhara Sports City").
- The flyer phone number is correct for ABG enquiries.

## Pending decisions

Database and ORM, SMS provider, payment gateway, hosting.

## Before real customers

- Replace the demo sign-in: the code is shown on screen, so anyone can sign in as any number, then see and move its bookings.
- Add a payment gateway; confirm a booking only on the gateway's verified result.
- Replace the in-memory store with a database that itself refuses double booking.
- Limit the rate of holds, code requests and promo code checks. Without it one script can hold every slot.
- Expire sign-ins and old records.
- Replace the shared staff passcode with an account and password per person. On 2026-12-09 the owner chose to keep one passcode for the demo. Anyone who knows it can pick the Manager account and change prices or record refunds. They can also pick any staff name, so the walk-in record is not proof of who took the cash. Five wrong tries also lock every staff sign-in for 5 minutes, which an outsider could repeat.
- Keep a record of who looked up or changed customer bookings, prices, blocks and accounts. Only walk-ins and cancellations record a name today.
- Staff account names show on the sign-in page.

## Known issues and technical debt

- About a quarter of slots show as taken from invented sample data.
- `pnpm` on the development machine resolves to an unconfigured nvm shim.
- An unknown sport address shows the not-found page with status 200 and `noindex`, because Cache Components sends the page shell first. A real 404 status needs a proxy check.
- ESLint is held at 9 because Next's lint plugins do not support 10.
- The hero video is 76 MB (1080p, 36 s). It needs a compressed web version, ideally also a smaller one for phones, before launch.
- Section pictures in `public/media/` are stills from that video. Replace them with photos; none shows badminton, cricket or boxing, so those pages have no picture.
