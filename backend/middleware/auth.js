const User = require('../models/user.model');

/**
 * Centralized Authentication Middleware
 * Validates session token from Authorization: Bearer <token> header only.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1]?.trim();
    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Invalid token format.' });
    }

    const user = await User.findOne({ token, active: true });
    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired session. Please log in again.' });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authMiddleware;
