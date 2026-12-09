import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";

import { bookingStore } from "@/data/booking-store";
import { staffFor } from "@/features/staff/auth";

export const STAFF_COOKIE = "abg_staff";

export async function staffToken() {
  return (await cookies()).get(STAFF_COOKIE)?.value ?? "";
}

/** The signed-in staff member. Call it in every staff page and action. */
export async function currentStaff() {
  const token = await staffToken();
  await io();
  return staffFor(bookingStore, token, new Date());
}

export async function currentAdmin() {
  const staff = await currentStaff();
  return staff?.role === "admin" ? staff : undefined;
}

/** For admin pages: sends everyone else away before anything is read. */
export async function requireAdmin() {
  const staff = await currentStaff();
  if (!staff) redirect("/staff/sign-in");
  if (staff.role !== "admin") redirect("/staff");
  return staff;
}
