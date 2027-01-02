import { Schema, model } from "mongoose";
import { STAFF_ROLES } from "../../../shared/staff.js";

/** A staff account made by the owner. The password lives only in Firebase. */
export const Staff = model("Staff", new Schema({
  uid: { type: String, required: true, unique: true },
  staffId: { type: String, required: true, unique: true },
  fullName: { type: String, required: true }, phone: { type: String, required: true },
  role: { type: String, enum: [...STAFF_ROLES], required: true },
  roles: [{ type: String, enum: [...STAFF_ROLES] }], // all roles; `role` is the first of them
  active: { type: Boolean, default: true },
  cardNo: { type: String, unique: true, sparse: true }, // printed on the staff card; set the first time it is printed
}, { timestamps: true }));
