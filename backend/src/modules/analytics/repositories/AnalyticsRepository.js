const Order = require('../../orders/models/Order');
const Product = require('../../products/models/Product');
const Category = require('../../categories/models/Category');
const User = require('../../users/models/User');
const Cart = require('../../cart/models/Cart');
const {
  getDateRangeFilter,
  getDateRanges,
  formatAggregationResult,
  createRevenuePipeline,
  createTopProductsPipeline,
  createOrdersByStatusPipeline,
  createRevenueTrendPipeline,
  createCategoryPerformancePipeline,
  createUserActivityPipeline,
  createConversionMetrics
} = require('../utils/aggregationHelpers');

/**
 * Analytics Repository - Database-Layer Analytics
 * 
 * All MongoDB aggregation pipelines executed here
 * NO business logic - only data retrieval
 */

class AnalyticsRepository {
  /**
   * Get revenue metrics
   */
  async getRevenueMetrics(startDate = null, endDate = null) {
    const dateFilter = getDateRangeFilter(startDate, endDate);
    const ranges = getDateRanges();

    // Parallel aggregation queries for efficiency
    const [
      totalStats,
      todayStats,
      thisMonthStats,
      lastMonthStats
    ] = await Promise.all([
      // Total revenue (all time)
      Order.aggregate(createRevenuePipeline(dateFilter)),
      
      // Today's revenue
      Order.aggregate(createRevenuePipeline({
        createdAt: { $gte: ranges.today.start, $lte: ranges.today.end }
      })),
      
      // This month's revenue
      Order.aggregate(createRevenuePipeline({
        createdAt: { $gte: ranges.thisMonth.start, $lte: ranges.thisMonth.end }
      })),
      
      // Last month's revenue
      Order.aggregate(createRevenuePipeline({
        createdAt: { $gte: ranges.lastMonth.start, $lte: ranges.lastMonth.end }
      }))
    ]);

    return {
      total: formatAggregationResult(totalStats, { totalRevenue: 0, orderCount: 0, averageOrderValue: 0 }),
      today: formatAggregationResult(todayStats, { totalRevenue: 0, orderCount: 0, averageOrderValue: 0 }),
      thisMonth: formatAggregationResult(thisMonthStats, { totalRevenue: 0, orderCount: 0, averageOrderValue: 0 }),
      lastMonth: formatAggregationResult(lastMonthStats, { totalRevenue: 0, orderCount: 0, averageOrderValue: 0 })
    };
  }

  /**
   * Get revenue trend over time
   */
  async getRevenueTrend(period = 'day', startDate = null, endDate = null) {
    const dateFilter = getDateRangeFilter(startDate, endDate);
    
    return await Order.aggregate(createRevenueTrendPipeline(period, dateFilter));
  }

  /**
   * Get order statistics
   */
  async getOrderStatistics(startDate = null, endDate = null) {
    const dateFilter = getDateRangeFilter(startDate, endDate);
    const ranges = getDateRanges();

    const [
      totalOrders,
      ordersByStatus,
      todayOrders,
      thisMonthOrders,
      conversionMetrics
    ] = await Promise.all([
      // Total order count
      Order.countDocuments(dateFilter),
      
      // Orders grouped by status
      Order.aggregate(createOrdersByStatusPipeline(dateFilter)),
      
      // Today's orders
      Order.countDocuments({
        createdAt: { $gte: ranges.today.start, $lte: ranges.today.end }
      }),
      
      // This month's orders
      Order.countDocuments({
        createdAt: { $gte: ranges.thisMonth.start, $lte: ranges.thisMonth.end }
      }),
      
      // Conversion rate
      createConversionMetrics(Order, Cart)
    ]);

    return {
      total: totalOrders,
      today: todayOrders,
      thisMonth: thisMonthOrders,
      byStatus: ordersByStatus,
      conversion: conversionMetrics
    };
  }

