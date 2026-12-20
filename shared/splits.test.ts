import assert from "node:assert/strict";
import { test } from "node:test";
import { computeSplits } from "./splits.js";

const item = (price: number, qty: number, sellerId?: string, source: "shop" | "china" = "shop") => ({ price, qty, source, sellerId, sellerName: sellerId ? `Seller ${sellerId}` : undefined });

test("company parts and China parts create no split", () => {
  assert.deepEqual(computeSplits([item(1000, 2), item(5000, 1, "a", "china")], 10), []);
});

test("each seller gets one split with commission and net adding up to the sale", () => {
  const s = computeSplits([item(10000, 2, "a"), item(3333, 1, "a"), item(7000, 1, "b"), item(500, 4)], 10);
  assert.equal(s.length, 2);
  const a = s.find((x) => x.sellerId === "a")!;
  assert.equal(a.gross, 23333);
  assert.equal(a.commission, 2333);
  assert.equal(a.net, 21000);
  assert.equal(a.commission + a.net, a.gross);
  assert.equal(a.fulfilment, "pending");
  assert.equal(a.payout, "unpaid");
  assert.equal(s.find((x) => x.sellerId === "b")!.net, 6300);
});

test("a seller's own commission overrides the default and is kept between 0 and 100", () => {
  const s = computeSplits([item(1000, 1, "a"), item(1000, 1, "b"), item(1000, 1, "c")], 10, { a: 0, b: 250 });
  assert.equal(s.find((x) => x.sellerId === "a")!.commission, 0);
  assert.equal(s.find((x) => x.sellerId === "b")!.net, 0);
  assert.equal(s.find((x) => x.sellerId === "c")!.commissionPercent, 10);
});
