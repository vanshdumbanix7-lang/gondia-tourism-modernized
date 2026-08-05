const express = require("express");
const Hotel = require("../models/Hotel");

const router = express.Router();

// GET /api/hotels                       -> every hotel
// GET /api/hotels?exclude=some-slug&limit=3   (used for "related hotels")
router.get("/", async (req, res) => {
  try {
    const { exclude, limit } = req.query;
    const filter = {};
    if (exclude) filter.slug = { $ne: exclude };

    let query = Hotel.find(filter).sort({ createdAt: 1 });
    if (limit) query = query.limit(Number(limit) || 0);

    const hotels = await query;
    return res.json({ success: true, hotels });
  } catch (err) {
    console.error("List hotels error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET /api/hotels/:slug
router.get("/:slug", async (req, res) => {
  try {
    const hotel = await Hotel.findOne({ slug: req.params.slug });
    if (!hotel) return res.status(404).json({ success: false, message: "Hotel not found" });
    return res.json({ success: true, hotel });
  } catch (err) {
    console.error("Get hotel error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
