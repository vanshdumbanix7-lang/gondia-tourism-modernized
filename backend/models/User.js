const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    destination: { type: String, required: true },
    travelDate: { type: String },
    tourists: { type: Number, default: 1 },
    notes: { type: String },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String },
    lastName: { type: String },
    phone: { type: String },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tourists: { type: mongoose.Schema.Types.Mixed },
    password: { type: String, required: true }, // stored as a bcrypt hash

    // "place:<slug>" or "hotel:<slug>" — lets one array hold both kinds of saves
    favorites: { type: [String], default: [] },

    // simple embedded trip plans, shown on the dashboard as "My Bookings"
    bookings: { type: [bookingSchema], default: [] },
  },
  { timestamps: true }
);

// Never send the password hash back to the client
userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    firstName: this.firstName,
    lastName: this.lastName,
    phone: this.phone,
    email: this.email,
    favorites: this.favorites,
    bookings: this.bookings,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("User", userSchema);
