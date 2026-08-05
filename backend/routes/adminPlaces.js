const express = require("express");
const Place = require("../models/Place");
const requireAdmin = require("../middleware/admin");
const { slugify, cleanStringArray } = require("../utils/slugify");

const router = express.Router();

// Every route below requires the hardcoded admin login.
router.use(requireAdmin);

const CATEGORIES = ["waterfalls", "nature-wildlife", "funparks"];

// Builds a Mongoose-ready payload from the admin form's request body,
// re-used by both create and update so the two stay in sync.
function buildPlacePayload(body) {
  const payload = {
    category: body.category,
    name: (body.name || "").trim(),
    tagline: (body.tagline || "").trim(),
    heroImg: (body.heroImg || "").trim(),
    gallery: cleanStringArray(body.gallery),
    summary: (body.summary || "").trim(),
    description: cleanStringArray(body.description),
    highlights: cleanStringArray(body.highlights),
    thingsToDo: cleanStringArray(body.thingsToDo),
    tips: cleanStringArray(body.tips),
    info: {
      location: (body.info?.location || "").trim(),
      distance: (body.info?.distance || "").trim(),
      bestTime: (body.info?.bestTime || "").trim(),
      timings: (body.info?.timings || "").trim(),
      entryFee: (body.info?.entryFee || "").trim(),
      duration: (body.info?.duration || "").trim(),
    },
  };
  // "type" only applies to nature-wildlife; keep it null otherwise
  if (payload.category === "nature-wildlife" && (body.type === "wildlife" || body.type === "nature")) {
    payload.type = body.type;
  } else {
    payload.type = null;
  }
  return payload;
}

async function uniqueSlugFrom(base, ignoreId) {
  let candidate = slugify(base) || "place";
  let n = 2;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await Place.findOne({ slug: candidate });
    if (!existing || String(existing._id) === String(ignoreId)) return candidate;
    candidate = `${slugify(base) || "place"}-${n}`;
    n += 1;
  }
}

// GET /api/admin/places — full list, newest first, for the admin table
router.get("/", async (req, res) => {
  try {
    const places = await Place.find().sort({ createdAt: -1 });
    return res.json({ success: true, places });
  } catch (err) {
    console.error("Admin list places error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET /api/admin/places/:id — single place by Mongo _id, for prefilling the edit form
router.get("/:id", async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ success: false, message: "Place not found" });
    return res.json({ success: true, place });
  } catch (err) {
    console.error("Admin get place error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// POST /api/admin/places — create
router.post("/", async (req, res) => {
  try {
    const { category, name } = req.body;
    if (!name || !name.trim()) {
      return res.json({ success: false, message: "Name is required" });
    }
    if (!CATEGORIES.includes(category)) {
      return res.json({ success: false, message: "Category must be one of: " + CATEGORIES.join(", ") });
    }

    const payload = buildPlacePayload(req.body);
    const requestedSlug = (req.body.slug || "").trim();
    payload.slug = await uniqueSlugFrom(requestedSlug || name);

    const place = await Place.create(payload);
    return res.json({ success: true, place });
  } catch (err) {
    if (err.code === 11000) {
      return res.json({ success: false, message: "A place with that slug already exists" });
    }
    console.error("Admin create place error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// PUT /api/admin/places/:id — update
router.put("/:id", async (req, res) => {
  try {
    const { category, name } = req.body;
    if (!name || !name.trim()) {
      return res.json({ success: false, message: "Name is required" });
    }
    if (!CATEGORIES.includes(category)) {
      return res.json({ success: false, message: "Category must be one of: " + CATEGORIES.join(", ") });
    }

    const payload = buildPlacePayload(req.body);
    const requestedSlug = (req.body.slug || "").trim();
    payload.slug = await uniqueSlugFrom(requestedSlug || name, req.params.id);

    const place = await Place.findByIdAndUpdate(req.params.id, { $set: payload }, { new: true, runValidators: true });
    if (!place) return res.status(404).json({ success: false, message: "Place not found" });
    return res.json({ success: true, place });
  } catch (err) {
    if (err.code === 11000) {
      return res.json({ success: false, message: "A place with that slug already exists" });
    }
    console.error("Admin update place error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// DELETE /api/admin/places/:id
router.delete("/:id", async (req, res) => {
  try {
    const place = await Place.findByIdAndDelete(req.params.id);
    if (!place) return res.status(404).json({ success: false, message: "Place not found" });
    return res.json({ success: true });
  } catch (err) {
    console.error("Admin delete place error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
