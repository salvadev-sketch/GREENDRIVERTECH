import { Schema, model } from "mongoose";

/** A marketplace seller. `uid` is the Firebase account; the role claim "seller" is only given once the owner approves. */
export const Seller = model("Seller", new Schema({
  uid: { type: String, required: true, unique: true },
  email: String, businessName: { type: String, required: true }, phone: String,
  // Where the company sends the seller's money (MTN MoMo or Airtel Money). Falls back to `phone` until the seller sets it.
  payoutMethod: { type: String, enum: ["mtn_momo", "airtel_money"] }, payoutNumber: String,
  status: { type: String, enum: ["pending", "approved", "suspended"], default: "pending" },
  commissionPercent: Number,
}, { timestamps: true }));

/** A record of money the company paid out to a seller. */
export const Payout = model("Payout", new Schema({
  sellerId: { type: String, index: true }, amount: Number, orders: [String], reference: String, paidBy: String,
}, { timestamps: true }));
