import assert from "node:assert/strict";
import { test } from "node:test";
import { partUpdate, toPart } from "./partEdit.js";
import { sellerEarnings, sellerOrderView } from "./sellerOrders.js";

const split = (sellerId: string, net: number, fulfilment: string, payout = "unpaid") => ({ sellerId, gross: net, commissionPercent: 0, commission: 0, net, fulfilment, payout });
const order = (status: string, splits: ReturnType<typeof split>[]) => ({
  _id: "o1", orderNo: "GG-1", status, customerName: "Ange", phone: "+25779000000", delivery: "pickup", address: null,
  items: [{ partId: "p1", name: "Pads", qty: 1, price: 100, sellerId: "a" }, { partId: "p2", name: "Oil", qty: 2, price: 50, sellerId: "b" }],
  splits,
}) as unknown as Parameters<typeof sellerOrderView>[0];

test("a seller sees only their own items, never another seller's", () => {
  const v = sellerOrderView(order("paid", [split("a", 90, "pending"), split("b", 80, "pending")]), "a");
  assert.deepEqual(v.items.map((i) => i.name), ["Pads"]);
  assert.equal(v.split?.net, 90);
});

test("customer details stay hidden until the order is paid", () => {
  assert.equal(sellerOrderView(order("pending", [split("a", 90, "pending")]), "a").customer, undefined);
  assert.equal(sellerOrderView(order("paid", [split("a", 90, "pending")]), "a").customer?.phone, "+25779000000");
});

test("earnings: each money step is kept apart, and a seller is owed only after the customer confirmed", () => {
  const confirmed = { confirmedAt: "2026-12-02T10:00:00Z" };
  const e = sellerEarnings([
    order("paid", [split("a", 100, "pending")]),
    order("paid", [split("a", 50, "ready")]),
    order("paid", [split("a", 200, "handed_over")]),
    order("paid", [{ ...split("a", 30, "handed_over"), disputedAt: "2026-12-02T10:00:00Z" } as never]),
    order("paid", [{ ...split("a", 300, "handed_over"), ...confirmed } as never]),
    order("done", [{ ...split("a", 400, "handed_over", "paid"), ...confirmed } as never]),
    order("pending", [split("a", 7, "pending")]),
    order("paid", [split("b", 999, "handed_over")]),
  ], "a");
  assert.deepEqual(e, { waiting: 150, awaitingConfirmation: 230, owed: 300, paidOut: 400, sales: 1087, commission: 0, net: 1087 });
});

test("the owner can hide customer details from sellers even after payment", () => {
  assert.equal(sellerOrderView(order("paid", [split("a", 90, "pending")]), "a", false).customer, undefined);
  assert.equal(sellerOrderView(order("paid", [split("a", 90, "pending")]), "a", true)?.customer?.name, "Ange");
});

test("addStock becomes an increment and never an overwrite of stock", () => {
  const u = partUpdate({ addStock: 5, price: 100 });
  assert.deepEqual(u.$inc, { stock: 5 });
  assert.equal(u.price, 100);
  assert.equal("stock" in u, false);
});

test("an empty photo means remove it; unset fields are not written", () => {
  const u = partUpdate({ imageUrl: "", name: undefined });
  assert.deepEqual(u.$unset, { imageUrl: 1 });
  assert.equal("name" in u, false);
});

test("an old single-car part is shown with a fits list, and internal fields are not sent", () => {
  const p = toPart({ toObject: () => ({ _id: "x", name: "Pads", make: "Toyota", model: "Prius", years: [2010], hidden: false, __v: 0 }) });
  assert.deepEqual(p.fits, [{ make: "Toyota", model: "Prius", years: [2010] }]);
  assert.equal(p.universal, false);
  assert.equal("hidden" in p, false);
  assert.equal("make" in p, false);
});

test("earnings: sales = commission + net, and only the seller's own share counts", () => {
  const withCommission = (sellerId: string, gross: number, commission: number) => ({ ...split(sellerId, gross - commission, "pending"), gross, commission });
  const e = sellerEarnings([order("paid", [withCommission("a", 45000, 4500)]), order("done", [withCommission("a", 18000, 1800), withCommission("b", 99999, 9999)])], "a");
  assert.deepEqual([e.sales, e.commission, e.net], [63000, 6300, 56700]);
  assert.equal(e.sales, e.commission + e.net);
});
