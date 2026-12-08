const express = require("express");
const Event = require("../models/Event");
const requireAdmin = require("../middleware/admin");
const { slugify, cleanStringArray } = require("../utils/slugify");
const { serializeEvent } = require("../utils/eventStatus");

const router = express.Router();
router.use(requireAdmin);

const EVENT_CATEGORIES = ["festival", "eco-tourism", "cultural", "fair", "adventure", "celebration"];

function parseDateInput(value) {
  if (!value) return null;
  // If YYYY-MM-DD is supplied from an HTML date input, normalize to IST midnight
  const str = String(value).trim();
  const dateOnlyMatch = /^\d{4}-\d{2}-\d{2}$/.test(str);
  const parsed = new Date(dateOnlyMatch ? `${str}T00:00:00+05:30` : str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function buildEventPayload(body) {
  const startDate = parseDateInput(body.startDate);
  const endDate = parseDateInput(body.endDate) || startDate;

  return {
    title: (body.title || "").trim(),
    category: EVENT_CATEGORIES.includes(body.category) ? body.category : "celebration",
    posterImg: (body.posterImg || "").trim(),
    startDate,
    endDate,
    startTime: (body.startTime || "").trim(),
    endTime: (body.endTime || "").trim(),
    location: (body.location || "").trim(),
    shortDescription: (body.shortDescription || "").trim(),
    description: cleanStringArray(body.description),
    highlights: cleanStringArray(body.highlights),
    organizer: (body.organizer || "").trim(),
    entryInfo: (body.entryInfo || "").trim(),
    isSample: Boolean(body.isSample),
  };
}

async function uniqueSlugFrom(base, ignoreId) {
  let candidate = slugify(base) || "event";
  let n = 2;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await Event.findOne({ slug: candidate });
    if (!existing || String(existing._id) === String(ignoreId)) return candidate;
    candidate = `${slugify(base) || "event"}-${n}`;
    n += 1;
  }
}

// GET /api/admin/events
router.get("/", async (req, res) => {
  try {
    const docs = await Event.find().sort({ startDate: 1 });
    return res.json({ success: true, events: docs.map((d) => serializeEvent(d)) });
  } catch (err) {
    console.error("Admin list events error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET /api/admin/events/:id
router.get("/:id", async (req, res) => {
  try {
    const doc = await Event.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: "Event not found" });
    return res.json({ success: true, event: serializeEvent(doc) });
  } catch (err) {
    console.error("Admin get event error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// POST /api/admin/events
router.post("/", async (req, res) => {
  try {
    const payload = buildEventPayload(req.body);
    if (!payload.title) {
      return res.json({ success: false, message: "Event title is required" });
    }
    if (!payload.location) {
      return res.json({ success: false, message: "Event location is required" });
    }
    if (!payload.startDate) {
      return res.json({ success: false, message: "Valid start date is required" });
    }
    if (payload.endDate < payload.startDate) {
      return res.json({ success: false, message: "End date cannot be earlier than start date" });
    }

    const requestedSlug = (req.body.slug || "").trim();
    payload.slug = await uniqueSlugFrom(requestedSlug || payload.title);

    const created = await Event.create(payload);
    return res.json({ success: true, event: serializeEvent(created) });
  } catch (err) {
    if (err.code === 11000) {
      return res.json({ success: false, message: "An event with that slug already exists" });
    }
    console.error("Admin create event error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// PUT /api/admin/events/:id
router.put("/:id", async (req, res) => {
  try {
    const payload = buildEventPayload(req.body);
    if (!payload.title) {
      return res.json({ success: false, message: "Event title is required" });
    }
    if (!payload.location) {
      return res.json({ success: false, message: "Event location is required" });
    }
    if (!payload.startDate) {
      return res.json({ success: false, message: "Valid start date is required" });
    }
    if (payload.endDate < payload.startDate) {
      return res.json({ success: false, message: "End date cannot be earlier than start date" });
    }

    const requestedSlug = (req.body.slug || "").trim();
    payload.slug = await uniqueSlugFrom(requestedSlug || payload.title, req.params.id);

    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: "Event not found" });
    return res.json({ success: true, event: serializeEvent(updated) });
  } catch (err) {
    if (err.code === 11000) {
      return res.json({ success: false, message: "An event with that slug already exists" });
    }
    console.error("Admin update event error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// DELETE /api/admin/events/:id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Event not found" });
    return res.json({ success: true });
  } catch (err) {
    console.error("Admin delete event error:", err.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
