const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers and hyphens only"],
    },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["festival", "eco-tourism", "cultural", "fair", "adventure", "celebration"],
      default: "celebration",
    },
    posterImg: { type: String, default: "" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    startTime: { type: String, default: "" },
    endTime: { type: String, default: "" },
    location: { type: String, required: true, trim: true },
    shortDescription: { type: String, default: "" },
    description: { type: [String], default: [] },
    highlights: { type: [String], default: [] },
    organizer: { type: String, default: "" },
    entryInfo: { type: String, default: "" },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
