const AnalyticsRepository = require('../repositories/AnalyticsRepository');
const { getDateRanges } = require('../utils/aggregationHelpers');

/**
 * Analytics Service - Business Intelligence Layer
 * 
 * Orchestrates analytics operations
 * Adds business logic on top of repository data
 * Implements lightweight in-memory caching
 */

class AnalyticsService {
  constructor() {
    // In-memory cache (simple request-level memoization)
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Get from cache or execute function
   */
  async getOrCache(key, fn) {
    const cached = this.cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    const data = await fn();
    this.cache.set(key, { data, timestamp: Date.now() });
    
    // Auto-cleanup old cache entries
    if (this.cache.size > 100) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }

    return data;
  }

  /**
   * Clear cache
   */
  clearCache(key = null) {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }

  /**
   * Get revenue analytics
   */
  async getRevenueAnalytics(startDate = null, endDate = null) {
    const cacheKey = `revenue:${startDate}:${endDate}`;
    
    return await this.getOrCache(cacheKey, async () => {
      const metrics = await AnalyticsRepository.getRevenueMetrics(startDate, endDate);
      
      // Calculate growth percentages
      const todayVsYesterday = this.calculateGrowth(
        metrics.today.totalRevenue,
        metrics.total.totalRevenue / 365 // Rough daily average
      );

      const thisMonthVsLastMonth = this.calculateGrowth(
        metrics.thisMonth.totalRevenue,
        metrics.lastMonth.totalRevenue
      );

      return {
        summary: {
          totalRevenue: metrics.total.totalRevenue,
          todayRevenue: metrics.today.totalRevenue,
          monthRevenue: metrics.thisMonth.totalRevenue,
          averageOrderValue: metrics.total.averageOrderValue
        },
        growth: {
          daily: todayVsYesterday,
          monthly: thisMonthVsLastMonth
        },
        comparison: {
          thisMonth: metrics.thisMonth,
          lastMonth: metrics.lastMonth
        }
      };
    });
  }

  /**
   * Get revenue trend
   */
  async getRevenueTrend(period = 'day', startDate = null, endDate = null) {
    const cacheKey = `trend:${period}:${startDate}:${endDate}`;
    
    return await this.getOrCache(cacheKey, async () => {
      const trend = await AnalyticsRepository.getRevenueTrend(period, startDate, endDate);
      
      return {
        period,
        data: trend.map(item => ({
          date: this.formatDateFromGrouping(item._id),
          revenue: item.revenue,
          orders: item.orders,
          averageOrderValue: item.averageOrderValue
        }))
      };
    });
  }

  /**
   * Get order analytics
   */
  async getOrderAnalytics(startDate = null, endDate = null) {
    const cacheKey = `orders:${startDate}:${endDate}`;
    
    return await this.getOrCache(cacheKey, async () => {
      const stats = await AnalyticsRepository.getOrderStatistics(startDate, endDate);
      
      // Transform status data
      const statusBreakdown = {};
      stats.byStatus.forEach(item => {
        statusBreakdown[item._id] = {
          count: item.count,
          value: item.totalValue
        };
      });

      return {
        summary: {
          totalOrders: stats.total,
          todayOrders: stats.today,
          monthOrders: stats.thisMonth
        },
        statusBreakdown,
        conversion: stats.conversion,
        insights: this.generateOrderInsights(stats)
      };
    });
  }

  /**
   * Get product analytics
   */
  async getProductAnalytics(limit = 10, startDate = null, endDate = null) {
    const cacheKey = `products:${limit}:${startDate}:${endDate}`;
    
    return await this.getOrCache(cacheKey, async () => {
      const analytics = await AnalyticsRepository.getProductAnalytics(limit, startDate, endDate);
      
      return {
        topSelling: analytics.topSelling,
        lowStock: analytics.lowStock,
        summary: {
          totalProducts: analytics.total,
          inStock: analytics.inStock,
          outOfStock: analytics.outOfStock,
          stockRate: analytics.total > 0 
            ? ((analytics.inStock / analytics.total) * 100).toFixed(2) 
            : 0
        },
        alerts: this.generateProductAlerts(analytics.lowStock)
      };
    });
  }

  /**
   * Get category performance
   */
  async getCategoryPerformance(startDate = null, endDate = null) {
    const cacheKey = `categories:${startDate}:${endDate}`;
    
    return await this.getOrCache(cacheKey, async () => {
      const performance = await AnalyticsRepository.getCategoryPerformance(startDate, endDate);
      
      return {
        categories: performance.performance.map(cat => ({
          id: cat._id,
          name: cat.categoryName || 'Uncategorized',
          revenue: cat.totalRevenue,
          quantity: cat.totalQuantity,
          orders: cat.orderCount,
          averageOrderValue: cat.orderCount > 0 ? cat.totalRevenue / cat.orderCount : 0
        })),
        totalCategories: performance.totalCategories
      };
    });
  }

