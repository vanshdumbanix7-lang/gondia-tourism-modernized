const mongoose = require("mongoose");

// One review = one user's rating + comment on one place or hotel.
// itemType/itemSlug mirror the "place:<slug>" / "hotel:<slug>" convention
// already used for favorites, so the same slugs from data/places.js and
// data/hotels.js are reused here.
const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    itemType: { type: String, enum: ["place", "hotel"], required: true },
    itemSlug: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 800, default: "" },
  },
  { timestamps: true }
);

// One review per user per item — posting again updates the existing one.
reviewSchema.index({ itemType: 1, itemSlug: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
