const express = require('express');
const router = express.Router();
const healthController = require('../modules/health/controllers/healthController');
const { authenticate } = require('../core/middleware/auth');
const { requirePermission } = require('../core/middleware/rbac');

/**
 * Health Check Routes
 * 
 * Public endpoints for monitoring system health
 */

/**
 * @route   GET /api/health
 * @desc    Overall system health
 * @access  Public
 */
router.get('/', healthController.getHealth);

/**
 * @route   GET /api/health/db
 * @desc    Database health
 * @access  Public
 */
router.get('/db', healthController.getDatabaseHealth);

/**
 * @route   GET /api/health/redis
 * @desc    Redis health
 * @access  Public
 */
router.get('/redis', healthController.getRedisHealth);

/**
 * @route   GET /api/health/queue
 * @desc    Queue system health
 * @access  Public
 */
router.get('/queue', healthController.getQueueHealth);

/**
 * @route   GET /api/health/metrics
 * @desc    Detailed system metrics (Admin only)
 * @access  Private (Admin)
 */
router.get(
  '/metrics',
  authenticate,
  requirePermission('analytics:view'),
  healthController.getMetrics
);

module.exports = router;
