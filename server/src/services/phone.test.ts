import assert from "node:assert/strict";
import { test } from "node:test";
import { toE164 } from "./phone.js";

test("Rwanda numbers are normalised to +250", () => {
  assert.equal(toE164("0788 433 076", "250"), "+250788433076");
  assert.equal(toE164("788433076", "250"), "+250788433076");
  assert.equal(toE164("+250 788 433 076", "250"), "+250788433076");
  assert.equal(toE164("00250788433076", "250"), "+250788433076");
});

test("unusable numbers give null", () => {
  assert.equal(toE164("123", "250"), null);
});
