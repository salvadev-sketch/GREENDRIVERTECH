import assert from "node:assert/strict";
import { test } from "node:test";
import { computeSplits } from "./splits.js";

const item = (price: number, qty: number, sellerId?: string, source: "shop" | "china" = "shop") => ({ price, qty, source, sellerId, sellerName: sellerId ? `Seller ${sellerId}` : undefined });

test("company parts and China parts create no split", () => {
  assert.deepEqual(computeSplits([item(1000, 2), item(5000, 1, "a", "china")]), []);
});

test("each seller gets one split for the full price of their parts", () => {
  const s = computeSplits([item(10000, 2, "a"), item(3333, 1, "a"), item(7000, 1, "b"), item(500, 4)]);
  assert.equal(s.length, 2);
  const a = s.find((x) => x.sellerId === "a")!;
  assert.equal(a.net, 23333);
  assert.equal(a.fulfilment, "pending");
  assert.equal(a.payout, "unpaid");
  assert.equal(s.find((x) => x.sellerId === "b")!.net, 7000);
});
