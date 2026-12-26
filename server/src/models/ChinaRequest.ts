import { Schema, model } from "mongoose";

export const ChinaRequest = model("ChinaRequest", new Schema({
  requestNo: { type: String, required: true, unique: true },
  partNo: String, photoUrl: String, vehicle: String, notes: String, phone: { type: String, required: true }, customerUid: { type: String, index: true },
  quote: Number, deposit: Number, // both in USD
  status: { type: String, enum: ["requested", "quoted", "ordered", "shipped", "arrived", "ready"], default: "requested" },
}, { timestamps: true }));
