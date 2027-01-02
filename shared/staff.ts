/** Staff sign in with a Staff ID such as GD-001. Behind it is a Firebase email account on a domain that cannot receive mail. */
const DOMAIN = "staff.greendrivetech.invalid";
export const MIN_STAFF_PASSWORD = 8;
export const STAFF_ROLES = ["owner", "chairperson", "vice_chairperson", "secretary", "treasurer", "shop_staff", "garage_staff", "marketing"] as const;
export type StaffAccountRole = (typeof STAFF_ROLES)[number];
export interface StaffMember { _id: string; uid: string; staffId: string; fullName: string; phone: string; role: StaffAccountRole; roles?: StaffAccountRole[]; active: boolean; cardNo?: string }

export const formatStaffId = (n: number) => `GD-${String(n).padStart(3, "0")}`;

/** Accepts "gd-001", "GD001" or " GD-1 ". Returns null when it is not a Staff ID. */
export function parseStaffId(input: string): string | null {
  const m = /^GD-?(\d{1,6})$/i.exec(input.trim());
  return m && Number(m[1]) > 0 ? formatStaffId(Number(m[1])) : null;
}

export const staffEmail = (staffId: string) => `${staffId.toLowerCase()}@${DOMAIN}`;

export const ROLE_LABEL: Record<StaffAccountRole, string> = { owner: "Owner", chairperson: "Chairperson", vice_chairperson: "Vice Chairperson", secretary: "Secretary", treasurer: "Treasurer", marketing: "Marketing", shop_staff: "Shop staff", garage_staff: "Garage staff" };

/** Roles the website can give. Owner is set only with the Firebase key (create-owner command). */
export const ASSIGNABLE_ROLES = STAFF_ROLES.filter((r) => r !== "owner") as [Exclude<StaffAccountRole, "owner">, ...Exclude<StaffAccountRole, "owner">[]];
export const rolesLabel = (s: { role: StaffAccountRole; roles?: StaffAccountRole[] }) => (s.roles?.length ? s.roles : [s.role]).map((r) => ROLE_LABEL[r]).join(", ");

/** What anyone who scans a card may see. Never the phone number, Staff ID or anything used to sign in. */
export interface PublicCard { fullName: string; role: StaffAccountRole; roles?: StaffAccountRole[]; active: boolean }

// No 0/O or 1/I, so a number typed from a printed card cannot be misread. 32^8 numbers, so they cannot be guessed.
const CARD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const CARD_NO = /^GDC-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;

/** `pick(n)` must return a secure random whole number from 0 to n - 1. */
export function newCardNo(pick: (n: number) => number): string {
  const four = () => Array.from({ length: 4 }, () => CARD_ALPHABET[pick(CARD_ALPHABET.length)]).join("");
  return `GDC-${four()}-${four()}`;
}
