const Order = require('../models/Order');

/**
 * Order Repository - Database Operations
 * 
 * Handles all database queries for orders
 * Supports transaction-safe operations
 */

class OrderRepository {
  /**
   * Create new order (transaction-safe)
   */
  async create(orderData, session = null) {
    const order = new Order(orderData);
    return await order.save({ session });
  }

  /**
   * Find order by ID
   */
  async findById(orderId, populate = false) {
    let query = Order.findById(orderId);
    
    if (populate) {
      query = query.populate('user', 'name email');
    }
    
    return await query;
  }

  /**
   * Find orders by user ID
   */
  async findByUserId(userId, options = {}) {
    const {
      page = 1,
      limit = 10,
      status = null,
      sortBy = '-createdAt'
    } = options;

    const skip = (page - 1) * limit;
    const filter = { user: userId };

    if (status) {
      filter.status = status;
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort(sortBy)
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter)
    ]);

    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Find all orders (Admin)
   */
  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      status = null,
      paymentStatus = null,
      sortBy = '-createdAt'
    } = options;

    const skip = (page - 1) * limit;
    const filter = {};

    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email')
        .sort(sortBy)
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter)
    ]);

    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Update order status (transaction-safe)
   */
  async updateStatus(orderId, status, userId, session = null) {
    const order = await Order.findById(orderId).session(session);
    
    if (!order) {
      return null;
    }

    order.status = status;
    order.addStatusHistory(status, userId);
    
    return await order.save({ session });
  }

  /**
   * Cancel order (transaction-safe)
   */
  async cancel(orderId, userId, reason, session = null) {
    const order = await Order.findById(orderId).session(session);
    
    if (!order) {
      return null;
    }

    order.status = 'CANCELLED';
    order.cancelledAt = new Date();
    order.cancelledBy = userId;
    order.cancellationReason = reason;
    order.addStatusHistory('CANCELLED', userId);
    
    return await order.save({ session });
  }

  /**
   * Update payment status
   */
  async updatePaymentStatus(orderId, paymentStatus, session = null) {
    return await Order.findByIdAndUpdate(
      orderId,
      { paymentStatus },
      { new: true, session }
    );
  }

  /**
   * Get order statistics (Admin)
   */
  async getStatistics() {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$total' }
        }
      }
    ]);

    const paymentStats = await Order.aggregate([
      {
        $group: {
          _id: '$paymentStatus',
          count: { $sum: 1 },
          totalAmount: { $sum: '$total' }
        }
      }
    ]);

    return {
      byStatus: stats,
      byPaymentStatus: paymentStats
    };
  }
}

module.exports = new OrderRepository();
