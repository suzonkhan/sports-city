import { redirect } from "next/navigation";

/** The stadium is booked on the main booking page, like every other sport. */
export default function Page() {
  redirect("/book?sport=cricket&court=field");
}
