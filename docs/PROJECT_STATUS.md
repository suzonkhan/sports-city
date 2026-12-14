# Project status

Updated 2026-12-14.

## Roadmap

1. [x] Foundation
2. [x] Public site
3. [x] Booking flow with simulated sign-in and payment
4. [x] My bookings and rescheduling
5. [x] Admin dashboard (demo)
6. [ ] Accessibility and testing pass

Later: database, real SMS codes, payment gateway, hosting, monitoring, backups, CI.

## Next task

The admin dashboard works as a demo at `/admin` (with `/staff/*` redirecting to `/admin/*`): a sports-driven `/admin/sign-in` portal (`src/features/staff/arena-showcase.tsx`, `src/features/staff/sign-in-form.tsx`) with an open stadium showcase, court-line blueprint, one-by-one linear slide-up sport name rotator, and cardless desk sign-in form; an overview dashboard (revenue, occupancy gauge, peak hours, demand chart, recent activity, closures summary), an interactive `/admin/venue` 3D Live View (`src/features/admin/venue-3d-view.tsx`) showing all 8 sports and every court/field/pool/net status across the day (with Live Dhaka clock, time-travel scrubber, 3D/Top view toggle, zoom, sport & status filters, booking search, and slide-over slot management drawer), an interactive notifications menu in the header (live holds, bookings, cancellations, blocks, and closures), plus an interactive `/admin/schedule` (status-mark filters, live search, hold countdowns, drawer walk-in booking, and admin block/unblock with seeded demo walk-in, online, paying, and blocked slots on today and tomorrow), `/admin/lookup`, and admin closures, prices, holidays, cancel and refund records, reports and accounts. It needs `ADMIN_PASSCODE` or `STAFF_PASSCODE` (see `.env.example`). Next: the accessibility and testing pass.

The owner approved the booking mock-up's layout with ABG's own rules, so pay at venue, a peak surcharge and a service fee are not built. Gear add-ons and a promo code were added on 2026-12-09 at the owner's request. On 2026-12-10, `/bookings` was upgraded into a member portal with profile & preference management, KPI summary, search/filters, previous booking history seeded under demo mobile `01814758170` (`src/features/booking/member-demo.ts`), and scannable SVG QR Gate Passes (`src/lib/qr.ts`) on `/bookings` and `/book/confirmed/[reference]`. The sport cards, date panel and order panel follow the mock-up; the court list was left as it was, as the owner asked.

To confirm with the owner: the assumed rules marked in `BUSINESS_RULES.md`.

The padel page (`/sports/padel`) was redesigned on 2026-12-09 with its new layout (`padel-landing.tsx`): pinned `Hero`, `WhyPlayHere`, figures strip (`CountUp`), `CommunityCloud`, `GalleryMap`, `PadelPriceCard`, `ReviewsChat`, `FaqSplit`, `VideoCta` and `SportBlogSection`. On 2026-12-10 all other sport pages (`/sports/[slug]` via `sport-landing.tsx` and `src/data/sport-content.ts`) were updated to match that same section order and design, adapting sections to each sport's rules (boxing stays enquiry-only, swimming keeps its pool conditions notice plus enquiry-only membership/academy cards, and swimming 1 h pool passes + cricket 2 nets/pitches 1 h slots were enabled for online booking on `/book` with provisional rates). On 2026-12-14, `/prices` was updated to use sport tabs (`src/features/prices/prices-tabs.tsx`) and iconic pricing table cards (`src/features/prices/pricing-card.tsx`, `src/features/prices/sport-pricing-view.tsx`) with live rates, optional gear add-ons, and `?sport=` URL selection; `/contact` gained an embedded Google Map and directions card, and `/membership` and `/academy` were redesigned with iconic pricing cards, facility highlights, and weekly timetable layouts. Features, photo galleries, community cards and review threads use invented sample content (labelled as sample on the page; replace with real photos and quotes). The blog is built as a demo: `/blog` and `/blog/[slug]` read invented posts from `src/data/blog.ts` (no CMS, not in the main menu, not in `PRD.md`). Replace the posts with the venue's own articles before launch. Court counts (12 indoor, 16 outdoor) and "14 days ahead" on padel are written in the page, not read from data.

Competitor notes and ideas awaiting a choice are in `REFERENCE_ISD.md`.

## Needs venue confirmation

- Anvir Cricket Stadium (added 2026-12-14, rules in `BUSINESS_RULES.md`): the "day night" 9 PM to 11:30 PM session overlaps Night, so check the times; how "after the first match" advances work; whether a missed payment cancels days; the refund on a customer cancel.

- Add-on items and prices, and the `ARENA10` promo code and its terms.
- Badminton court count (12, handwritten).
- Squash building name (typed "Zulcan", handwritten note differs).
- Swimming 1 h online booking is per person (kid 500, adult 800, family pass 2,000; no capacity limit yet); Cricket has 7 indoor nets (3,500/hr + 4,500/hr bowling machine), 10 outdoor nets (3,000/hr), 3 concrete nets (2,000/hr),, and the Anvir Cricket Stadium (120,000 per session). Boxing remains enquiry-only with courts and prices unknown.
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

- Stadium reminder emails are only queued in an in-memory outbox, and only when a stadium page is opened. Production needs a scheduler and an email provider. Stadium bookings are not in the schedule, 3D view or reports yet.

- About a quarter of slots show as Booked from invented sample data. Those have no customer record, but a ball boy can still be assigned.
- `pnpm` on the development machine resolves to an unconfigured nvm shim.
- An unknown sport address shows the not-found page with status 200 and `noindex`, because Cache Components sends the page shell first. A real 404 status needs a proxy check.
- ESLint is held at 9 because Next's lint plugins do not support 10.
- The hero video is 76 MB (1080p, 36 s). It needs a compressed web version, ideally also a smaller one for phones, before launch.
- Section pictures in `public/media/` mix stills from the venue video, user-supplied cutouts/photos, and temporary Unsplash stock photos (for football/cricket academies, badminton, cricket, boxing, basketball, turf and pool galleries). Replace temporary photos with real venue photos before launch.
