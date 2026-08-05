const requireAuth = require("./auth");

// Sits behind requireAuth: only lets the request through if the decoded
// token belongs to the special admin sign-in (see server.js /signin).
// Regular users get a 403, even if they're logged in.
function requireAdmin(req, res, next) {
  requireAuth(req, res, (err) => {
    if (err) return next(err);
    if (!req.isAdmin) {
      return res.status(403).json({ success: false, message: "Admin access only" });
    }
    next();
  });
}

module.exports = requireAdmin;
