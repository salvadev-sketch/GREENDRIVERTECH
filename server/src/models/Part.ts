import { Schema, model } from "mongoose";

export const Part = model("Part", new Schema({
  name: String, category: String, partNo: String,
  // A part can fit several cars. `make`, `model` and `years` are the old single-car fields: still read for parts saved before `fits` existed.
  fits: [{ _id: false, make: String, model: String, years: [Number], vehicleType: String }],
  universal: { type: Boolean, default: false },
  make: String, model: String, years: [Number],
  price: Number, stock: { type: Number, default: 0 },
  source: { type: String, enum: ["shop", "china"], default: "shop" }, leadTimeWeeks: Number, imageUrl: String,
  // Marketplace: set when a seller owns the part. `hidden` is true while that seller is not approved.
  sellerId: { type: String, index: true }, sellerName: String, hidden: { type: Boolean, default: false },
}, { timestamps: true }));
