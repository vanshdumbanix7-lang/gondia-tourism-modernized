const mongoose = require("mongoose");

// Mirrors the shape of the entries that used to live in src/data/places.js.
// `category` drives which public page (Waterfalls / Nature & Wildlife / Fun
// Parks) an entry shows up on; `type` is only used within nature-wildlife
// to distinguish "wildlife" (safari/sanctuary) spots from "nature" (forest/
// lake) spots — it's optional and ignored for the other two categories.
const infoSchema = new mongoose.Schema(
  {
    location: { type: String, default: "" },
    distance: { type: String, default: "" },
    bestTime: { type: String, default: "" },
    timings: { type: String, default: "" },
    entryFee: { type: String, default: "" },
    duration: { type: String, default: "" },
  },
  { _id: false }
);

const placeSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers and hyphens only"],
    },
    category: {
      type: String,
      required: true,
      enum: ["waterfalls", "nature-wildlife", "funparks"],
    },
    type: {
      type: String,
      enum: ["wildlife", "nature", null],
      default: null,
    },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, default: "" },
    heroImg: { type: String, default: "" },
    gallery: { type: [String], default: [] },
    summary: { type: String, default: "" },
    description: { type: [String], default: [] },
    highlights: { type: [String], default: [] },
    info: { type: infoSchema, default: () => ({}) },
    thingsToDo: { type: [String], default: [] },
    tips: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Place", placeSchema);
