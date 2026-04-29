/**
 * @fileoverview Configuration Index
 * @module config
 */

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5001,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce',
  // SECURITY: JWT_SECRET is now validated in core/security/jwt.js
 // No default fallback to prevent security issues
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  
  // Redis Configuration
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    db: process.env.REDIS_DB || 0
  },

  // Cache Configuration
  cache: {
    defaultTTL: 300, // 5 minutes
    productTTL: 600, // 10 minutes
    categoryTTL: 1800, // 30 minutes
    analyticsTTL: 300 // 5 minutes
  },

  // Rate Limiting Configuration
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
    authMaxRequests: 10,
    adminMaxRequests: 200
  }
};
