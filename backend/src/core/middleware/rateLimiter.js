/**
 * @fileoverview Rate Limiting Middleware
 * @module core/middleware/rateLimiter
 */

const rateLimit = require('express-rate-limit');

const isDev = process.env.NODE_ENV !== 'production';
const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000;

/**
 * Rate limiter for authentication routes (login, register, refresh)
 */
const authLimiter = rateLimit({
  windowMs,
  max: isDev
    ? 500
    : Number(process.env.RATE_LIMIT_AUTH_MAX) || 50,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later',
    code: 'RATE_LIMIT_EXCEEDED',
    timestamp: new Date().toISOString()
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * General API rate limiter — skips /auth/* (those use authLimiter on the route)
 */
const apiLimiter = rateLimit({
  windowMs,
  max: isDev
    ? 10000
    : Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  skip: (req) => {
    const path = req.path || '';
    return path.startsWith('/auth') || path === '/health';
  },
  message: {
    success: false,
    message: 'Too many requests, please slow down',
    code: 'RATE_LIMIT_EXCEEDED',
    timestamp: new Date().toISOString()
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = { authLimiter, apiLimiter };
