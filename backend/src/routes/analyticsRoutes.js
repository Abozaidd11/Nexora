const express = require('express');
const router = express.Router();
const analyticsController = require('../modules/analytics/controllers/analyticsController');
const { authenticate } = require('../core/middleware/auth');
const { requirePermission } = require('../core/middleware/rbac');

/**
 * Analytics Routes - Admin Intelligence Layer
 * 
 * All routes require authentication + analytics:view permission
 */

/**
 * @route   GET /api/analytics/dashboard
 * @desc    Get comprehensive dashboard overview
 * @access  Private (Admin - analytics:view)
 */
router.get(
  '/dashboard',
  authenticate,
  requirePermission('analytics:view'),
  analyticsController.getDashboard
);

/**
 * @route   GET /api/analytics/overview
 * @desc    Get analytics overview with filters
 * @access  Private (Admin - analytics:view)
 */
router.get(
  '/overview',
  authenticate,
  requirePermission('analytics:view'),
  analyticsController.getOverview
);

/**
 * @route   GET /api/analytics/revenue
 * @desc    Get revenue analytics and trends
 * @access  Private (Admin - analytics:view)
 */
router.get(
  '/revenue',
  authenticate,
  requirePermission('analytics:view'),
  analyticsController.getRevenue
);

/**
 * @route   GET /api/analytics/orders
 * @desc    Get order analytics
 * @access  Private (Admin - analytics:view)
 */
router.get(
  '/orders',
  authenticate,
  requirePermission('analytics:view'),
  analyticsController.getOrders
);

/**
 * @route   GET /api/analytics/products
 * @desc    Get product analytics
 * @access  Private (Admin - analytics:view)
 */
router.get(
  '/products',
  authenticate,
  requirePermission('analytics:view'),
  analyticsController.getProducts
);

/**
 * @route   GET /api/analytics/categories
 * @desc    Get category performance analytics
 * @access  Private (Admin - analytics:view)
 */
router.get(
  '/categories',
  authenticate,
  requirePermission('analytics:view'),
  analyticsController.getCategories
);

/**
 * @route   GET /api/analytics/users
 * @desc    Get user analytics
 * @access  Private (Admin - analytics:view)
 */
router.get(
  '/users',
  authenticate,
  requirePermission('analytics:view'),
  analyticsController.getUsers
);

/**
 * @route   GET /api/analytics/inventory
 * @desc    Get inventory analytics
 * @access  Private (Admin - analytics:view)
 */
router.get(
  '/inventory',
  authenticate,
  requirePermission('analytics:view'),
  analyticsController.getInventory
);

/**
 * @route   DELETE /api/analytics/cache
 * @desc    Clear analytics cache
 * @access  Private (Admin - analytics:manage)
 */
router.delete(
  '/cache',
  authenticate,
  requirePermission('analytics:manage'),
  analyticsController.clearCache
);

module.exports = router;
