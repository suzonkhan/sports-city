import Link from "next/link";

import { currentStaff } from "@/features/staff/session";
import { SignOutButton } from "@/features/staff/sign-out-button";

const adminLinks = [
  ["/staff/closures", "Closures"],
  ["/staff/prices", "Prices"],
  ["/staff/reports", "Reports"],
  ["/staff/accounts", "Accounts"],
] as const;

/** Navigation and who is signed in. Empty until someone is. */
export async function StaffBar() {
  const staff = await currentStaff();
  if (!staff) return null;
  return (
    <>
      <nav aria-label="Staff">
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
          <li>
            <Link href="/staff" className="underline-offset-8 hover:underline">
              Schedule
            </Link>
          </li>
          <li>
            <Link
              href="/staff/lookup"
              className="underline-offset-8 hover:underline"
            >
              Find a booking
            </Link>
          </li>
          {staff.role === "admin" &&
            adminLinks.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="underline-offset-8 hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
      <p className="ml-auto text-sm">{staff.name}</p>
      <SignOutButton />
    </>
  );
}
