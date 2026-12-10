import { redirect } from "next/navigation";

export default function StaffSignInRedirectPage() {
  redirect("/admin/sign-in");
}
