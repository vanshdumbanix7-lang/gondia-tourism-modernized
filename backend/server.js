require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const connectDB = require("./db");
const User = require("./models/User");
const Review = require("./models/Review");
const requireAuth = require("./middleware/auth");
const requireAdmin = require("./middleware/admin");
const placesRouter = require("./routes/places");
const hotelsRouter = require("./routes/hotels");
const adminPlacesRouter = require("./routes/adminPlaces");
const adminHotelsRouter = require("./routes/adminHotels");

const app = express();
app.use(cors({
  origin: [
    "https://gondia-tourism-modernized.vercel.app",
    "http://localhost:5173"
  ],
}));
app.use(express.json());

// Serves uploaded/seeded images (e.g. /uploads/seed/waterfall.jpg) so
// heroImg/gallery URLs work out of the box without any file-storage setup.
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

// connect to local MongoDB (reads MONGO_URI from backend/.env)
connectDB();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

// Single hardcoded admin login — not a real User document in the DB.
// Signing in with this exact email/password on the normal Sign In page
// issues an admin token and sends the person to the /admin panel instead
// of the regular dashboard.
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin@12";

if (!JWT_SECRET) {
  console.warn(
    "WARNING: JWT_SECRET is not set. Add it to backend/.env — see backend/.env.example."
  );
}

