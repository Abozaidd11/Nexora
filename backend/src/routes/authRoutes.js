/**
 * @fileoverview Authentication Routes
 * @module routes/authRoutes
 */

const express = require('express');
const router = express.Router();
const authController = require('../modules/auth/controllers/authController');
const { validateRegister, validateLogin } = require('../modules/auth/validators/authValidator');
const { authenticate } = require('../core/middleware/auth');
const { authLimiter } = require('../core/middleware/rateLimiter');
const asyncHandler = require('../core/middleware/asyncHandler');

// Public routes (with rate limiting)
router.post('/register', authLimiter, asyncHandler(validateRegister), authController.register);
router.post('/login', authLimiter, asyncHandler(validateLogin), authController.login);
router.post('/refresh', authController.refresh);
router.post('/verify-email', authController.verifyEmail);

// Protected routes
router.post('/logout', authenticate, authController.logout);

module.exports = router;
