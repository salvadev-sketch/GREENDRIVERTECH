import assert from "node:assert/strict";
import { test } from "node:test";
import { DASHBOARD_ROLES, dashboardFor, rolesOf } from "../../../shared/roles.js";
import { ASSIGNABLE_ROLES } from "../../../shared/staff.js";

test("several roles are read, old single-role accounts still work, unknown roles are dropped", () => {
  assert.deepEqual(rolesOf({ role: "treasurer", roles: ["treasurer", "shop_staff", "boss"] }), ["treasurer", "shop_staff"]);
  assert.deepEqual(rolesOf({ role: "garage_staff" }), ["garage_staff"]);
  assert.deepEqual(rolesOf({}), []);
});

test("owner cannot be given from the website, and money roles do not open the shop", () => {
  assert.ok(!(ASSIGNABLE_ROLES as string[]).includes("owner"));
  assert.ok(!(DASHBOARD_ROLES.shop as readonly string[]).includes("treasurer"));
  assert.equal(dashboardFor(["treasurer", "shop_staff"]), "/dashboard");
});
