const express = require("express");
const Hotel = require("../models/Hotel");
const requireAdmin = require("../middleware/admin");
const { slugify, cleanStringArray } = require("../utils/slugify");

const router = express.Router();

// Every route below requires the hardcoded admin login.
router.use(requireAdmin);

function buildHotelPayload(body) {
  return {
    name: (body.name || "").trim(),
    tagline: (body.tagline || "").trim(),
    heroImg: (body.heroImg || "").trim(),
    gallery: cleanStringArray(body.gallery),
    summary: (body.summary || "").trim(),
    description: cleanStringArray(body.description),
    amenities: cleanStringArray(body.amenities),
    priceRange: (body.priceRange || "").trim(),
    priceUnit: (body.priceUnit || "per night").trim(),
    rating: Number.isFinite(Number(body.rating)) ? Math.max(0, Math.min(5, Number(body.rating))) : 0,
    reviewCount: Number.isFinite(Number(body.reviewCount)) ? Math.max(0, Number(body.reviewCount)) : 0,
    info: {
      address: (body.info?.address || "").trim(),
      distance: (body.info?.distance || "").trim(),
      phone: (body.info?.phone || "").trim(),
      email: (body.info?.email || "").trim(),
      checkIn: (body.info?.checkIn || "").trim(),
      checkOut: (body.info?.checkOut || "").trim(),
      roomTypes: (body.info?.roomTypes || "").trim(),
    },
  };
}

async function uniqueSlugFrom(base, ignoreId) {
  let candidate = slugify(base) || "hotel";
  let n = 2;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await Hotel.findOne({ slug: candidate });
    if (!existing || String(existing._id) === String(ignoreId)) return candidate;
    candidate = `${slugify(base) || "hotel"}-${n}`;
    n += 1;
  }
}

// GET /api/admin/hotels — full list, newest first, for the admin table
router.get("/", async (req, res) => {
  try {
    const hotels = await Hotel.find().sort({ createdAt: -1 });
    return res.json({ success: true, hotels });
  } catch (err) {
    console.error("Admin list hotels error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET /api/admin/hotels/:id — single hotel by Mongo _id, for prefilling the edit form
router.get("/:id", async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ success: false, message: "Hotel not found" });
    return res.json({ success: true, hotel });
  } catch (err) {
    console.error("Admin get hotel error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// POST /api/admin/hotels — create
router.post("/", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.json({ success: false, message: "Name is required" });
    }

    const payload = buildHotelPayload(req.body);
    const requestedSlug = (req.body.slug || "").trim();
    payload.slug = await uniqueSlugFrom(requestedSlug || name);

    const hotel = await Hotel.create(payload);
    return res.json({ success: true, hotel });
  } catch (err) {
    if (err.code === 11000) {
      return res.json({ success: false, message: "A hotel with that slug already exists" });
    }
    console.error("Admin create hotel error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// PUT /api/admin/hotels/:id — update
router.put("/:id", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.json({ success: false, message: "Name is required" });
    }

    const payload = buildHotelPayload(req.body);
    const requestedSlug = (req.body.slug || "").trim();
    payload.slug = await uniqueSlugFrom(requestedSlug || name, req.params.id);

    const hotel = await Hotel.findByIdAndUpdate(req.params.id, { $set: payload }, { new: true, runValidators: true });
    if (!hotel) return res.status(404).json({ success: false, message: "Hotel not found" });
    return res.json({ success: true, hotel });
  } catch (err) {
    if (err.code === 11000) {
      return res.json({ success: false, message: "A hotel with that slug already exists" });
    }
    console.error("Admin update hotel error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// DELETE /api/admin/hotels/:id
router.delete("/:id", async (req, res) => {
  try {
    const hotel = await Hotel.findByIdAndDelete(req.params.id);
    if (!hotel) return res.status(404).json({ success: false, message: "Hotel not found" });
    return res.json({ success: true });
  } catch (err) {
    console.error("Admin delete hotel error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
