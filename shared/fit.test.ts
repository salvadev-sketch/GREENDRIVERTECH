import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogue, cleanFits, fitLabel, fitsCar, formatFits, formatYears, parseFits, parseYears, toFits , groupByMake } from "./fit.js";
import type { Part } from "./types.js";

const part = (p: Partial<Part>): Part =>
  ({ _id: "1", name: "x", category: "c", partNo: "p", fits: [], universal: false, price: 1, stock: 1, source: "shop", ...p });
const prius = { make: "Toyota", model: "Prius", years: [2010, 2011, 2012] };
const aqua = { make: "Toyota", model: "Aqua", years: [] };
const car = (make = "", model = "", year = "") => ({ make, model, year });

test("no car chosen shows everything", () => {
  assert.equal(fitsCar(part({ fits: [prius] }), car()), true);
});

test("a part fits each car in its list, not others", () => {
  const p = part({ fits: [prius, aqua] });
  assert.equal(fitsCar(p, car("Toyota", "Prius")), true);
  assert.equal(fitsCar(p, car("Toyota", "Aqua")), true);
  assert.equal(fitsCar(p, car("Toyota", "Corolla")), false);
  assert.equal(fitsCar(p, car("Honda", "Prius")), false);
});

test("year must match, but a fit with no years means all years", () => {
  const p = part({ fits: [prius, aqua] });
  assert.equal(fitsCar(p, car("Toyota", "Prius", "2011")), true);
  assert.equal(fitsCar(p, car("Toyota", "Prius", "2015")), false);
  assert.equal(fitsCar(p, car("Toyota", "Aqua", "2019")), true);
});

test("make only matches any model of that make", () => {
  assert.equal(fitsCar(part({ fits: [prius] }), car("Toyota")), true);
  assert.equal(fitsCar(part({ fits: [prius] }), car("Nissan")), false);
});

test("universal parts fit every car", () => {
  assert.equal(fitsCar(part({ universal: true }), car("Nissan", "Leaf", "2015")), true);
});

test("labels", () => {
  assert.equal(fitLabel(part({ universal: true })), "All cars");
  assert.equal(fitLabel(part({ fits: [prius, aqua] })), "Toyota Prius, Toyota Aqua");
  assert.equal(fitLabel(part({ fits: [prius, aqua, { make: "Honda", model: "Fit", years: [] }] })), "Toyota Prius, Toyota Aqua +1 more");
  assert.equal(fitLabel(part({})), "Ask us");
});

test("years: ranges parse and format back", () => {
  assert.deepEqual(parseYears("2010-2012, 2015"), [2010, 2011, 2012, 2015]);
  assert.equal(parseYears("20x0"), null);
  assert.equal(parseYears("2012-2010"), null);
  assert.deepEqual(parseYears(""), []);
  assert.equal(formatYears([2015, 2010, 2011, 2012]), "2010-2012, 2015");
});

test("text box: one car per line, round trip", () => {
  const { fits, error } = parseFits("Toyota | Prius | 2010-2012\nLand Cruiser Prado");
  assert.match(error ?? "", /Line 2/);
  assert.deepEqual(fits, []);
  const ok = parseFits("Toyota | Prius | 2010-2012\n\nToyota | Land Cruiser | ");
  assert.equal(ok.error, undefined);
  assert.deepEqual(ok.fits, [prius, { make: "Toyota", model: "Land Cruiser", years: [] }]);
  assert.equal(formatFits(ok.fits), "Toyota | Prius | 2010-2012\nToyota | Land Cruiser");
  assert.match(parseFits("Toyota | Prius | soon").error ?? "", /Line 1/);
});

test("old one-car parts still work", () => {
  assert.deepEqual(toFits({ make: "Honda", model: "Fit", years: [2012] }), [{ make: "Honda", model: "Fit", years: [2012] }]);
  assert.deepEqual(toFits({}), []);
  assert.deepEqual(toFits({ fits: [prius], make: "Old" }), [prius]);
});

test("catalogue merges years per car", () => {
  const cars = catalogue([part({ fits: [prius] }), part({ fits: [{ ...prius, years: [2013] }, aqua] })]);
  assert.deepEqual(cars.map((c) => `${c.model}:${c.years.join(",")}`), ["Aqua:", "Prius:2010,2011,2012,2013"]);
});

test("request bodies are cleaned", () => {
  assert.deepEqual(cleanFits([{ make: " Toyota ", model: "Prius", years: ["2011", 2011, "abc", 1800] }, { make: "", model: "x" }, null, 5]),
    [{ make: "Toyota", model: "Prius", years: [2011] }]);
  assert.deepEqual(cleanFits("nope"), []);
});

test("vehicle type filters, and a fit without a type shows under both", () => {
  const p = part({ fits: [{ ...prius, vehicleType: "HEV" }] });
  assert.equal(fitsCar(p, { ...car(), vehicleType: "BEV" }), false);
  assert.equal(fitsCar(p, { ...car("Toyota", "Prius"), vehicleType: "HEV" }), true);
  assert.equal(fitsCar(part({ fits: [prius] }), { ...car(), vehicleType: "BEV" }), true);
});

test("groups parts by make, with universal parts last", () => {
  const fit = (make: string, model: string) => ({ make, model, years: [] });
  const parts = [
    { id: 1, universal: true, fits: [] },
    { id: 2, universal: false, fits: [fit("Toyota", "Prius"), fit("Kia", "Niro")] },
    { id: 3, universal: false, fits: [fit("Toyota", "Aqua")] },
  ];
  const groups = groupByMake(parts);
  assert.deepEqual(groups.map((g) => g.make), ["Kia", "Toyota", "All cars"]);
  assert.deepEqual(groups[1].items.map((p) => p.id), [3, 2]);
  assert.deepEqual(groupByMake(parts, "Kia").map((g) => g.make), ["Kia", "All cars"]);
});
