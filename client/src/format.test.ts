import assert from "node:assert/strict";
import { test } from "node:test";
import { dueNowText, partPrice } from "./format";

test("part prices: shop in RWF, China in USD", () => {
  assert.equal(partPrice({ price: 45000, source: "shop" }), "45,000 RWF");
  assert.equal(partPrice({ price: 250, source: "china" }), "$250.00");
});

test("total due now shows each currency only when it applies", () => {
  assert.equal(dueNowText({ dueNowRwf: 93000, dueNowUsd: 0 }), "93,000 RWF");
  assert.equal(dueNowText({ dueNowRwf: 93000, dueNowUsd: 175 }), "93,000 RWF + $175.00");
  assert.equal(dueNowText({ dueNowRwf: 0, dueNowUsd: 175 }), "$175.00");
  assert.equal(dueNowText({ dueNowRwf: 0, dueNowUsd: 0 }), "0 RWF");
});
