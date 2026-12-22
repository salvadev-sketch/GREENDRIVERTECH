import assert from "node:assert/strict";
import { test } from "node:test";
import { currencyOf, formatMoney, formatRwf, formatUsd, roundUsd } from "./money.js";

test("RWF is whole francs with thousands separators", () => {
  assert.equal(formatRwf(45000), "45,000 RWF");
  assert.equal(formatRwf(0), "0 RWF");
  assert.equal(formatRwf(1234.6), "1,235 RWF");
});

test("USD shows a dollar sign and two decimals", () => {
  assert.equal(formatUsd(350), "$350.00");
  assert.equal(formatUsd(0.5), "$0.50");
  assert.equal(formatUsd(1234.567), "$1,234.57");
});

test("shop parts are RWF, China parts are USD", () => {
  assert.equal(currencyOf("shop"), "RWF");
  assert.equal(currencyOf("china"), "USD");
  assert.equal(formatMoney(100, currencyOf("china")), "$100.00");
  assert.equal(formatMoney(100, currencyOf("shop")), "100 RWF");
});

test("roundUsd rounds to cents", () => {
  assert.equal(roundUsd(0.1 + 0.2), 0.3);
  assert.equal(roundUsd(12.345), 12.35);
});

test("usdToRwf converts at the company rate, or says there is none", async () => {
  const { usdToRwf } = await import("./money.js");
  assert.equal(usdToRwf(175, 1400), 245000);
  assert.equal(usdToRwf(99.99, 1400.5), 140036);
  assert.equal(usdToRwf(175, 0), undefined);
});
