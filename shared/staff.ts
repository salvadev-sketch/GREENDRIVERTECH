/** Staff sign in with a Staff ID such as GD-001. Behind it is a Firebase email account on a domain that cannot receive mail. */
const DOMAIN = "staff.greendrivetech.invalid";
export const MIN_STAFF_PASSWORD = 8;
export const STAFF_ROLES = ["owner", "shop_staff", "garage_staff"] as const;
export type StaffAccountRole = (typeof STAFF_ROLES)[number];
export interface StaffMember { _id: string; uid: string; staffId: string; fullName: string; phone: string; role: StaffAccountRole; active: boolean }

export const formatStaffId = (n: number) => `GD-${String(n).padStart(3, "0")}`;

/** Accepts "gd-001", "GD001" or " GD-1 ". Returns null when it is not a Staff ID. */
export function parseStaffId(input: string): string | null {
  const m = /^GD-?(\d{1,6})$/i.exec(input.trim());
  return m && Number(m[1]) > 0 ? formatStaffId(Number(m[1])) : null;
}

export const staffEmail = (staffId: string) => `${staffId.toLowerCase()}@${DOMAIN}`;
