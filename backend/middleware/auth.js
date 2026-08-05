const jwt = require("jsonwebtoken");

// Reads "Authorization: Bearer <token>", verifies it with JWT_SECRET,
// and attaches the decoded user id to req.userId. Any route that needs
// a logged-in user sits behind this middleware.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId || null;
    req.isAdmin = decoded.isAdmin === true;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
}

module.exports = requireAuth;
