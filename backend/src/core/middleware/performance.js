const compression = require('compression');
const helmet = require('helmet');
const logger = require('../utils/logger');

/**
 * Performance Middleware - Compression & Response Optimization
 */

/**
 * Setup compression middleware
 * Compresses responses with gzip/brotli
 */
function setupCompression() {
  return compression({
    // Compression level: 6 (balanced)
    level: 6,
    
    // Only compress responses larger than 1KB
    threshold: 1024,
    
    // Filter function - compress JSON, text, HTML, JavaScript, CSS
    filter: (req, res) => {
      if (req.headers['x-no-compression']) {
        return false;
      }
      
      return compression.filter(req, res);
    }
  });
}

/**
 * Setup security headers with Helmet
 */
function setupSecurityHeaders() {
  return helmet({
    // Content Security Policy
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"]
      }
    },
    
    // Hide X-Powered-By header
    hidePoweredBy: true,
    
    // Enable HSTS
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true
    },
    
    // Prevent MIME sniffing
    noSniff: true,
    
    // Enable XSS filter
    xssFilter: true,
    
    // Prevent clickjacking
    frameguard: {
      action: 'deny'
    },
    
    // Referrer policy
    referrerPolicy: {
      policy: 'strict-origin-when-cross-origin'
    }
  });
}

/**
 * Request size limiter
 */
function requestSizeLimiter(options = {}) {
  const {
    json = '10mb',
    urlencoded = '10mb',
    raw = '10mb'
  } = options;

  return {
    json: { limit: json },
    urlencoded: { limit: urlencoded, extended: true },
    raw: { limit: raw }
  };
}

/**
 * Response time tracker
 */
function responseTimeTracker() {
  return (req, res, next) => {
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;
      // Only set header if not already sent
      if (!res.headersSent) {
        res.set('X-Response-Time', `${duration}ms`);
      }
      // Log slow requests (>1s)
      if (duration > 1000) {
        logger.warn(`Slow request: ${req.method} ${req.path} - ${duration}ms`);
      }
    });

    next();
  };
}

/**
 * ETag support for caching
 */
function enableETag() {
  return (req, res, next) => {
    res.set('Cache-Control', 'public, max-age=300'); // 5 minutes
    next();
  };
}

/**
 * Query complexity limiter (prevent expensive queries)
 */
function queryComplexityLimiter() {
  return (req, res, next) => {
    const { limit, skip, sort } = req.query;

    // Limit max page size
    if (limit && parseInt(limit, 10) > 100) {
      req.query.limit = '100';
    }

    // Limit max skip
    if (skip && parseInt(skip, 10) > 10000) {
      return res.status(400).json({
        success: false,
        message: 'Maximum skip offset is 10000. Use cursor-based pagination for large datasets.'
      });
    }

    next();
  };
}

/**
 * Request sanitizer - remove null bytes
 */
function requestSanitizer() {
  return (req, res, next) => {
    // Sanitize query parameters
    if (req.query) {
      Object.keys(req.query).forEach(key => {
        if (typeof req.query[key] === 'string') {
          req.query[key] = req.query[key].replace(/\0/g, '');
        }
      });
    }

    // Sanitize body
    if (req.body) {
      req.body = sanitizeObject(req.body);
    }

    next();
  };
}

function sanitizeObject(obj) {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  const sanitized = Array.isArray(obj) ? [] : {};

  Object.keys(obj).forEach(key => {
    const value = obj[key];
    
    if (typeof value === 'string') {
      sanitized[key] = value.replace(/\0/g, '');
    } else if (typeof value === 'object') {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  });

  return sanitized;
}

module.exports = {
  setupCompression,
  setupSecurityHeaders,
  requestSizeLimiter,
  responseTimeTracker,
  enableETag,
  queryComplexityLimiter,
  requestSanitizer
};
