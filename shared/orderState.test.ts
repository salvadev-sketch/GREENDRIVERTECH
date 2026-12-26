import assert from "node:assert/strict";
import { test } from "node:test";
import { autoConfirmDue, customerStage, canCustomerConfirm, orderFlags, canPayOut, canStaffConfirm, splitState, type SplitLike } from "./orderState.js";
import { computeSplits } from "./splits.js";

const sp = (o: Partial<SplitLike> = {}): SplitLike => ({ fulfilment: "pending", payout: "unpaid", ...o });
const T0 = "2026-12-01T10:00:00Z";

test("the order goes through the five states in order", () => {
  assert.equal(splitState("pending", sp()), "awaiting_payment");
  assert.equal(splitState("paid", sp()), "paid");
  assert.equal(splitState("paid", sp({ fulfilment: "ready" })), "paid");
  assert.equal(splitState("paid", sp({ fulfilment: "handed_over", handedOverAt: T0 })), "handed_over");
  assert.equal(splitState("paid", sp({ fulfilment: "handed_over", confirmedAt: T0 })), "customer_confirmed");
  assert.equal(splitState("done", sp({ fulfilment: "handed_over", confirmedAt: T0, payout: "paid" })), "paid_out");
});

test("a seller is payable only after the customer confirmed", () => {
  assert.equal(canPayOut("paid", sp({ fulfilment: "handed_over" })), false, "handed over but not confirmed");
  assert.equal(canPayOut("paid", sp({ fulfilment: "ready", confirmedAt: T0 })), false, "confirmed before handover");
  assert.equal(canPayOut("pending", sp({ fulfilment: "handed_over", confirmedAt: T0 })), false, "company has no payment yet");
  assert.equal(canPayOut("cancelled", sp({ fulfilment: "handed_over", confirmedAt: T0 })), false);
  assert.equal(canPayOut("paid", sp({ fulfilment: "handed_over", confirmedAt: T0 })), true);
  assert.equal(canPayOut("done", sp({ fulfilment: "handed_over", confirmedAt: T0, payout: "paid" })), false, "never paid twice");
});

test("a reported problem blocks the payout until staff confirm", () => {
  const disputed = sp({ fulfilment: "handed_over", disputedAt: T0 });
  assert.equal(splitState("paid", disputed), "disputed");
  assert.equal(canPayOut("paid", disputed), false);
  assert.equal(canCustomerConfirm("paid", disputed), false);
  assert.equal(canStaffConfirm("paid", disputed), true);
});

test("who can confirm", () => {
  const handed = sp({ fulfilment: "handed_over", handedOverAt: T0 });
  assert.equal(canCustomerConfirm("paid", handed), true);
  assert.equal(canCustomerConfirm("paid", sp()), false, "not handed over yet");
  assert.equal(canCustomerConfirm("pending", handed), false, "not paid");
  assert.equal(canCustomerConfirm("paid", { ...handed, confirmedAt: T0 }), false, "already confirmed");
});

test("auto-confirm: off by default, and only after N days with no problem", () => {
  const handed = sp({ fulfilment: "handed_over", handedOverAt: T0 });
  const day = (n: number) => new Date(new Date(T0).getTime() + n * 86_400_000);
  assert.equal(autoConfirmDue("paid", handed, day(30), 0), false, "0 days means off");
  assert.equal(autoConfirmDue("paid", handed, day(6), 7), false);
  assert.equal(autoConfirmDue("paid", handed, day(7), 7), true);
  assert.equal(autoConfirmDue("paid", { ...handed, disputedAt: T0 }, day(30), 7), false, "a problem stops the timer");
  assert.equal(autoConfirmDue("paid", { ...handed, confirmedAt: T0 }, day(30), 7), false, "already confirmed");
  assert.equal(autoConfirmDue("paid", sp({ fulfilment: "handed_over" }), day(30), 7), false, "no handover time recorded");
});

test("commission and net are stored per seller and always add up to the sale", () => {
  const items = [
    { price: 45000, qty: 1, source: "shop" as const, sellerId: "a", sellerName: "A" },
    { price: 333, qty: 3, source: "shop" as const, sellerId: "b", sellerName: "B" },
    { price: 250, qty: 1, source: "china" as const },
    { price: 9000, qty: 1, source: "shop" as const },
  ];
  const s = computeSplits(items, 10, { b: 15 });
  assert.equal(s.length, 2, "china and company parts have no seller split");
  const a = s.find((x) => x.sellerId === "a")!;
  assert.deepEqual([a.gross, a.commissionPercent, a.commission, a.net], [45000, 10, 4500, 40500]);
  const b = s.find((x) => x.sellerId === "b")!;
  assert.deepEqual([b.gross, b.commissionPercent, b.commission, b.net], [999, 15, 150, 849]);
  for (const x of s) { assert.equal(x.commission + x.net, x.gross); assert.equal(x.payout, "unpaid"); }
});

test("what the customer can do with an order", () => {
  const handed = sp({ fulfilment: "handed_over" });
  assert.deepEqual(orderFlags("paid", [handed], true), { canConfirm: true, canReportProblem: true, problemReported: false, confirmed: false });
  assert.equal(orderFlags("paid", [handed], false).canReportProblem, false, "problems are off by default");
  assert.equal(orderFlags("paid", [{ ...handed, confirmedAt: T0 }], true).confirmed, true);
  assert.equal(orderFlags("paid", [{ ...handed, confirmedAt: T0 }, sp()], true).confirmed, false, "one seller has not handed over");
  assert.equal(orderFlags("paid", [{ ...handed, disputedAt: T0 }], true).problemReported, true);
  assert.equal(orderFlags("paid", [], true).confirmed, false, "an order with no marketplace seller has nothing to confirm");
});

test("customer steps: received, paid, handed over, received", () => {
  assert.equal(customerStage("pending", {}), 0);
  assert.equal(customerStage("paid", {}), 1);
  assert.equal(customerStage("paid", { canConfirm: true }), 2);
  assert.equal(customerStage("paid", { problemReported: true }), 2);
  assert.equal(customerStage("paid", { confirmed: true }), 3);
  assert.equal(customerStage("done", {}), 3, "an order made only of company parts is complete when staff close it");
  assert.equal(customerStage("cancelled", { canConfirm: true }), "cancelled");
});
