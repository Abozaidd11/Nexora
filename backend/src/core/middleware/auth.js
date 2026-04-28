/**
 * @fileoverview Authentication Middleware
 * @module core/middleware/auth
 */

const { verifyToken } = require('../security/jwt');
const { AuthError } = require('../errors');
const userRepository = require('../../modules/users/repositories/UserRepository');

/**
 * Authenticate user using JWT
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthError('No token provided', 'TOKEN_REQUIRED');
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = verifyToken(token);

    // Get user from database
    const user = await userRepository.findById(decoded.userId);

    if (!user) {
      throw new AuthError('User not found', 'USER_NOT_FOUND');
    }

    // Check account status
    if (user.accountStatus !== 'active') {
      throw new AuthError('Account is not active', 'ACCOUNT_INACTIVE');
    }

    // Attach user to request
    req.user = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Authorize user by role
 * @param {...string} roles - Allowed roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new AuthError('Authentication required', 'AUTH_REQUIRED');
    }

    if (!roles.includes(req.user.role)) {
      throw new AuthError('Insufficient permissions', 'FORBIDDEN');
    }

    next();
  };
};

module.exports = { authenticate, authorize };
