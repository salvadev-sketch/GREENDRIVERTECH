import { PART_CATEGORIES, findCategory } from "../../shared/categories.js";
import { GARAGE_SERVICES, VEHICLE_TYPES } from "../../shared/garage.js";
import { PAYMENT_METHODS } from "../../shared/payments.js";
import { MIN_STAFF_PASSWORD, ASSIGNABLE_ROLES } from "../../shared/staff.js";
import { z } from "zod";
import { isOurImage } from "./services/cloudinary.js";

// Optional text: trimmed, length-limited, and "" (an empty form field) counts as not given.
const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => v || undefined);
const optMatch = (re: RegExp, msg: string) =>
  z.union([z.literal(""), z.string().regex(re, msg)]).optional().transform((v) => v || undefined);
const name = z.string().trim().min(2, "Too short").max(100);
const phone = z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, "Invalid phone number");
const objectId = z.string().regex(/^[0-9a-f]{24}$/i, "Invalid id");
const money = z.number().int().min(0).max(1_000_000_000); // whole RWF
/** USD: cents allowed (at most 2 decimals). */
const usd = z.number().min(0).max(1_000_000).refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, { message: "At most 2 decimals" });
const atLeastOne = (o: object) => Object.values(o).some((v) => v !== undefined);
const NEED_ONE = "Nothing to update";

export const BOOKING_STATUS = ["pending", "confirmed", "in_progress", "done", "cancelled"] as const;
export const CHINA_STATUS = ["requested", "quoted", "ordered", "shipped", "arrived", "ready"] as const;
export const ORDER_STATUS = ["pending", "paid", "done", "cancelled"] as const;
export const SOURCES = ["shop", "china"] as const;

