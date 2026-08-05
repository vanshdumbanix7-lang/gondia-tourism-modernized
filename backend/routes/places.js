const express = require("express");
const Place = require("../models/Place");

const router = express.Router();

// GET /api/places            -> every place, optionally ?category=waterfalls
// GET /api/places?category=nature-wildlife&exclude=some-slug&limit=3
//   (exclude/limit are used by the "related places" strip on a detail page)
router.get("/", async (req, res) => {
  try {
    const { category, exclude, limit } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (exclude) filter.slug = { $ne: exclude };

    let query = Place.find(filter).sort({ createdAt: 1 });
    if (limit) query = query.limit(Number(limit) || 0);

    const places = await query;
    return res.json({ success: true, places });
  } catch (err) {
    console.error("List places error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET /api/places/:slug
router.get("/:slug", async (req, res) => {
  try {
    const place = await Place.findOne({ slug: req.params.slug });
    if (!place) return res.status(404).json({ success: false, message: "Place not found" });
    return res.json({ success: true, place });
  } catch (err) {
    console.error("Get place error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