function signToken(user) {
  return jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function signAdminToken() {
  return jwt.sign({ isAdmin: true }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/* ------------------------------- AUTH ------------------------------- */

// SIGNUP
app.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, phone, email, tourists, password } = req.body;

    if (!email || !password) {
      return res.json({
        success: false,
        message: "Email and password are required",
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      phone,
      email,
      tourists,
      password: hashedPassword,
    });

    const token = signToken(user);

    return res.json({
      success: true,
      message: "signup successful",
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    console.error("Signup error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// SIGNIN
app.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Hardcoded admin login — checked first, never touches the User collection.
    if (
      email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      password === ADMIN_PASSWORD
    ) {
      const token = signAdminToken();
      return res.json({
        success: true,
        message: "login",
        token,
        user: {
          id: "admin",
          firstName: "Admin",
          lastName: "",
          email: ADMIN_EMAIL,
          isAdmin: true,
        },
      });
    }

    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user) {
      return res.json({ success: false, message: "login failed" });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.json({ success: false, message: "login failed" });
    }

    const token = signToken(user);

    return res.json({
      success: true,
      message: "login",
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    console.error("Signin error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

/* --------------------------- PROTECTED: PROFILE --------------------------- */

// GET current user's profile
app.get("/api/me", requireAuth, async (req, res) => {
  try {
    if (req.isAdmin) {
      return res.json({
        success: true,
        user: { id: "admin", firstName: "Admin", lastName: "", email: ADMIN_EMAIL, isAdmin: true },
      });
    }
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.json({ success: true, user: user.toSafeObject() });
  } catch (err) {
    console.error("Get profile error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// UPDATE current user's profile
app.put("/api/me", requireAuth, async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: { firstName, lastName, phone } },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.json({ success: true, user: user.toSafeObject() });
  } catch (err) {
    console.error("Update profile error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

/* -------------------------- PROTECTED: FAVORITES -------------------------- */
// Favorite keys look like "place:godri-waterfall" or "hotel:hotel-green-park"

app.get("/api/favorites", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.json({ success: true, favorites: user.favorites });
  } catch (err) {
    console.error("Get favorites error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Toggle a favorite on/off
app.post("/api/favorites/:key", requireAuth, async (req, res) => {
  try {
    const { key } = req.params;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const idx = user.favorites.indexOf(key);
    if (idx >= 0) {
      user.favorites.splice(idx, 1);
    } else {
      user.favorites.push(key);
    }
    await user.save();

    return res.json({ success: true, favorites: user.favorites });
  } catch (err) {
    console.error("Toggle favorite error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

/* -------------------------- PROTECTED: BOOKINGS --------------------------- */

app.get("/api/bookings", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.json({ success: true, bookings: user.bookings });
  } catch (err) {
    console.error("Get bookings error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

app.post("/api/bookings", requireAuth, async (req, res) => {
  try {
    const { destination, travelDate, tourists, notes } = req.body;
    if (!destination) {
      return res.json({ success: false, message: "Destination is required" });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.bookings.push({ destination, travelDate, tourists, notes });
    await user.save();

    return res.json({ success: true, bookings: user.bookings });
  } catch (err) {
    console.error("Create booking error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

app.delete("/api/bookings/:id", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.bookings = user.bookings.filter((b) => b._id.toString() !== req.params.id);
    await user.save();

    return res.json({ success: true, bookings: user.bookings });
  } catch (err) {
    console.error("Delete booking error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

/* --------------------------- RATINGS & REVIEWS ----------------------------- */
// itemType is "place" or "hotel", itemSlug matches data/places.js or data/hotels.js

function averageOf(reviews) {
  if (!reviews.length) return 0;
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}

// Public: everyone can read the reviews + rating summary for a place/hotel
app.get("/api/reviews/:itemType/:itemSlug", async (req, res) => {
  try {
    const { itemType, itemSlug } = req.params;
    if (!["place", "hotel"].includes(itemType)) {
      return res.json({ success: false, message: "Invalid item type" });
    }
    const reviews = await Review.find({ itemType, itemSlug }).sort({ createdAt: -1 });
    return res.json({ success: true, reviews, average: averageOf(reviews), count: reviews.length });
  } catch (err) {
    console.error("Get reviews error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Auth required: create your review, or update it if you already left one
app.post("/api/reviews/:itemType/:itemSlug", requireAuth, async (req, res) => {
  try {
    const { itemType, itemSlug } = req.params;
    const { rating, comment } = req.body;

    if (!["place", "hotel"].includes(itemType)) {
      return res.json({ success: false, message: "Invalid item type" });
    }
    const numRating = Number(rating);
    if (!numRating || numRating < 1 || numRating > 5) {
      return res.json({ success: false, message: "Rating must be between 1 and 5" });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    const userName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];

    const review = await Review.findOneAndUpdate(
      { itemType, itemSlug, user: req.userId },
      { $set: { rating: numRating, comment: (comment || "").trim().slice(0, 800), userName } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const reviews = await Review.find({ itemType, itemSlug }).sort({ createdAt: -1 });
    return res.json({ success: true, review, reviews, average: averageOf(reviews), count: reviews.length });
  } catch (err) {
    console.error("Post review error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Auth required: only the review's author can delete it
app.delete("/api/reviews/:id", requireAuth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: "Review not found" });
    if (review.user.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: "You can only delete your own review" });
    }

    const { itemType, itemSlug } = review;
    await review.deleteOne();

    const reviews = await Review.find({ itemType, itemSlug }).sort({ createdAt: -1 });
    return res.json({ success: true, reviews, average: averageOf(reviews), count: reviews.length });
  } catch (err) {
    console.error("Delete review error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Auth required: every review the signed-in user has written, for the dashboard
app.get("/api/my-reviews", requireAuth, async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.userId }).sort({ createdAt: -1 });
    return res.json({ success: true, reviews });
  } catch (err) {
    console.error("Get my reviews error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

/* --------------------------- PLACES & HOTELS ------------------------------- */
// Public read endpoints — the site's regular pages (Tourism, Waterfall,
// FunParks, NatureWildlife, PlaceDetail, Hotel, HotelDetail) fetch from
// these instead of importing src/data/places.js / src/data/hotels.js.
app.use("/api/places", placesRouter);
app.use("/api/hotels", hotelsRouter);

// Admin-only CRUD for the same data — see routes/adminPlaces.js and
// routes/adminHotels.js. Both are gated by requireAdmin internally.
app.use("/api/admin/places", adminPlacesRouter);
app.use("/api/admin/hotels", adminHotelsRouter);

/* ------------------------------- ADMIN ------------------------------- */
// Everything below requires the hardcoded admin login (see /signin above).

// Overview stats for the admin dashboard's landing tab
app.get("/api/admin/overview", requireAdmin, async (req, res) => {
  try {
    const [totalUsers, totalReviews, allReviews, allUsers] = await Promise.all([
      User.countDocuments(),
      Review.countDocuments(),
      Review.find({}, "rating"),
      User.find({}, "bookings"),
    ]);

    const totalBookings = allUsers.reduce((sum, u) => sum + (u.bookings?.length || 0), 0);
    const avgRating = allReviews.length
      ? Math.round((allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length) * 10) / 10
      : 0;

    return res.json({
      success: true,
      stats: { totalUsers, totalReviews, totalBookings, avgRating },
    });
  } catch (err) {
    console.error("Admin overview error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// List every registered traveller (never returns password hashes)
app.get("/api/admin/users", requireAdmin, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json({ success: true, users: users.map((u) => u.toSafeObject()) });
  } catch (err) {
    console.error("Admin list users error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Remove a traveller's account and any reviews they've left
app.delete("/api/admin/users/:id", requireAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    await Review.deleteMany({ user: req.params.id });
    return res.json({ success: true });
  } catch (err) {
    console.error("Admin delete user error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Every review site-wide, for moderation
app.get("/api/admin/reviews", requireAdmin, async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    return res.json({ success: true, reviews });
  } catch (err) {
    console.error("Admin list reviews error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Admin can remove any review, regardless of who posted it
app.delete("/api/admin/reviews/:id", requireAdmin, async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: "Review not found" });
    return res.json({ success: true });
  } catch (err) {
    console.error("Admin delete review error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Every trip plan across every user, flattened with the owner attached
app.get("/api/admin/bookings", requireAdmin, async (req, res) => {
  try {
    const users = await User.find({}, "firstName lastName email bookings");
    const bookings = users.flatMap((u) =>
      (u.bookings || []).map((b) => ({
        ...b.toObject(),
        userId: u._id,
        userName: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email,
        userEmail: u.email,
      }))
    );
    bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json({ success: true, bookings });
  } catch (err) {
    console.error("Admin list bookings error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Admin can cancel any user's trip plan
app.delete("/api/admin/bookings/:userId/:bookingId", requireAdmin, async (req, res) => {
  try {
    const { userId, bookingId } = req.params;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    user.bookings = user.bookings.filter((b) => b._id.toString() !== bookingId);
    await user.save();
    return res.json({ success: true });
  } catch (err) {
    console.error("Admin delete booking error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

const PORT = process.env.PORT || 5200;
app.listen(PORT, () => {
  console.log(`server is running on ${PORT}`);
});
