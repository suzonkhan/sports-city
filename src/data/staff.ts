/** Invented staff accounts for the prototype. */
export type StaffRole = "front-desk" | "admin";

export type StaffAccount = {
  id: string;
  name: string;
  role: StaffRole;
  active: boolean;
};

/** The accounts a new store starts with. */
export const seedStaff: StaffAccount[] = [
  { id: "desk-1", name: "Front desk 1", role: "front-desk", active: true },
  { id: "desk-2", name: "Front desk 2", role: "front-desk", active: true },
  { id: "manager", name: "Manager", role: "admin", active: true },
];
