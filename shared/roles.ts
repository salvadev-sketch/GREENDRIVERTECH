/** Staff roles stored as Firebase custom claims (`role`). Customers have no role. */
export const ROLES = ["owner", "chairperson", "vice_chairperson", "secretary", "treasurer", "shop_staff", "garage_staff", "marketing", "seller"] as const;
export type StaffRole = (typeof ROLES)[number];

/** Which roles may open each dashboard. The owner can open shop and garage. Sellers only open their own dashboard. */
export const DASHBOARD_ROLES = {
  shop: ["owner", "shop_staff"],
  garage: ["owner", "garage_staff"],
  seller: ["seller"],
  chairperson: ["owner", "chairperson"],
  vice_chairperson: ["owner", "vice_chairperson"],
  secretary: ["owner", "secretary"],
  treasurer: ["owner", "treasurer"],
  marketing: ["owner", "marketing"],
} as const satisfies Record<string, readonly StaffRole[]>;

export const isStaffRole = (v: unknown): v is StaffRole => ROLES.includes(v as StaffRole);

/** Every role in a token's claims. `roles` holds them all; older accounts only have `role`. */
export const rolesOf = (token: object): StaffRole[] => {
  const claims = token as { role?: unknown; roles?: unknown };
  return (Array.isArray(claims.roles) ? claims.roles : [claims.role]).filter(isStaffRole);
};

/** Where "My dashboard" goes; no role means no dashboard link, several roles means the card list. */
export function dashboardFor(roles: readonly StaffRole[]) {
  if (!roles.length) return undefined;
  if (roles.includes("owner")) return "/dashboard/shop";
  if (roles.length > 1) return "/dashboard";
  const r = roles[0]!;
  return r === "shop_staff" ? "/dashboard/shop" : r === "garage_staff" ? "/dashboard/garage" : r === "seller" ? "/dashboard/seller" : `/dashboard/office/${r}`;
}
