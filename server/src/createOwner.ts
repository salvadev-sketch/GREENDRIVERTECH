import "dotenv/config";
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import { createStaff } from "./services/staff.js";

// Usage: npm run create-owner -- "Full name" "+2507XXXXXXXX"  (needs MONGODB_URI and Firebase credentials in .env)
const [fullName, phone] = process.argv.slice(2);
if (!fullName || !phone || !process.env.MONGODB_URI) {
  console.error('Usage: npm run create-owner -- "Full name" "phone"   (MONGODB_URI must be set)');
  process.exit(1);
}
await mongoose.connect(process.env.MONGODB_URI);
const password = randomBytes(9).toString("base64url");
const s = await createStaff({ fullName, phone, role: "owner", password });
console.log(`Staff ID: ${s.staffId}\nTemporary password: ${password}\nChange it at first sign-in. Do not share this output.`);
await mongoose.disconnect();
