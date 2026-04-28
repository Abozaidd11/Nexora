const AnalyticsService = require('../services/AnalyticsService');
const asyncHandler = require('../../../core/middleware/asyncHandler');
const { sendSuccess } = require('../../../core/utils/response');

/**
 * Analytics Controller - Admin Dashboard Endpoints
 * 
 * Thin layer - all business logic in AnalyticsService
 */

/**
 * @route   GET /api/analytics/overview
 * @desc    Get analytics overview
 * @access  Private (Admin)
 */
exports.getOverview = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const [revenue, orders, products, users] = await Promise.all([
    AnalyticsService.getRevenueAnalytics(startDate, endDate),
    AnalyticsService.getOrderAnalytics(startDate, endDate),
    AnalyticsService.getProductAnalytics(10, startDate, endDate),
    AnalyticsService.getUserAnalytics()
  ]);

  sendSuccess(res, {
      revenue,
      orders,
      products,
      users
    }, 'Analytics overview retrieved successfully');
});

/**
 * @route   GET /api/analytics/revenue
 * @desc    Get revenue analytics
 * @access  Private (Admin)
 */
exports.getRevenue = asyncHandler(async (req, res) => {
  const { startDate, endDate, period } = req.query;

  const [metrics, trend] = await Promise.all([
    AnalyticsService.getRevenueAnalytics(startDate, endDate),
    period ? AnalyticsService.getRevenueTrend(period, startDate, endDate) : null
  ]);

  sendSuccess(res, {
      metrics,
      charts: {
        trend
      }
    }, 'Revenue analytics retrieved successfully');
});

/**
 * @route   GET /api/analytics/orders
 * @desc    Get order analytics
 * @access  Private (Admin)
 */
exports.getOrders = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const analytics = await AnalyticsService.getOrderAnalytics(startDate, endDate);

  sendSuccess(res, analytics, 'Order analytics retrieved successfully');
});

/**
 * @route   GET /api/analytics/products
 * @desc    Get product analytics
 * @access  Private (Admin)
 */
exports.getProducts = asyncHandler(async (req, res) => {
  const { startDate, endDate, limit } = req.query;

  const analytics = await AnalyticsService.getProductAnalytics(
    parseInt(limit) || 10,
    startDate,
    endDate
  );

  sendSuccess(res, analytics, 'Product analytics retrieved successfully');
});

/**
 * @route   GET /api/analytics/categories
 * @desc    Get category performance
 * @access  Private (Admin)
 */
exports.getCategories = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const performance = await AnalyticsService.getCategoryPerformance(startDate, endDate);

  sendSuccess(res, performance, 'Category analytics retrieved successfully');
});

/**
 * @route   GET /api/analytics/users
 * @desc    Get user analytics
 * @access  Private (Admin)
 */
exports.getUsers = asyncHandler(async (req, res) => {
  const analytics = await AnalyticsService.getUserAnalytics();

  sendSuccess(res, analytics, 'User analytics retrieved successfully');
});

/**
 * @route   GET /api/analytics/inventory
 * @desc    Get inventory analytics
 * @access  Private (Admin)
 */
exports.getInventory = asyncHandler(async (req, res) => {
  const analytics = await AnalyticsService.getInventoryAnalytics();

  sendSuccess(res, analytics, 'Inventory analytics retrieved successfully');
});

/**
 * @route   GET /api/analytics/dashboard
 * @desc    Get comprehensive dashboard data
 * @access  Private (Admin)
 */
exports.getDashboard = asyncHandler(async (req, res) => {
  const dashboard = await AnalyticsService.getDashboard();

  sendSuccess(res, dashboard, 'Dashboard data retrieved successfully');
});

/**
 * @route   DELETE /api/analytics/cache
 * @desc    Clear analytics cache
 * @access  Private (Admin)
 */
exports.clearCache = asyncHandler(async (req, res) => {
  AnalyticsService.clearCache();

  sendSuccess(res, null, 'Analytics cache cleared successfully');
});
