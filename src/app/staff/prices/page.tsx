import { redirect } from "next/navigation";

export default function StaffPricesRedirectPage() {
  redirect("/admin/prices");
}
