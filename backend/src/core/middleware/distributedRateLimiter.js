const CacheService = require('../../modules/cache/CacheService');
const logger = require('../utils/logger');

/**
 * Distributed Rate Limiter using Redis
 * 
 * Replaces in-memory rate limiter with distributed Redis-based limiter
 * Enables horizontal scaling - rate limits shared across all servers
 */

/**
 * Create distributed rate limiter middleware
 */
function createRateLimiter(options = {}) {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100, // Max requests per window
    keyPrefix = 'ratelimit',
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    handler = null,
    keyGenerator = null
  } = options;

  return async (req, res, next) => {
    try {
      // Generate key for this request
      const key = keyGenerator 
        ? keyGenerator(req) 
        : `${keyPrefix}:${req.ip || req.connection.remoteAddress}`;

      // Get current count from Redis
      const current = await CacheService.get(key);
      const count = current ? parseInt(current, 10) : 0;

      // Check if limit exceeded
      if (count >= max) {
        const resetTime = await CacheService.ttl(key);
        
        res.set({
          'X-RateLimit-Limit': max,
          'X-RateLimit-Remaining': 0,
          'X-RateLimit-Reset': new Date(Date.now() + resetTime * 1000).toISOString()
        });

        if (handler) {
          return handler(req, res, next);
        }

        return res.status(429).json({
          success: false,
          message: 'Too many requests, please try again later.',
          retryAfter: `${Math.ceil(resetTime / 60)} minutes`
        });
      }

      // Increment counter
      if (count === 0) {
        // First request in window - set with TTL
        await CacheService.set(key, '1', Math.floor(windowMs / 1000));
      } else {
        // Increment existing counter
        await CacheService.incr(key);
      }

      const remaining = max - (count + 1);
      const resetTime = await CacheService.ttl(key);

      res.set({
        'X-RateLimit-Limit': max,
        'X-RateLimit-Remaining': Math.max(0, remaining),
        'X-RateLimit-Reset': new Date(Date.now() + resetTime * 1000).toISOString()
      });

      // Handle response tracking
      if (skipSuccessfulRequests || skipFailedRequests) {
        const originalSend = res.send;
        res.send = function (data) {
          const shouldSkip =
            (skipSuccessfulRequests && res.statusCode < 400) ||
            (skipFailedRequests && res.statusCode >= 400);

          if (shouldSkip) {
            CacheService.decr(key);
          }

          res.send = originalSend;
          return res.send(data);
        };
      }

      next();
    } catch (error) {
      // If Redis fails, allow request (fail open)
      logger.error('Rate limiter error:', error.message);
      next();
    }
  };
}

/**
 * Strict rate limiter for authentication endpoints
 */
const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 login attempts per 15 minutes
  keyPrefix: 'ratelimit:auth',
  keyGenerator: (req) => `ratelimit:auth:${req.ip}:${req.body.email || 'unknown'}`,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please try again later.',
      retryAfter: '15 minutes'
    });
  }
});

/**
 * General API rate limiter
 */
const apiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
  keyPrefix: 'ratelimit:api'
});

/**
 * Strict rate limiter for admin routes
 */
const adminRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 200, // Higher limit for admin users
  keyPrefix: 'ratelimit:admin'
});

/**
 * Per-user rate limiter (requires authentication)
 */
function createUserRateLimiter(options = {}) {
  return createRateLimiter({
    ...options,
    keyGenerator: (req) => `ratelimit:user:${req.user?.id || req.ip}`
  });
}

module.exports = {
  createRateLimiter,
  authRateLimiter,
  apiRateLimiter,
  adminRateLimiter,
  createUserRateLimiter
};
