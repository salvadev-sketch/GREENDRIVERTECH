/** Staff roles stored as Firebase custom claims (`role`). Customers have no role. */
export const ROLES = ["owner", "shop_staff", "garage_staff", "seller"] as const;
export type StaffRole = (typeof ROLES)[number];

/** Which roles may open each dashboard. The owner can open shop and garage. Sellers only open their own dashboard. */
export const DASHBOARD_ROLES = {
  shop: ["owner", "shop_staff"],
  garage: ["owner", "garage_staff"],
  seller: ["seller"],
} as const satisfies Record<string, readonly StaffRole[]>;

export const isStaffRole = (v: unknown): v is StaffRole => ROLES.includes(v as StaffRole);

/** Where "My dashboard" goes for each role; no role means no dashboard link. */
export const dashboardFor = (role?: string) =>
  role === "owner" || role === "shop_staff" ? "/dashboard/shop" : role === "garage_staff" ? "/dashboard/garage" : role === "seller" ? "/dashboard/seller" : undefined;
