// Turns "Godri Waterfall" into "godri-waterfall". Used when the admin
// panel doesn't supply a slug explicitly (e.g. leaves it blank on create).
function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Cleans up an array of strings coming from a textarea (one item per line):
// trims whitespace and drops blank lines.
function cleanStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.map((v) => String(v).trim()).filter(Boolean);
}

module.exports = { slugify, cleanStringArray };
