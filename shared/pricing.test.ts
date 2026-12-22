import assert from "node:assert/strict";
import { test } from "node:test";
import { computeTotals } from "./pricing.js";

test("shop parts and delivery are RWF; China deposit is USD and never mixed in", () => {
  const t = computeTotals(
    [{ price: 45000, qty: 2, source: "shop" }, { price: 350, qty: 1, source: "china" }],
    50, 3000, true,
  );
  assert.equal(t.shopSubtotalRwf, 90000);
  assert.equal(t.deliveryFeeRwf, 3000);
  assert.equal(t.dueNowRwf, 93000);
  assert.equal(t.chinaSubtotalUsd, 350);
  assert.equal(t.depositUsd, 175);
  assert.equal(t.dueNowUsd, 175);
});

test("USD deposit keeps cents and rounds to the cent", () => {
  const t = computeTotals([{ price: 99.99, qty: 1, source: "china" }], 33, 0, false);
  assert.equal(t.chinaSubtotalUsd, 99.99);
  assert.equal(t.depositUsd, 33); // 32.9967 -> 33.00
  assert.equal(t.dueNowRwf, 0);
});

test("no delivery fee when picking up; empty cart is zero in both currencies", () => {
  assert.equal(computeTotals([{ price: 1000, qty: 1, source: "shop" }], 50, 3000, false).dueNowRwf, 1000);
  const z = computeTotals([], 50, 3000, true);
  assert.equal(z.dueNowUsd, 0);
  assert.equal(z.dueNowRwf, 3000);
});
