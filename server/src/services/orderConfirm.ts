import { Order } from "../models/index.js";
import { autoConfirmDue, canCustomerConfirm, canStaffConfirm, type SplitLike } from "../../../shared/orderState.js";
import type { Split } from "../../../shared/types.js";

type By = "customer" | "staff" | "auto";
const splitsOf = (o: { splits: unknown }) => o.splits as unknown as (Split & SplitLike)[];

/**
 * Marks every handed-over, unconfirmed part of an order as confirmed (all sellers at once: the customer confirms one order).
 * Each part flips in one conditional update, so confirming twice never changes anything. Staff and the timer may also
 * close a reported problem; the customer may not. Returns how many parts were confirmed.
 */
export async function confirmOrder(orderId: unknown, by: By): Promise<number> {
  const o = await Order.findById(orderId);
  if (!o) return 0;
  const allowed = by === "customer" ? canCustomerConfirm : canStaffConfirm;
  let n = 0;
  for (const s of splitsOf(o)) {
    if (!allowed(o.status, s)) continue;
    const done = await Order.updateOne(
      { _id: o._id, status: { $in: ["paid", "done"] }, splits: { $elemMatch: { sellerId: s.sellerId, fulfilment: "handed_over", payout: "unpaid", confirmedAt: { $exists: false } } } },
      { $set: { "splits.$[s].confirmedAt": new Date(), "splits.$[s].confirmedBy": by }, $unset: { "splits.$[s].disputedAt": 1, "splits.$[s].disputeNote": 1 } },
      { arrayFilters: [{ "s.sellerId": s.sellerId }] },
    );
    n += done.modifiedCount;
  }
  return n;
}

/** The customer reports a problem instead of confirming: the seller is not paid until staff settle it. */
export async function reportProblem(orderId: unknown, note: string): Promise<number> {
  const o = await Order.findById(orderId);
  if (!o) return 0;
  let n = 0;
  for (const s of splitsOf(o)) {
    if (!canCustomerConfirm(o.status, s)) continue;
    const done = await Order.updateOne(
      { _id: o._id, splits: { $elemMatch: { sellerId: s.sellerId, fulfilment: "handed_over", payout: "unpaid", confirmedAt: { $exists: false } } } },
      { $set: { "splits.$[s].disputedAt": new Date(), "splits.$[s].disputeNote": note } },
      { arrayFilters: [{ "s.sellerId": s.sellerId }] },
    );
    n += done.modifiedCount;
  }
  return n;
}

/** Confirms every order that has waited `days` since handover with no confirmation and no problem. 0 days = switched off. */
export async function autoConfirmAll(days: number, now = new Date()): Promise<number> {
  if (!(days > 0)) return 0;
  const cutoff = new Date(now.getTime() - days * 86_400_000);
  const due = await Order.find({ status: { $in: ["paid", "done"] }, splits: { $elemMatch: { fulfilment: "handed_over", payout: "unpaid", confirmedAt: { $exists: false }, disputedAt: { $exists: false }, handedOverAt: { $lte: cutoff } } } });
  let n = 0;
  for (const o of due) if (splitsOf(o).some((s) => autoConfirmDue(o.status, s, now, days))) n += await confirmOrder(o._id, "auto");
  return n;
}
