import assert from "node:assert/strict";
import { test } from "node:test";
import { canMoveOrder } from "../../../shared/orderState.js";

test("orders move only pending, paid, done, or to cancelled before done", () => {
  assert.ok(canMoveOrder("pending", "paid") && canMoveOrder("paid", "done") && canMoveOrder("paid", "cancelled"));
  for (const [a, b] of [["pending", "done"], ["paid", "pending"], ["done", "pending"], ["done", "cancelled"], ["cancelled", "paid"]]) assert.equal(canMoveOrder(a, b), false, `${a} -> ${b}`);
});
