import "dotenv/config";
import mongoose from "mongoose";
import { Part } from "./models/index.js";

// SAMPLE DATA ONLY: replace names, part numbers and prices with real stock. Shop prices are RWF, China prices are USD.
const sample = [
  { name: "Front brake pads", category: "Brakes", partNo: "SAMPLE-001", fits: [{ make: "Toyota", model: "Prius", years: [2010, 2011, 2012, 2013] }], price: 45000, stock: 10, source: "shop" },
  { name: "Oil filter", category: "Filters & fluids", partNo: "SAMPLE-002", fits: [{ make: "Toyota", model: "Corolla", years: [2009, 2010, 2011] }, { make: "Toyota", model: "Auris", years: [2010, 2011] }], price: 12000, stock: 25, source: "shop" },
  { name: "Front shock absorber", category: "Suspension & steering", partNo: "SAMPLE-003", fits: [{ make: "Honda", model: "Fit", years: [2012, 2013, 2014] }], price: 85000, stock: 6, source: "shop" },
  { name: "Cabin air filter", category: "Filters & fluids", partNo: "SAMPLE-004", fits: [{ make: "Nissan", model: "Leaf", years: [2014, 2015, 2016] }], price: 18000, stock: 12, source: "shop" },
  { name: "Hybrid battery module", category: "Hybrid & EV battery", partNo: "SAMPLE-005", fits: [{ make: "Toyota", model: "Prius", years: [2010, 2011, 2012, 2013] }], price: 250, stock: 0, source: "china", leadTimeWeeks: 4 },
  { name: "Inverter coolant pump", category: "AC & cooling", partNo: "SAMPLE-006", fits: [{ make: "Toyota", model: "Prius", years: [2010, 2011, 2012] }], price: 90, stock: 0, source: "china", leadTimeWeeks: 3 },
  { name: "Engine oil 5W-30 (4 L)", category: "Filters & fluids", partNo: "SAMPLE-008", fits: [], universal: true, price: 38000, stock: 30, source: "shop" },
  { name: "Charging port assembly", category: "Electrical & sensors", partNo: "SAMPLE-007", fits: [{ make: "Nissan", model: "Leaf", years: [2014, 2015, 2016] }], price: 100, stock: 0, source: "china", leadTimeWeeks: 4 },
];

await mongoose.connect(process.env.MONGODB_URI as string);
await Part.deleteMany({ partNo: /^SAMPLE-/ });
await Part.insertMany(sample);
console.log(`Seeded ${sample.length} sample parts`);
await mongoose.disconnect();
