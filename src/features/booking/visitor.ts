/** Who is asking. The id is random and lives in a cookie scripts cannot read. */
import { randomUUID } from "node:crypto";

import { cookies } from "next/headers";

const NAME = "abg_visitor";

export async function readVisitorId() {
  return (await cookies()).get(NAME)?.value ?? "";
}

/** Only in a Server Action, where cookies can be written. */
export async function setVisitorId(id: string = randomUUID()) {
  (await cookies()).set(NAME, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
  return id;
}
