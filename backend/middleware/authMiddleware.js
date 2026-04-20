require('dotenv').config();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    console.log("DEBUG: Secret used for VERIFYING:", process.env.JWT_SECRET);
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      console.log("🔑 Middleware received token:", token.slice(0, 10) + "...");

      // 1. Check if SECRET exists
      if (!process.env.JWT_SECRET) {
        console.error("❌ JWT_SECRET is missing in .env!");
        return res.status(500).json({ error: "Server Configuration Error" });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("✅ Token Verified. User ID:", decoded.id);

      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      console.error("❌ JWT Verification Failed:", error.message);
      res.status(401).json({ error: 'Not authorized, token failed' });
    }
  }
  if (!token) {
    console.log("⚠️ No token found in headers");
    res.status(401).json({ error: 'Not authorized, no token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Role ${req.user.role} is not authorized` });
    }
    next();
  };
};

module.exports = { protect, authorize };