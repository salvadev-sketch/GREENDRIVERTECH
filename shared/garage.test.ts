import test from "node:test";
import assert from "node:assert/strict";
import { GARAGE_SERVICES, isGarageService, needsVehicle } from "./garage.js";

test("six services, no petrol", () => {
  assert.equal(GARAGE_SERVICES.length, 6);
  assert.ok(GARAGE_SERVICES.every((s) => !/petrol/i.test(s)));
});
test("consulting and training do not need a vehicle", () => {
  assert.equal(needsVehicle("Consulting"), false);
  assert.equal(needsVehicle("Training"), false);
  assert.equal(needsVehicle("BEV service"), true);
});
test("unknown service is rejected", () => {
  assert.equal(isGarageService("Diagnostics"), true);
  assert.equal(isGarageService("Car wash"), false);
});
