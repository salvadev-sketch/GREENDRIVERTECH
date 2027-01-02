import { Schema, model } from "mongoose";
import { STAFF_ROLES } from "../../../shared/staff.js";

/** A staff account made by the owner. The password lives only in Firebase. */
export const Staff = model("Staff", new Schema({
  uid: { type: String, required: true, unique: true },
  staffId: { type: String, required: true, unique: true },
  fullName: { type: String, required: true }, phone: { type: String, required: true },
  role: { type: String, enum: [...STAFF_ROLES], required: true },
  active: { type: Boolean, default: true },
}, { timestamps: true }));
