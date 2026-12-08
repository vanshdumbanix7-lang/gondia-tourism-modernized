const express = require("express");
const Place = require("../models/Place");
const Hotel = require("../models/Hotel");
const Event = require("../models/Event");
const { groupAndSortEvents, toIstDateKey } = require("../utils/eventStatus");

const router = express.Router();

// ---------------------------------------------------------------------------
// Simple in-memory rate limiting per IP (protects free-tier AI quota)
// ---------------------------------------------------------------------------
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const rateBuckets = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.windowStart > RATE_WINDOW_MS) {
    rateBuckets.set(ip, { windowStart: now, count: 1 });
    return true;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

// Periodically prune expired buckets so memory stays bounded
setInterval(() => {
  const now = Date.now();
  for (const [ip, bucket] of rateBuckets.entries()) {
    if (now - bucket.windowStart > RATE_WINDOW_MS) {
      rateBuckets.delete(ip);
    }
  }
}, RATE_WINDOW_MS).unref();

// ---------------------------------------------------------------------------
// Grounded context loader (Places, Hotels, Events + factual Gondia FAQs)
// ---------------------------------------------------------------------------
const CONTEXT_TTL_MS = 60 * 1000;
let cachedContext = null;
let cachedAt = 0;

const GONDIA_FAQS = [
  {
    q: "Where is Gondia located and why is it called the Rice City of Maharashtra?",
    a: "Gondia is a district in northeastern Maharashtra (Vidarbha region), bordering Madhya Pradesh and Chhattisgarh. Known for abundant paddy cultivation and rice mills, it is widely called the Rice City of Maharashtra and is surrounded by forests, lakes, waterfalls, and wildlife reserves.",
  },
  {
    q: "What is the best time to visit Gondia?",
    a: "Monsoon (July to September) is ideal for waterfalls such as Godri Waterfall and Hazra Falls. Winter (October to February) offers cool, pleasant weather ideal for wildlife safaris at Navegaon and Nagzira as well as forest trails. Summer (March to June) suits early-morning lake visits.",
  },
  {
    q: "How can travellers reach Gondia?",
    a: "Gondia Junction is a major railway station on the Howrah–Nagpur–Mumbai trunk line with direct rail connections across India. The nearest major commercial airport is Dr. Babasaheb Ambedkar International Airport in Nagpur (around 130–145 km away by road), alongside Gondia's Birsi Airport.",
  },
  {
    q: "Are there wildlife sanctuaries near Gondia?",
    a: "Yes — Navegaon National Park, Nagzira Wildlife Sanctuary, and New Nagzira Tiger Reserve (part of the Navegaon-Nagzira Tiger Reserve landscape) are key attractions listed on our Nature & Wildlife page (/nature-wildlife).",
  },
];

async function loadTourismContext() {
  const now = Date.now();
  if (cachedContext && now - cachedAt < CONTEXT_TTL_MS) {
    return cachedContext;
  }

  const [places, hotels, eventDocs] = await Promise.all([
    Place.find({}, "slug category type name tagline summary info highlights thingsToDo").lean(),
    Hotel.find({}, "slug name tagline summary priceRange priceUnit rating reviewCount info amenities").lean(),
    Event.find({}, "slug title category startDate endDate startTime endTime location shortDescription isSample").lean(),
  ]);

  const groupedEvents = groupAndSortEvents(eventDocs);

  cachedContext = {
    places,
    hotels,
    events: groupedEvents,
    faqs: GONDIA_FAQS,
  };
  cachedAt = now;
  return cachedContext;
}

function buildSystemPrompt(ctx) {
  const placeLines = ctx.places.map((p) => {
    const bits = [
      `- ${p.name} (/place/${p.slug})`,
      `category: ${p.category}${p.type ? `/${p.type}` : ""}`,
      p.summary ? `summary: ${p.summary}` : "",
      p.info?.distance ? `distance: ${p.info.distance}` : "",
      p.info?.bestTime ? `bestTime: ${p.info.bestTime}` : "",
      p.info?.timings ? `timings: ${p.info.timings}` : "",
      p.info?.entryFee ? `entryFee: ${p.info.entryFee}` : "",
    ].filter(Boolean);
    return bits.join(" | ");
  });

  const hotelLines = ctx.hotels.map((h) => {
    const bits = [
      `- ${h.name} (/hotel/${h.slug})`,
      h.priceRange ? `price: ${h.priceRange} ${h.priceUnit || ""}`.trim() : "",
      h.rating ? `rating: ${h.rating}/5` : "",
      h.info?.distance ? `distance: ${h.info.distance}` : "",
      h.amenities?.length ? `amenities: ${h.amenities.slice(0, 5).join(", ")}` : "",
    ].filter(Boolean);
    return bits.join(" | ");
  });

  const eventLines = ctx.events.events.map((e) => {
    const start = toIstDateKey(e.startDate);
    const end = toIstDateKey(e.endDate);
    const dateStr = start === end ? start : `${start} to ${end}`;
    return `- ${e.title} (/events/${e.slug}) | status: ${e.status} | date: ${dateStr}${e.startTime ? ` ${e.startTime}` : ""} | location: ${e.location}${e.isSample ? " [Demo/Sample Event]" : ""} | ${e.shortDescription}`;
  });

  const faqLines = ctx.faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`);

  return [
    "You are the official virtual tourism assistant for the Gondia Tourism website (Gondia, Maharashtra, India).",
    "Today's date (IST): " + toIstDateKey(new Date()),
    "",
    "STRICT RULES:",
    "1. Answer ONLY using the verified Gondia Tourism website data and FAQs provided below. NEVER invent places, hotels, prices, timings, phone numbers, or events.",
    "2. If the user asks for something not covered in the verified data (e.g. live weather, live safari seat availability, or unlisted venues), state clearly that the information is not available on the website and suggest what IS available.",
    "3. Whenever you mention a place, hotel, event, or category page from the data below, include a markdown internal link using the exact relative path, e.g. [Godri Waterfall](/place/godri-waterfall), [Hotel Green Park](/hotel/hotel-green-park), [All Waterfalls](/waterfall), [Nature & Wildlife](/nature-wildlife), [Fun Parks](/funparks), [Hotels](/hotel), [Events](/events), or [Tourism Guide](/tourism).",
    "4. Keep answers concise, warm, helpful, and well-formatted with short bullet points when recommending multiple spots or building a trip itinerary.",
    "5. If an event is marked [Demo/Sample Event], transparently mention that it is a sample/demo listing.",
    "",
    "=== VERIFIED PLACES ===",
    placeLines.join("\n") || "No places currently in database.",
    "",
    "=== VERIFIED HOTELS ===",
    hotelLines.join("\n") || "No hotels currently in database.",
    "",
    "=== VERIFIED EVENTS ===",
    eventLines.join("\n") || "No events currently listed.",
    "",
    "=== VERIFIED FAQS ===",
    faqLines.join("\n\n"),
  ].join("\n");
}

// ---------------------------------------------------------------------------
// External Free-Tier AI Providers (Gemini / Groq)
// ---------------------------------------------------------------------------
async function callGemini(systemPrompt, messages) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 550,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Gemini API ${response.status}: ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join("\n");
  return text ? { reply: text.trim(), provider: "gemini" } : null;
}

async function callGroq(systemPrompt, messages) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 550,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Groq API ${response.status}: ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  return text ? { reply: text.trim(), provider: "groq" } : null;
}

// ---------------------------------------------------------------------------
// Deterministic DB-Grounded Fallback (zero external API dependency)
// ---------------------------------------------------------------------------
function buildGroundedFallbackReply(userText, ctx) {
  const q = userText.toLowerCase();

  // Direct place/hotel/event name matches first
  const matchedPlaces = ctx.places.filter(
    (p) =>
      q.includes(p.name.toLowerCase()) ||
      q.includes(p.slug.replace(/-/g, " ")) ||
      (p.summary && q.split(/\s+/).some((w) => w.length > 4 && p.name.toLowerCase().includes(w)))
  );
  const matchedHotels = ctx.hotels.filter(
    (h) =>
      q.includes(h.name.toLowerCase()) ||
      q.includes(h.slug.replace(/-/g, " ")) ||
      (q.includes("hotel") && q.split(/\s+/).some((w) => w.length > 4 && h.name.toLowerCase().includes(w)))
  );

  if (matchedPlaces.length === 1 && !q.includes("plan") && !q.includes("itinerary")) {
    const p = matchedPlaces[0];
    const details = [
      p.summary,
      p.info?.distance ? `• **Distance:** ${p.info.distance}` : "",
      p.info?.bestTime ? `• **Best time:** ${p.info.bestTime}` : "",
      p.info?.timings ? `• **Timings:** ${p.info.timings}` : "",
      p.info?.entryFee ? `• **Entry fee:** ${p.info.entryFee}` : "",
    ].filter(Boolean);
    return `Here is what we have for [${p.name}](/place/${p.slug}):\n\n${details.join("\n")}`;
  }

  if (matchedHotels.length === 1) {
    const h = matchedHotels[0];
    return `Here are the details for [${h.name}](/hotel/${h.slug}):\n\n• **Price:** ${h.priceRange || "Check page"} ${h.priceUnit || ""}\n• **Rating:** ★ ${h.rating || "N/A"}\n• **Location:** ${h.info?.address || "Gondia"}\n• **Summary:** ${h.summary}`;
  }

  // Events
  if (/(event|party|festival|new year|jalaram|upcoming|ongoing)/.test(q)) {
    const active = [...ctx.events.ongoing, ...ctx.events.upcoming];
    if (!active.length) {
      return `There are currently no ongoing or upcoming events listed. You can still check the [Events page](/events) for updates.`;
    }
    const lines = active.slice(0, 4).map((e) => {
      const dateStr = toIstDateKey(e.startDate);
      const tag = e.isSample ? " *(Demo Event)*" : "";
      return `• [${e.title}](/events/${e.slug})${tag} — **${e.status.toUpperCase()}** on ${dateStr}${e.startTime ? ` (${e.startTime})` : ""} at ${e.location}`;
    });
    return `Here are the current & upcoming events on our [Events page](/events):\n\n${lines.join("\n")}`;
  }

  // Trip planning / itinerary
  if (/(plan|itinerary|trip|day|days|weekend|schedule)/.test(q)) {
    const waterfalls = ctx.places.filter((p) => p.category === "waterfalls").slice(0, 2);
    const nature = ctx.places.filter((p) => p.category === "nature-wildlife").slice(0, 2);
    const fun = ctx.places.filter((p) => p.category === "funparks").slice(0, 1);
    const stay = ctx.hotels.slice(0, 2);

    const lines = [
      "Here is a sample Gondia itinerary built from our verified listings:",
      "",
      "**Day 1 — Wildlife & Lakes**",
      ...nature.map((p) => `• Morning/Afternoon: [${p.name}](/place/${p.slug}) — ${p.tagline || p.summary}`),
      "",
      "**Day 2 — Waterfalls & Family Fun**",
      ...waterfalls.map((p) => `• Waterfall stop: [${p.name}](/place/${p.slug}) (${p.info?.bestTime || "Best in monsoon"})`),
      ...fun.map((p) => `• Afternoon/Evening: [${p.name}](/place/${p.slug})`),
      "",
      "**Suggested Stays**",
      ...stay.map((h) => `• [${h.name}](/hotel/${h.slug}) (${h.priceRange} ${h.priceUnit})`),
      "",
      "You can also save spots and organize dates inside your [Tourism Guide](/tourism) or Traveller Dashboard.",
    ];
    return lines.join("\n");
  }

  // Waterfalls
  if (/(waterfall|waterfalls|fall|falls|monsoon)/.test(q)) {
    const falls = ctx.places.filter((p) => p.category === "waterfalls").slice(0, 5);
    const lines = falls.map((p) => `• [${p.name}](/place/${p.slug}) — ${p.info?.distance || "Near Gondia"} (${p.info?.bestTime || "Monsoon"})`);
    return `Gondia is well known for its monsoon waterfalls! Top spots on our [Waterfalls Guide](/waterfall):\n\n${lines.join("\n")}`;
  }

  // Wildlife / Nature / Forests / Caves / Dams
  if (/(wildlife|tiger|safari|sanctuary|park|forest|nature|lake|dam|cave|nagzira|navegaon|itiadoh|kachargad)/.test(q)) {
    const spots = ctx.places.filter((p) => p.category === "nature-wildlife").slice(0, 5);
    const lines = spots.map((p) => `• [${p.name}](/place/${p.slug}) — ${p.tagline || p.summary}`);
    return `Explore forests, sanctuaries, lakes, and caves in our [Nature & Wildlife Guide](/nature-wildlife):\n\n${lines.join("\n")}`;
  }

  // Fun parks / Family / Kids
  if (/(fun|water park|kids|family|ride|agro)/.test(q)) {
    const parks = ctx.places.filter((p) => p.category === "funparks").slice(0, 5);
    const lines = parks.map((p) => `• [${p.name}](/place/${p.slug}) — ${p.tagline || p.summary}`);
    return `Great family-friendly outings on our [Fun Parks page](/funparks):\n\n${lines.join("\n")}`;
  }

  // Hotels / Stay / Accommodation
  if (/(hotel|stay|room|resort|lodge|accommodation|price|budget)/.test(q)) {
    const hotels = [...ctx.hotels].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 5);
    const lines = hotels.map((h) => `• [${h.name}](/hotel/${h.slug}) — ${h.priceRange} ${h.priceUnit} (★ ${h.rating})`);
    return `Here are verified stays listed on our [Hotels page](/hotel):\n\n${lines.join("\n")}`;
  }

  // How to reach / best time / general Gondia FAQ
  if (/(reach|train|railway|airport|flight|bus|best time|season|weather|when to visit|about gondia)/.test(q)) {
    return `${GONDIA_FAQS[1].a}\n\n${GONDIA_FAQS[2].a}\n\nBrowse everything in our [Tourism Guide](/tourism).`;
  }

  // Greeting or general fallback
  return [
    "Namaste! I'm the Gondia Tourism assistant. I can help you explore verified attractions, stays, and events in Gondia:",
    "• [Waterfalls](/waterfall) — Monsoon spots like [Godri Waterfall](/place/godri-waterfall) & [Hazra Falls](/place/hazra-falls)",
    "• [Nature & Wildlife](/nature-wildlife) — [Navegaon National Park](/place/navegaon-national-park), [Nagzira Wildlife Sanctuary](/place/nagzira-wildlife-sanctuary) & [Itiadoh Dam](/place/itiadoh-dam)",
    "• [Fun Parks](/funparks) — Family water & agro parks",
    "• [Hotels & Stays](/hotel) — Compare verified prices & amenities",
    "• [Events](/events) — Ongoing and upcoming events in Gondia",
    "",
    'Try asking: *"Plan a 2-day trip"*, *"Best monsoon waterfalls"*, *"Hotels in Gondia"*, or *"Upcoming events"*.',
  ].join("\n");
}

// ---------------------------------------------------------------------------
// POST /api/chat
// ---------------------------------------------------------------------------
router.post("/", async (req, res) => {
  try {
    const clientIp =
      (req.headers["x-forwarded-for"] || "").toString().split(",")[0].trim() ||
      req.socket?.remoteAddress ||
      "unknown";

    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({
        success: false,
        message: "Too many messages right now. Please wait a few minutes before asking again.",
      });
    }

    const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const cleaned = rawMessages
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-8)
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 500),
      }))
      .filter((m) => m.content.length > 0);

    const lastUserMessage = [...cleaned].reverse().find((m) => m.role === "user");
    if (!lastUserMessage) {
      return res.status(400).json({ success: false, message: "Please enter a question." });
    }

    const ctx = await loadTourismContext();
    const systemPrompt = buildSystemPrompt(ctx);

    let aiResult = null;
    try {
      if (process.env.GEMINI_API_KEY) {
        aiResult = await callGemini(systemPrompt, cleaned);
      } else if (process.env.GROQ_API_KEY) {
        aiResult = await callGroq(systemPrompt, cleaned);
      }
    } catch (providerErr) {
      console.warn("AI provider fallback triggered:", providerErr.message);
    }

    if (!aiResult) {
      aiResult = {
        reply: buildGroundedFallbackReply(lastUserMessage.content, ctx),
        provider: "grounded-db",
      };
    }

    return res.json({
      success: true,
      reply: aiResult.reply,
      provider: aiResult.provider,
    });
  } catch (err) {
    console.error("Chat endpoint error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Sorry, I couldn't process that right now. Please try again in a moment.",
    });
  }
});

module.exports = router;
