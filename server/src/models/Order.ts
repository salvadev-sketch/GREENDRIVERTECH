import { PAYMENT_METHODS } from "../../../shared/payments.js";
import { Schema, model } from "mongoose";

export const Order = model("Order", new Schema({
  orderNo: { type: String, required: true, unique: true },
  items: [{ partId: String, name: String, qty: Number, price: Number, source: String, sellerId: String, sellerName: String }],
  splits: [{
    _id: false, sellerId: { type: String, index: true }, sellerName: String,
    gross: Number, commissionPercent: Number, commission: Number, net: Number,
    fulfilment: { type: String, enum: ["pending", "ready", "handed_over"], default: "pending" },
    payout: { type: String, enum: ["unpaid", "paid"], default: "unpaid" }, paidOutAt: Date,
    handedOverAt: Date, confirmedAt: Date, confirmedBy: { type: String, enum: ["customer", "staff", "auto"] }, disputedAt: Date, disputeNote: String,
  }],
  customerName: String, phone: String, customerUid: { type: String, index: true }, // customerUid: set when a signed-in customer ordered or later linked the order
  delivery: { type: String, enum: ["pickup", "delivery"] }, address: String,
  payment: { type: String, enum: [...PAYMENT_METHODS] }, paymentProof: String,
  subtotal: Number, chinaSubtotalUsd: Number, depositUsd: Number, deliveryFee: Number, total: Number, // subtotal, deliveryFee, total: RWF. chinaSubtotalUsd, depositUsd: USD
  status: { type: String, enum: ["pending", "paid", "done", "cancelled"], default: "pending" },
  paidAt: Date, confirmedBy: String,
}, { timestamps: true }));
