export const siteConfig = {
  name: "ABG Sports City",
  description:
    "Book futsal, football, padel, badminton, basketball, squash, swimming and cricket at ABG Sports City, Dhaka.",
  address: "Block-N, Bashundhara Residential Area, Dhaka",
  phone: "+8801969900666",
  phoneDisplay: "+880 1969-900666",
  hours: "8:00 AM to 11:00 PM, every day",
  heroVideo: "https://huskar.abgsportscity.com/uploads/videos/sequence-01.mp4",
} as const;

type MenuLink = { href: string; label: string };
type MenuItem = { label: string } & (
  | { href: string; groups?: undefined }
  | { href?: undefined; groups: { title: string; links: MenuLink[] }[] }
);

const sport = (slug: string, label: string) => ({
  href: `/sports/${slug}`,
  label,
});

export const mainMenu: MenuItem[] = [
  {
    label: "Sports",
    groups: [
      {
        title: "Fields",
        links: [sport("futsal", "Futsal"), sport("football", "Football")],
      },
      {
        title: "Racket",
        links: [
          sport("padel", "Padel"),
          sport("badminton", "Badminton"),
          sport("squash", "Squash"),
        ],
      },
      {
        title: "Court and water",
        links: [
          sport("basketball", "Basketball"),
          sport("swimming", "Swimming"),
        ],
      },
      {
        title: "Also here",
        links: [sport("cricket", "Cricket"), sport("boxing", "Boxing")],
      },
    ],
  },
  {
    label: "Academy",
    groups: [
      {
        title: "Lessons",
        links: [
          { href: "/academy#padel", label: "Padel coaching and academy" },
          { href: "/academy#swimming", label: "Swimming academy" },
        ],
      },
    ],
  },
  { label: "Membership", href: "/membership" },
  { label: "Prices", href: "/prices" },
  { label: "Blog", href: "/blog" },
  { label: "Visit", href: "/contact" },
  { label: "My bookings", href: "/bookings" },
];
