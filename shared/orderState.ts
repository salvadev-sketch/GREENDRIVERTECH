import type { Split } from "./types.js";

/** The five steps of the money flow for one seller's part of an order, plus two side states. */
export type SplitState = "awaiting_payment" | "paid" | "handed_over" | "customer_confirmed" | "paid_out" | "disputed" | "cancelled";

export const SPLIT_STATE_LABEL: Record<SplitState, string> = {
  awaiting_payment: "Awaiting payment", paid: "Paid", handed_over: "Handed over", customer_confirmed: "Customer confirmed",
  paid_out: "Paid out", disputed: "Problem reported", cancelled: "Cancelled",
};

type Date_ = Date | string | null | undefined;
export interface SplitLike { fulfilment: Split["fulfilment"]; payout: Split["payout"]; handedOverAt?: Date_; confirmedAt?: Date_; disputedAt?: Date_ }
type OrderStatus = "pending" | "paid" | "done" | "cancelled" | string | null | undefined;

const isPaid = (o: OrderStatus) => o === "paid" || o === "done";

export function splitState(orderStatus: OrderStatus, s: SplitLike): SplitState {
  if (orderStatus === "cancelled") return "cancelled";
  if (s.payout === "paid") return "paid_out";
  if (!isPaid(orderStatus)) return "awaiting_payment";
  if (s.fulfilment !== "handed_over") return "paid";
  if (s.confirmedAt) return "customer_confirmed";
  return s.disputedAt ? "disputed" : "handed_over";
}

/** A seller can be paid only for an order the company has been paid for, the seller handed over and the customer confirmed, with no open problem. */
export const canPayOut = (orderStatus: OrderStatus, s: SplitLike) => splitState(orderStatus, s) === "customer_confirmed";

/** The customer can confirm (or report a problem) once the seller handed over and nothing has been decided yet. */
export const canCustomerConfirm = (orderStatus: OrderStatus, s: SplitLike) => splitState(orderStatus, s) === "handed_over";

/** Staff may confirm on the customer's behalf, also to close a reported problem. */
export const canStaffConfirm = (orderStatus: OrderStatus, s: SplitLike) => {
  const st = splitState(orderStatus, s);
  return st === "handed_over" || st === "disputed";
};

/** True when `days` (0 = switched off) have passed since handover with no confirmation and no reported problem. */
export function autoConfirmDue(orderStatus: OrderStatus, s: SplitLike, now: Date, days: number): boolean {
  if (!(days > 0) || splitState(orderStatus, s) !== "handed_over" || !s.handedOverAt) return false;
  return now.getTime() - new Date(s.handedOverAt).getTime() >= days * 86_400_000;
}

/** What a customer can do with an order, from the state of each seller's part (no seller names or amounts). */
export function orderFlags(orderStatus: OrderStatus, splits: SplitLike[], disputesEnabled: boolean) {
  const states = splits.map((s) => splitState(orderStatus, s));
  return {
    canConfirm: states.includes("handed_over"),
    canReportProblem: disputesEnabled && states.includes("handed_over"),
    problemReported: states.includes("disputed"),
    confirmed: states.length > 0 && states.every((p) => p === "customer_confirmed" || p === "paid_out"),
  };
}

export const CUSTOMER_STEPS = ["Order received", "Paid", "Handed over", "Received"] as const;

/** Which of the four customer-facing steps an order is at (0 to 3), or "cancelled". */
export function customerStage(status: OrderStatus, f: { canConfirm?: boolean; problemReported?: boolean; confirmed?: boolean }): number | "cancelled" {
  if (status === "cancelled") return "cancelled";
  if (f.confirmed || status === "done") return 3;
  if (f.canConfirm || f.problemReported) return 2;
  return isPaid(status) ? 1 : 0;
}

/** The only status changes staff may make. Done and cancelled orders are final. */
const ORDER_STEPS: Record<string, string[]> = { pending: ["paid", "cancelled"], paid: ["done", "cancelled"] };
export const canMoveOrder = (from: string, to: string) => ORDER_STEPS[from]?.includes(to) ?? false;
