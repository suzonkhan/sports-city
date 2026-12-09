"use client";

import { Button } from "@/components/ui/button";
import { staffSignOut } from "@/features/staff/actions";

export function SignOutButton() {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        await staffSignOut();
        // A full load, so no customer details stay in the page's memory.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/staff/sign-in");
      }}
    >
      Sign out
    </Button>
  );
}
