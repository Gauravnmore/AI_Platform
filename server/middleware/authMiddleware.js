const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// ─────────────────────────────────────────
// Protect middleware — verify JWT token
// ─────────────────────────────────────────
const protect = async (req, res, next) => {
  let token;

  // Extract token from Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Reject if no token provided
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Please login first.',
    });
  }

  try {
    // Verify token and decode user ID
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user from database
    req.user = await User.findById(decoded.id).select('-password');

    // Reject if user no longer exists
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Please login again.',
      });
    }

    // Attach user to request and proceed
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Session expired. Please login again.',
    });
  }
};

module.exports = { protect };