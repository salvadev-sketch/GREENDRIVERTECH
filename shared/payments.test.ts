import assert from "node:assert/strict";
import { test } from "node:test";
import { amountToSend, PAYMENT_LABEL, PAYMENT_METHODS, paymentInstructions } from "./payments.js";

const d = { momoNumber: "0780000001", momoName: "Green Drive Tech", airtelNumber: "0730000002", airtelName: "GDT Airtel", bkAccountName: "GDT", bkAccountNumber: "000-111" };

test("three methods, no Lumicash", () => {
  assert.deepEqual([...PAYMENT_METHODS], ["mtn_momo", "airtel_money", "bk"]);
  assert.equal(PAYMENT_LABEL.bk, "Bank of Kigali (BK)");
});

test("instructions show the right number or account", () => {
  assert.deepEqual(paymentInstructions("mtn_momo", d), ["Number: 0780000001", "Name: Green Drive Tech"]);
  assert.deepEqual(paymentInstructions("airtel_money", d), ["Number: 0730000002", "Name: GDT Airtel"]);
  assert.deepEqual(paymentInstructions("bk", d), ["Account name: GDT", "Account number: 000-111"]);
});

test("amount to send: RWF only", () => {
  assert.equal(amountToSend({ dueNowRwf: 93000, dueNowUsd: 0 }, 0), "93,000 RWF");
});

test("amount to send with a China deposit and a rate: one RWF amount", () => {
  assert.equal(amountToSend({ dueNowRwf: 93000, dueNowUsd: 175 }, 1400), "338,000 RWF (includes the $175.00 deposit at 1 USD = 1,400 RWF)");
});

test("amount to send with a China deposit and no rate: dollar amount, company confirms RWF", () => {
  assert.equal(amountToSend({ dueNowRwf: 93000, dueNowUsd: 175 }, 0), "93,000 RWF plus the $175.00 deposit (we confirm the amount in RWF)");
  assert.equal(amountToSend({ dueNowRwf: 0, dueNowUsd: 175 }, 0), "the $175.00 deposit (we confirm the amount in RWF)");
});
