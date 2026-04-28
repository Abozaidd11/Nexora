const OrderService = require('../services/OrderService');
const asyncHandler = require('../../../core/middleware/asyncHandler');
const { sendSuccess } = require('../../../core/utils/response');
const { AuthError } = require('../../../core/errors');

function assertNotAdminOrderCustomer(req) {
  if (req.user?.role === 'admin') {
    throw new AuthError(
      'Store administrators cannot place or view personal customer orders. Use the admin panel.',
      'FORBIDDEN'
    );
  }
}

/**
 * Order Controller - HTTP Request Handlers
 * 
 * Thin layer - all business logic in OrderService
 */

/**
 * @route   POST /api/orders
 * @desc    Create order directly from request body (frontend localStorage cart)
 * @access  Private (Customer)
 */
exports.createFromBody = asyncHandler(async (req, res) => {
  assertNotAdminOrderCustomer(req);
  const order = await OrderService.createOrderFromBody(
    req.user.userId || req.user.id,
    req.body
  );
  sendSuccess(res, { order }, 'Order placed successfully', 201);
});

/**
 * @route   POST /api/orders/checkout
 * @desc    Create order from cart
 * @access  Private (Customer)
 */
exports.checkout = asyncHandler(async (req, res) => {
  assertNotAdminOrderCustomer(req);
  const order = await OrderService.createOrderFromCart(req.user.userId || req.user.id);

  sendSuccess(res, { order }, 'Order created successfully', 201);
});

/**
 * @route   GET /api/orders/my-orders
 * @desc    Get current user's orders
 * @access  Private (Customer)
 */
exports.getMyOrders = asyncHandler(async (req, res) => {
  assertNotAdminOrderCustomer(req);
  const { page, limit, status, sortBy } = req.query;

  const result = await OrderService.getUserOrders(req.user.userId || req.user.id, {
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10,
    status,
    sortBy
  });

  sendSuccess(res, result, 'Orders retrieved successfully');
});

/**
 * @route   GET /api/orders/:id
 * @desc    Get order by ID
 * @access  Private (Customer - own orders, Admin - all orders)
 */
exports.getOrderById = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  
  const order = await OrderService.getOrderById(
    req.params.id,
    req.user.userId || req.user.id,
    isAdmin
  );

  sendSuccess(res, { order }, 'Order retrieved successfully');
});

/**
 * @route   GET /api/orders
 * @desc    Get all orders (Admin only)
 * @access  Private (Admin)
 */
exports.getAllOrders = asyncHandler(async (req, res) => {
  const { page, limit, status, paymentStatus, sortBy } = req.query;

  const result = await OrderService.getAllOrders({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10,
    status,
    paymentStatus,
    sortBy
  });

  sendSuccess(res, result, 'Orders retrieved successfully');
});

/**
 * @route   PATCH /api/orders/:id/status
 * @desc    Update order status (Admin only)
 * @access  Private (Admin)
 */
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const order = await OrderService.updateOrderStatus(
    req.params.id,
    status,
    req.user.userId || req.user.id
  );

  sendSuccess(res, { order }, 'Order status updated successfully');
});

/**
 * @route   POST /api/orders/:id/cancel
 * @desc    Cancel order
 * @access  Private (Customer - own orders, Admin - all orders)
 */
exports.cancelOrder = asyncHandler(async (req, res) => {
  assertNotAdminOrderCustomer(req);
  const { reason } = req.body;

  const order = await OrderService.cancelOrder(
    req.params.id,
    req.user.userId || req.user.id,
    reason || 'Customer requested cancellation',
    false
  );

  sendSuccess(res, { order }, 'Order cancelled successfully');
});

/**
 * @route   GET /api/orders/admin/statistics
 * @desc    Get order statistics (Admin only)
 * @access  Private (Admin)
 */
exports.getStatistics = asyncHandler(async (req, res) => {
  const stats = await OrderService.getStatistics();

  sendSuccess(res, stats, 'Statistics retrieved successfully');
});
