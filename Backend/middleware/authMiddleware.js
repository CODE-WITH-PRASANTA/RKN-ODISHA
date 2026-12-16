const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "rkn_odisha_jwt_secret_key";
const COOKIE_NAME = "rkn_token";

const requireAuth = (req, res, next) => {
  try {
    const cookieToken = req.cookies?.[COOKIE_NAME];
    const authHeader = req.headers.authorization || "";
    const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const token = cookieToken || bearerToken;

    if (!token) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role || "user",
    };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired session" });
  }
};

module.exports = { requireAuth, JWT_SECRET, COOKIE_NAME };
