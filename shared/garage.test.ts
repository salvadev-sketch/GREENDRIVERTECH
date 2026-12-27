import test from "node:test";
import assert from "node:assert/strict";
import { GARAGE_SERVICES, isGarageService, needsVehicle } from "./garage.js";

test("seven services, no petrol, no training or academy", () => {
  assert.equal(GARAGE_SERVICES.length, 7);
  assert.ok(GARAGE_SERVICES.every((s) => !/petrol|training|academy|school/i.test(s)));
});
test("car paint and AC are offered", () => {
  assert.equal(isGarageService("Car paint & body"), true);
  assert.equal(isGarageService("AC"), true);
});
test("only consulting does not need a vehicle", () => {
  assert.equal(needsVehicle("Consulting"), false);
  assert.equal(needsVehicle("AC"), true);
  assert.equal(needsVehicle("BEV service"), true);
});
test("unknown service is rejected", () => {
  assert.equal(isGarageService("Diagnostics"), true);
  assert.equal(isGarageService("Training"), false);
  assert.equal(isGarageService("Car wash"), false);
});