export const bookingCreate = z.object({
  customerName: name, phone,
  make: opt(50), model: opt(50), year: z.number().int().min(1980).max(new Date().getFullYear() + 1).optional(),
  chassisNo: opt(40), service: z.enum(GARAGE_SERVICES), vehicleType: z.preprocess((v) => (v === "" ? undefined : v), z.enum(VEHICLE_TYPES).optional()), issue: opt(500),
  date: optMatch(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"), time: optMatch(/^\d{2}:\d{2}$/, "Use HH:MM"),
  notes: opt(500),
});

export const bookingPatch = z.object({ status: z.enum(BOOKING_STATUS).optional(), notes: z.string().trim().max(500).optional() })
  .refine(atLeastOne, NEED_ONE);

export const orderCreate = z.object({
  items: z.array(z.object({ partId: objectId, qty: z.number().int().min(1).max(99) })).min(1).max(50),
  customerName: name, phone,
  delivery: z.enum(["pickup", "delivery"]), address: opt(300),
  payment: z.enum(PAYMENT_METHODS),
  // Normalised so the same reference typed in a different case or spacing is still recognised as a duplicate.
  paymentProof: z.string().trim().max(100).optional().transform((v) => v?.replace(/\s+/g, " ").toUpperCase() || undefined),
}).refine((o) => o.delivery !== "delivery" || !!o.address, { message: "Delivery address required", path: ["address"] });

export const orderPatch = z.object({ status: z.enum(ORDER_STATUS) });

export const chinaCreate = z.object({ partNo: opt(50), vehicle: opt(100), phone, notes: opt(1000) })
  .refine((c) => !!c.partNo || !!c.notes, { message: "A part number or description is required", path: ["partNo"] });

export const chinaPatch = z.object({ quote: usd.optional(), deposit: usd.optional(), status: z.enum(CHINA_STATUS).optional() })
  .refine(atLeastOne, NEED_ONE);

const partImage = z.string().max(500).refine(isOurImage, "Photo must be uploaded to our Cloudinary account");
const fit = z.object({
  make: z.string().trim().min(1).max(50), model: z.string().trim().min(1).max(50), vehicleType: z.enum(VEHICLE_TYPES).optional(),
  years: z.array(z.number().int().min(1950).max(2100)).max(60),
});
const partFields = {
  name: z.string().trim().min(1).max(100), category: z.preprocess((v) => (typeof v === "string" ? findCategory(v) ?? v : v), z.enum(PART_CATEGORIES)), partNo: z.string().trim().min(1).max(50),
  fits: z.array(fit).max(40), universal: z.boolean(),
  price: z.union([money, usd]), // shop parts: whole RWF (checked below); China parts: USD with cents
  stock: z.number().int().min(0).max(100_000),
  source: z.enum(SOURCES), leadTimeWeeks: z.number().int().min(0).max(104),
};
const partCreateBase = z.object({
  ...partFields, fits: partFields.fits.default([]), universal: partFields.universal.default(false),
  stock: partFields.stock.default(0), source: partFields.source.default("shop"),
  leadTimeWeeks: partFields.leadTimeWeeks.optional(), imageUrl: partImage.optional(),
});
const needsCar = { message: "Add at least one car this part fits, or mark it as fitting all cars", path: ["fits"] };
export const partCreate = partCreateBase.refine((p) => p.universal || p.fits.length > 0, needsCar)
  .refine((p) => p.source === "china" || Number.isInteger(p.price), { message: "Shop prices are whole RWF", path: ["price"] });
// "" on update means: remove the photo. `addStock` adds to the current stock (safe when orders arrive at the same time).
export const partPatch = z.object({ ...partFields, imageUrl: z.union([z.literal(""), partImage]), addStock: z.number().int().min(1).max(100_000) })
  .partial().refine(atLeastOne, NEED_ONE).refine((p) => p.stock === undefined || p.addStock === undefined, { message: "Send either stock or addStock, not both", path: ["addStock"] })
  .refine((p) => p.price === undefined || p.source === "china" || p.source === undefined || Number.isInteger(p.price), { message: "Shop prices are whole RWF", path: ["price"] });
/** What a marketplace seller may set: their parts are always shop parts (no China lead time). */
export const sellerPartCreate = partCreateBase.omit({ source: true, leadTimeWeeks: true }).extend({ price: money }).refine((p) => p.universal || p.fits.length > 0, needsCar);
export const sellerPartPatch = z.object({ ...partFields, price: money, imageUrl: z.union([z.literal(""), partImage]), addStock: z.number().int().min(1).max(100_000) })
  .omit({ source: true, leadTimeWeeks: true }).partial().refine(atLeastOne, NEED_ONE)
  .refine((p) => p.stock === undefined || p.addStock === undefined, { message: "Send either stock or addStock, not both", path: ["addStock"] });

export const SELLER_STATUS = ["pending", "approved", "suspended"] as const;
const payoutMethod = z.enum(["mtn_momo", "airtel_money"]);
export const sellerApply = z.object({ businessName: name, phone, payoutMethod, payoutNumber: phone });
/** A seller changes where the company sends their money. */
export const payoutPatch = z.object({ payoutMethod, payoutNumber: phone });
export const sellerPatch = z.object({
  status: z.enum(SELLER_STATUS).optional(), businessName: name.optional(),
}).refine(atLeastOne, NEED_ONE);
export const fulfilPatch = z.object({ fulfilment: z.enum(["ready", "handed_over"]) });
export const payoutBody = z.object({ reference: opt(100) });
export const confirmBody = z.object({ phone });
export const claimBody = z.object({ kind: z.enum(["order", "china", "car"]), number: z.string().trim().min(3).max(30), phone });
export const referenceBody = z.object({ payment: z.enum(PAYMENT_METHODS), paymentProof: z.string().trim().min(3).max(100) });
export const disputeNote = z.object({ note: z.string().trim().min(3).max(500) });
export const disputeBody = z.object({ phone, note: z.string().trim().min(3).max(500) });

const password = z.string().min(MIN_STAFF_PASSWORD, "Use at least 8 characters").max(100);
const staffRoles = z.array(z.enum(ASSIGNABLE_ROLES)).min(1);
export const staffCreate = z.object({ fullName: name, phone, roles: staffRoles, password });
export const staffPatch = z.object({ password: password.optional(), active: z.boolean().optional(), roles: staffRoles.optional() }).refine(atLeastOne, NEED_ONE);
export const staffPassword = z.object({ password });

const text50 = z.string().max(50).optional();
export const partsQuery = z.object({ source: z.enum(SOURCES).optional(), make: text50, model: text50, category: text50 });
