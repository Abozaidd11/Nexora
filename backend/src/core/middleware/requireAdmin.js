/**
 * @fileoverview RequireAdmin Middleware
 * @module core/middleware/requireAdmin
 */

const { AuthError } = require('../errors');

/**
 * Middleware: allow access only if authenticated user has role === 'admin'
 * Must be used after the `authenticate` middleware.
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return next(new AuthError('Authentication required', 'AUTH_REQUIRED'));
  }

  if (req.user.role !== 'admin') {
    return next(new AuthError('Admin access required', 'FORBIDDEN'));
  }

  next();
};

module.exports = requireAdmin;
