const express = require('express');
const router = express.Router();
const orderController = require('../modules/orders/controllers/orderController');
const { authenticate } = require('../core/middleware/auth');
const { requirePermission, requireAnyPermission } = require('../core/middleware/rbac');
const { validateStatusUpdate, validateCancellation } = require('../modules/orders/validators/orderValidator');

/**
 * Order Routes
 * 
 * All routes require authentication
 * Some routes require specific permissions
 */

/**
 * @route   POST /api/orders
 * @desc    Create order from request body (frontend localStorage cart)
 * @access  Private (Customer)
 */
router.post(
  '/',
  authenticate,
  requirePermission('order:create'),
  orderController.createFromBody
);

/**
 * @route   POST /api/orders/checkout
 * @desc    Create order from server-side cart
 * @access  Private (Customer)
 */
router.post(
  '/checkout',
  authenticate,
  requirePermission('order:create'),
  orderController.checkout
);

/**
 * @route   GET /api/orders/my-orders
 * @desc    Get current user's orders
 * @access  Private (requires order:read permission)
 */
router.get(
  '/my-orders',
  authenticate,
  requirePermission('order:read'),
  orderController.getMyOrders
);

/**
 * @route   GET /api/orders/my-orders/history
 * @desc    Get current user's full order history (completed + cancelled)
 * @access  Private (requires order:read permission)
 */
router.get(
  '/my-orders/history',
  authenticate,
  requirePermission('order:read'),
  async (req, res, next) => {
    req.query.status = req.query.status || 'DELIVERED,CANCELLED';
    next();
  },
  orderController.getMyOrders
);

/**
 * @route   GET /api/orders/admin/statistics
 * @desc    Get order statistics (Admin only)
 * @access  Private (requires order:manage permission)
 */
router.get(
  '/admin/statistics',
  authenticate,
  requirePermission('order:manage'),
  orderController.getStatistics
);

/**
 * @route   GET /api/orders/:id
 * @desc    Get order by ID
 * @access  Private (requires order:read permission)
 */
router.get(
  '/:id',
  authenticate,
  requirePermission('order:read'),
  orderController.getOrderById
);

/**
 * @route   GET /api/orders
 * @desc    Get all orders (Admin only)
 * @access  Private (requires order:manage permission)
 */
router.get(
  '/',
  authenticate,
  requirePermission('order:manage'),
  orderController.getAllOrders
);

/**
 * @route   PATCH /api/orders/:id/status
 * @desc    Update order status (Admin only)
 * @access  Private (requires order:update permission)
 */
router.patch(
  '/:id/status',
  authenticate,
  requirePermission('order:update'),
  validateStatusUpdate,
  orderController.updateOrderStatus
);

/**
 * @route   POST /api/orders/:id/cancel
 * @desc    Cancel order
 * @access  Private (customers: order:create + own order; staff: order:update / order:manage)
 */
router.post(
  '/:id/cancel',
  authenticate,
  requireAnyPermission('order:update', 'order:manage', 'order:create'),
  validateCancellation,
  orderController.cancelOrder
);

module.exports = router;