  /**
   * Get user analytics
   */
  async getUserAnalytics() {
    const cacheKey = 'users:analytics';
    
    return await this.getOrCache(cacheKey, async () => {
      const analytics = await AnalyticsRepository.getUserAnalytics();
      
      // Calculate engagement rate
      const engagementRate = analytics.total > 0
        ? ((analytics.customersWithOrders / analytics.total) * 100).toFixed(2)
        : 0;

      const activeRate = analytics.total > 0
        ? ((analytics.active / analytics.total) * 100).toFixed(2)
        : 0;

      return {
        summary: {
          totalUsers: analytics.total,
          activeUsers: analytics.active,
          newUsers: analytics.new,
          customersWithOrders: analytics.customersWithOrders
        },
        metrics: {
          engagementRate: parseFloat(engagementRate),
          activeRate: parseFloat(activeRate)
        },
        byRole: analytics.byRole,
        growth: {
          recentRegistrations: analytics.recentRegistrations
        }
      };
    });
  }

  /**
   * Get inventory analytics
   */
  async getInventoryAnalytics() {
    const cacheKey = 'inventory:analytics';
    
    return await this.getOrCache(cacheKey, async () => {
      const inventory = await AnalyticsRepository.getInventoryAnalytics();
      
      return {
        summary: {
          totalValue: inventory.totalValue.totalValue,
          totalUnits: inventory.totalValue.totalUnits,
          averageStock: inventory.averageStock.averageStock
        },
        byCategory: inventory.byCategory.map(cat => ({
          categoryId: cat._id,
          categoryName: cat.categoryName || 'Uncategorized',
          stockUnits: cat.totalStock,
          stockValue: cat.totalValue,
          productCount: cat.productCount
        }))
      };
    });
  }

  /**
   * Get comprehensive dashboard
   */
  async getDashboard() {
    const cacheKey = 'dashboard:overview';
    
    return await this.getOrCache(cacheKey, async () => {
      const overview = await AnalyticsRepository.getDashboardOverview();
      
      return {
        revenue: {
          total: overview.revenue.total.totalRevenue,
          today: overview.revenue.today.totalRevenue,
          thisMonth: overview.revenue.thisMonth.totalRevenue,
          averageOrderValue: overview.revenue.total.averageOrderValue
        },
        orders: {
          total: overview.orders.total,
          today: overview.orders.today,
          thisMonth: overview.orders.thisMonth,
          conversionRate: overview.orders.conversion.conversionRate
        },
        products: {
          total: overview.products.total,
          inStock: overview.products.inStock,
          topSelling: overview.products.topSelling.slice(0, 5),
          lowStock: overview.products.lowStock.slice(0, 5)
        },
        users: {
          total: overview.users.total,
          active: overview.users.active,
          new: overview.users.new
        },
        recentOrders: overview.recentOrders
      };
    });
  }

  /**
   * Calculate growth percentage
   */
  calculateGrowth(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return parseFloat((((current - previous) / previous) * 100).toFixed(2));
  }

  /**
   * Format date from aggregation grouping
   */
  formatDateFromGrouping(grouping) {
    const { year, month, day } = grouping;
    if (day) {
      return new Date(year, month - 1, day).toISOString().split('T')[0];
    } else if (month) {
      return `${year}-${String(month).padStart(2, '0')}`;
    }
    return String(year);
  }

  /**
   * Generate order insights
   */
  generateOrderInsights(stats) {
    const insights = [];

    // Conversion rate insight
    if (stats.conversion.conversionRate < 30) {
      insights.push({
        type: 'warning',
        message: `Low conversion rate (${stats.conversion.conversionRate}%). Consider optimizing checkout process.`
      });
    }

    // Cancelled orders insight
    const cancelledOrders = stats.byStatus.find(s => s._id === 'CANCELLED');
    if (cancelledOrders && cancelledOrders.count > stats.total * 0.1) {
      insights.push({
        type: 'warning',
        message: `High cancellation rate (${((cancelledOrders.count / stats.total) * 100).toFixed(2)}%). Investigate reasons.`
      });
    }

    return insights;
  }

  /**
   * Generate product alerts
   */
  generateProductAlerts(lowStockProducts) {
    return lowStockProducts.map(product => ({
      productId: product._id,
      productName: product.name,
      currentStock: product.stock,
      severity: product.stock === 0 ? 'critical' : product.stock < 5 ? 'high' : 'medium',
      message: product.stock === 0 
        ? 'Out of stock - restock immediately' 
        : `Low stock (${product.stock} units remaining)`
    }));
  }
}

module.exports = new AnalyticsService();
