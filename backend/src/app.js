/**
 * @fileoverview Express Application Configuration
 * @module app
 * 
 * Production-hardened Express app with:
 * - Distributed Redis caching
 * - BullMQ async processing
 * - WebSocket real-time updates
 * - Circuit breakers for fault tolerance
 * - Compression & performance optimization
 * - Security hardening
 */

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./core/middleware/errorHandler');
const swaggerSpec = require('./config/swagger');

// Performance & Security Middleware
const {
  setupCompression,
  setupSecurityHeaders,
  responseTimeTracker,
  queryComplexityLimiter,
  requestSanitizer
} = require('./core/middleware/performance');

// Rate Limiting (in-memory — works without Redis)
const { apiLimiter } = require('./core/middleware/rateLimiter');

const app = express();

// Response time tracking
app.use(responseTimeTracker());

// Compression middleware (gzip/brotli)
app.use(setupCompression());

// Security headers (Helmet with full CSP)
app.use(setupSecurityHeaders());

// CORS
const runtimePort = process.env.PORT || 5001;
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  process.env.API_BASE_URL?.replace(/\/api\/?$/, ''),
  `http://localhost:${runtimePort}`,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:3000',
  'http://localhost:5001',
].filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (Postman, curl, etc.)
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
}));

// Body parsers with size limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser());

// Request sanitizer
app.use(requestSanitizer());

// Query complexity limiter
app.use(queryComplexityLimiter());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rate limiting (in-memory; auth routes use authLimiter on authRoutes.js)
app.use('/api', apiLimiter);

// Static file serving for uploaded product images
// Override CORP header so the browser (different port) can load images cross-origin
app.use('/uploads', (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
});
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Routes
app.use('/api', routes);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
