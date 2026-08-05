const mongoose = require("mongoose");

// Mirrors the shape of the entries that used to live in src/data/hotels.js.
const infoSchema = new mongoose.Schema(
  {
    address: { type: String, default: "" },
    distance: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    checkIn: { type: String, default: "" },
    checkOut: { type: String, default: "" },
    roomTypes: { type: String, default: "" },
  },
  { _id: false }
);

const hotelSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers and hyphens only"],
    },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, default: "" },
    heroImg: { type: String, default: "" },
    gallery: { type: [String], default: [] },
    summary: { type: String, default: "" },
    description: { type: [String], default: [] },
    amenities: { type: [String], default: [] },
    priceRange: { type: String, default: "" },
    priceUnit: { type: String, default: "per night" },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    info: { type: infoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Hotel", hotelSchema);
