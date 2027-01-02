import test from "node:test";
import assert from "node:assert/strict";
import { formatStaffId, parseStaffId, staffEmail, newCardNo, CARD_NO } from "./staff.js";

test("Staff ID is read the same way however it is typed", () => {
  for (const s of ["GD-001", "gd-001", "GD001", " gd-1 "]) assert.equal(parseStaffId(s), "GD-001");
  assert.equal(formatStaffId(1234), "GD-1234");
});

test("other text is not a Staff ID", () => {
  for (const s of ["", "GD-", "GD-000", "001", "a@b.com", "GD-1x"]) assert.equal(parseStaffId(s), null);
});

test("each Staff ID has one sign-in address", () => assert.equal(staffEmail("GD-007"), "gd-007@staff.greendrivetech.invalid"));

test("card numbers have the printed format and never look like a Staff ID", () => {
  const first = newCardNo(() => 0);
  const last = newCardNo((n) => n - 1);
  assert.equal(first, "GDC-AAAA-AAAA");
  assert.equal(last, "GDC-9999-9999");
  assert.match(first, CARD_NO);
  assert.equal(parseStaffId(first), null);
  assert.doesNotMatch("GDC-O0I1-AAAA", CARD_NO);
});
