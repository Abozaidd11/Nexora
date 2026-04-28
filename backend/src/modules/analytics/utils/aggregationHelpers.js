/**
 * Aggregation Helpers - Reusable Pipeline Builders
 * 
 * Production-optimized MongoDB aggregation utilities
 * All database-heavy computation happens here
 */

/**
 * Create date range filter for aggregation
 */
exports.getDateRangeFilter = (startDate, endDate, dateField = 'createdAt') => {
  const filter = {};
  
  if (startDate || endDate) {
    filter[dateField] = {};
    if (startDate) filter[dateField].$gte = new Date(startDate);
    if (endDate) filter[dateField].$lte = new Date(endDate);
  }
  
  return filter;
};

/**
 * Get predefined date ranges
 */
exports.getDateRanges = () => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
  
  const thisYearStart = new Date(now.getFullYear(), 0, 1);
  const last30Days = new Date(now);
  last30Days.setDate(last30Days.getDate() - 30);
  
  const last7Days = new Date(now);
  last7Days.setDate(last7Days.getDate() - 7);

  return {
    today: { start: today, end: now },
    yesterday: { start: yesterday, end: today },
    thisMonth: { start: thisMonthStart, end: now },
    lastMonth: { start: lastMonthStart, end: lastMonthEnd },
    thisYear: { start: thisYearStart, end: now },
    last30Days: { start: last30Days, end: now },
    last7Days: { start: last7Days, end: now }
  };
};

/**
 * Group by time period (day, month, year)
 */
exports.getTimeGrouping = (period = 'day', dateField = 'createdAt') => {
  const groupings = {
    day: {
      _id: {
        year: { $year: `$${dateField}` },
        month: { $month: `$${dateField}` },
        day: { $dayOfMonth: `$${dateField}` }
      }
    },
    month: {
      _id: {
        year: { $year: `$${dateField}` },
        month: { $month: `$${dateField}` }
      }
    },
    year: {
      _id: {
        year: { $year: `$${dateField}` }
      }
    }
  };

  return groupings[period] || groupings.day;
};

/**
 * Format aggregation result with proper defaults
 */
exports.formatAggregationResult = (result, defaultValue = 0) => {
  if (!result || result.length === 0) {
    return defaultValue;
  }
  
  return result[0];
};

/**
 * Create revenue aggregation pipeline
 */
exports.createRevenuePipeline = (matchStage = {}) => {
  return [
    { $match: { status: 'DELIVERED', ...matchStage } },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$total' },
        orderCount: { $sum: 1 },
        averageOrderValue: { $avg: '$total' }
      }
    }
  ];
};

/**
 * Create top products pipeline
 */
exports.createTopProductsPipeline = (limit = 10, matchStage = {}) => {
  return [
    { $match: { status: { $in: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] }, ...matchStage } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.productId',
        productName: { $first: '$items.name' },
        totalQuantity: { $sum: '$items.quantity' },
        totalRevenue: { $sum: '$items.subtotal' },
        orderCount: { $sum: 1 }
      }
    },
    { $sort: { totalRevenue: -1 } },
    { $limit: limit },
    {
      $project: {
        _id: 1,
        productName: 1,
        totalQuantity: 1,
        totalRevenue: 1,
        orderCount: 1,
        averagePrice: { $divide: ['$totalRevenue', '$totalQuantity'] }
      }
    }
  ];
};

/**
 * Create orders by status pipeline
 */
exports.createOrdersByStatusPipeline = (matchStage = {}) => {
  return [
    { $match: matchStage },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$total' }
      }
    },
    { $sort: { count: -1 } }
  ];
};

/**
 * Create revenue trend pipeline
 */
exports.createRevenueTrendPipeline = (period = 'day', matchStage = {}) => {
  const timeGrouping = exports.getTimeGrouping(period);
  
  return [
    { $match: { status: { $in: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] }, ...matchStage } },
    {
      $group: {
        ...timeGrouping,
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
        averageOrderValue: { $avg: '$total' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
  ];
};

/**
 * Create category performance pipeline
 */
exports.createCategoryPerformancePipeline = (matchStage = {}) => {
  return [
    { $match: { status: { $in: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] }, ...matchStage } },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'products',
        localField: 'items.productId',
        foreignField: '_id',
        as: 'product'
      }
    },
    { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: 'categories',
        localField: 'product.category',
        foreignField: '_id',
        as: 'category'
      }
    },
    { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: '$category._id',
        categoryName: { $first: '$category.name' },
        totalRevenue: { $sum: '$items.subtotal' },
        totalQuantity: { $sum: '$items.quantity' },
        orderCount: { $sum: 1 }
      }
    },
    { $sort: { totalRevenue: -1 } }
  ];
};

/**
 * Create user activity pipeline
 */
exports.createUserActivityPipeline = (days = 30) => {
  const dateThreshold = new Date();
  dateThreshold.setDate(dateThreshold.getDate() - days);
  
  return [
    {
      $facet: {
        totalUsers: [
          { $count: 'count' }
        ],
        activeUsers: [
          { $match: { updatedAt: { $gte: dateThreshold } } },
          { $count: 'count' }
        ],
        newUsers: [
          { $match: { createdAt: { $gte: dateThreshold } } },
          { $count: 'count' }
        ],
        byRole: [
          {
            $group: {
              _id: '$role',
              count: { $sum: 1 }
            }
          }
        ]
      }
    }
  ];
};

/**
 * Create conversion rate pipeline (orders vs active carts)
 */
exports.createConversionMetrics = async (Order, Cart) => {
  const [orderCount, cartCount] = await Promise.all([
    Order.countDocuments({ status: { $ne: 'CANCELLED' } }),
    Cart.countDocuments({ 'items.0': { $exists: true } }) // Non-empty carts
  ]);

  const conversionRate = cartCount > 0 ? (orderCount / (orderCount + cartCount)) * 100 : 0;

  return {
    totalOrders: orderCount,
    activeCarts: cartCount,
    conversionRate: parseFloat(conversionRate.toFixed(2))
  };
};
