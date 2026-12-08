// Computes event status dynamically from calendar dates in Asia/Kolkata (IST)
// so an event spanning 2026-12-31 stays "ongoing" throughout Dec 31 IST,
// shows "upcoming" prior to Dec 31, and becomes "completed" starting Jan 1.

function toIstDateKey(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getEventStatus(event, referenceDate = new Date()) {
  const todayKey = toIstDateKey(referenceDate);
  const startKey = toIstDateKey(event?.startDate);
  const endKey = toIstDateKey(event?.endDate || event?.startDate);

  if (!todayKey || !startKey || !endKey) return "upcoming";
  if (todayKey < startKey) return "upcoming";
  if (todayKey > endKey) return "completed";
  return "ongoing";
}

function serializeEvent(doc, referenceDate = new Date()) {
  const obj = typeof doc?.toObject === "function" ? doc.toObject() : { ...doc };
  return {
    ...obj,
    status: getEventStatus(obj, referenceDate),
  };
}

function groupAndSortEvents(docs, referenceDate = new Date()) {
  const events = (docs || []).map((doc) => serializeEvent(doc, referenceDate));

  const ongoing = events
    .filter((e) => e.status === "ongoing")
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

  const upcoming = events
    .filter((e) => e.status === "upcoming")
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

  const completed = events
    .filter((e) => e.status === "completed")
    .sort((a, b) => new Date(b.endDate) - new Date(a.endDate));

  return {
    events: [...ongoing, ...upcoming, ...completed],
    ongoing,
    upcoming,
    completed,
  };
}

module.exports = {
  toIstDateKey,
  getEventStatus,
  serializeEvent,
  groupAndSortEvents,
};