  /**
   * Get product analytics
   */
  async getProductAnalytics(limit = 10, startDate = null, endDate = null) {
    const dateFilter = getDateRangeFilter(startDate, endDate);

    const [
      topProducts,
      lowStockProducts,
      totalProducts,
      activeProducts
    ] = await Promise.all([
      // Top selling products
      Order.aggregate(createTopProductsPipeline(limit, dateFilter)),
      
      // Low stock products (stock < 10)
      Product.find({ stock: { $lt: 10, $gte: 0 }, isActive: true })
        .select('name stock price category')
        .populate('category', 'name')
        .sort({ stock: 1 })
        .limit(limit)
        .lean(),
      
      // Total products
      Product.countDocuments({ isActive: true }),
      
      // Active products (in stock)
      Product.countDocuments({ stock: { $gt: 0 }, isActive: true })
    ]);

    return {
      topSelling: topProducts,
      lowStock: lowStockProducts,
      total: totalProducts,
      inStock: activeProducts,
      outOfStock: totalProducts - activeProducts
    };
  }

  /**
   * Get category performance
   */
  async getCategoryPerformance(startDate = null, endDate = null) {
    const dateFilter = getDateRangeFilter(startDate, endDate);
    
    const [categoryStats, totalCategories] = await Promise.all([
      Order.aggregate(createCategoryPerformancePipeline(dateFilter)),
      Category.countDocuments({ isActive: true })
    ]);

    return {
      performance: categoryStats,
      totalCategories
    };
  }

  /**
   * Get user analytics
   */
  async getUserAnalytics() {
    const ranges = getDateRanges();
    const customerFilter = { role: 'customer' };

    const [
      userActivity,
      recentRegistrations,
      usersWithOrders
    ] = await Promise.all([
      // User activity aggregation
      User.aggregate([
        { $match: customerFilter },
        ...createUserActivityPipeline(30)
      ]),
      
      // Recent registrations (last 7 days)
      User.countDocuments({
        ...customerFilter,
        createdAt: { $gte: ranges.last7Days.start }
      }),
      
      // Users who have placed orders
      Order.distinct('user').then(async (userIds) => {
        if (!userIds || userIds.length === 0) return [];
        const customers = await User.find({ _id: { $in: userIds }, role: 'customer' }).select('_id').lean();
        return customers.map((u) => String(u._id));
      })
    ]);

    const activityStats = userActivity[0] || {};

    return {
      total: activityStats.totalUsers?.[0]?.count || 0,
      active: activityStats.activeUsers?.[0]?.count || 0,
      new: activityStats.newUsers?.[0]?.count || 0,
      byRole: activityStats.byRole || [],
      recentRegistrations,
      customersWithOrders: usersWithOrders.length
    };
  }

  /**
   * Get inventory analytics
   */
  async getInventoryAnalytics() {
    const [
      totalStock,
      averageStock,
      stockByCategory
    ] = await Promise.all([
      // Total stock value
      Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            totalValue: { $sum: { $multiply: ['$stock', '$price'] } },
            totalUnits: { $sum: '$stock' }
          }
        }
      ]),
      
      // Average stock per product
      Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            averageStock: { $avg: '$stock' }
          }
        }
      ]),
      
      // Stock by category
      Product.aggregate([
        { $match: { isActive: true } },
        {
          $lookup: {
            from: 'categories',
            localField: 'category',
            foreignField: '_id',
            as: 'categoryInfo'
          }
        },
        { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: '$categoryInfo._id',
            categoryName: { $first: '$categoryInfo.name' },
            totalStock: { $sum: '$stock' },
            totalValue: { $sum: { $multiply: ['$stock', '$price'] } },
            productCount: { $sum: 1 }
          }
        },
        { $sort: { totalValue: -1 } }
      ])
    ]);

    return {
      totalValue: formatAggregationResult(totalStock, { totalValue: 0, totalUnits: 0 }),
      averageStock: formatAggregationResult(averageStock, { averageStock: 0 }),
      byCategory: stockByCategory
    };
  }

  /**
   * Get comprehensive dashboard overview
   */
  async getDashboardOverview() {
    const ranges = getDateRanges();

    // Execute all analytics in parallel for maximum performance
    const [
      revenue,
      orders,
      products,
      users,
      recentOrders
    ] = await Promise.all([
      this.getRevenueMetrics(),
      this.getOrderStatistics(),
      this.getProductAnalytics(5),
      this.getUserAnalytics(),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(10)
        .select('orderNumber total status createdAt')
        .lean()
    ]);

    return {
      revenue,
      orders,
      products,
      users,
      recentOrders
    };
  }
}

module.exports = new AnalyticsRepository();
