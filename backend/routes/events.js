const express = require("express");
const Event = require("../models/Event");
const { groupAndSortEvents, serializeEvent } = require("../utils/eventStatus");

const router = express.Router();

// GET /api/events — returns grouped (ongoing, upcoming, completed) + full sorted list
// Optional ?status=ongoing|upcoming|completed and ?limit=n
router.get("/", async (req, res) => {
  try {
    const docs = await Event.find().sort({ startDate: 1 });
    const grouped = groupAndSortEvents(docs);

    const { status, limit } = req.query;
    let list = grouped.events;
    if (status && ["ongoing", "upcoming", "completed"].includes(status)) {
      list = grouped[status];
    }
    if (limit) {
      const n = Number(limit);
      if (n > 0) list = list.slice(0, n);
    }

    return res.json({
      success: true,
      events: list,
      ongoing: grouped.ongoing,
      upcoming: grouped.upcoming,
      completed: grouped.completed,
    });
  } catch (err) {
    console.error("List events error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET /api/events/:slug — single event with computed status
router.get("/:slug", async (req, res) => {
  try {
    const doc = await Event.findOne({ slug: req.params.slug });
    if (!doc) return res.status(404).json({ success: false, message: "Event not found" });
    return res.json({ success: true, event: serializeEvent(doc) });
  } catch (err) {
    console.error("Get event error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
