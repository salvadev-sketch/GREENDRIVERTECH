import test from "node:test";
import assert from "node:assert/strict";
import { activities, association, leaders } from "./association";

test("six activities, each with text", () => {
  assert.equal(activities.length, 6);
  for (const a of activities) assert.ok(a.title && a.text);
});

test("leaders: 8 people, names and roles only, no phone numbers", () => {
  assert.equal(leaders.length, 8);
  for (const l of leaders) {
    assert.ok(l.name && l.role);
    assert.ok(!/\d{6,}/.test(JSON.stringify(l)), `phone number in ${l.name}`);
  }
});

test("official association name", () => {
  assert.equal(association.name, "GREEN DRIVE TECH NETWORK ASSOCIATION");
});

test("hours and the members statement; no school name, no academy", async () => {
  const { membersStatement } = await import("./association");
  assert.equal(association.openingHours, "Every day, 8:30 AM to 9:00 PM");
  assert.ok(/RTB/.test(membersStatement));
  assert.ok(!/auto safe|academy/i.test(membersStatement));
  assert.ok(!activities.some((a) => /training/i.test(a.title)));
});
