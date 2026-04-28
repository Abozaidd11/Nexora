const mongoose = require('mongoose');
const Order = require('../models/Order');
const OrderRepository = require('../repositories/OrderRepository');
const CartRepository = require('../../cart/repositories/CartRepository');
const ProductRepository = require('../../products/repositories/ProductRepository');
const InventoryService = require('../../products/services/InventoryService');
const EventBus = require('../../events/EventBus');
const WebSocketGateway = require('../../realtime/WebSocketGateway');
const { ValidationError, NotFoundError, AuthError } = require('../../../core/errors');

/**
 * Order Service - Transaction-Safe Order Management
 * 
 * CRITICAL FEATURES:
 * - Transaction-safe checkout flow
 * - Anti-overselling through atomic stock operations
 * - Order item snapshots (immutable)
 * - Strict state machine enforcement
 * - Event emission for side effects
 * - Real-time WebSocket updates
 */

class OrderService {
  _orderOwnerUserId(order) {
    const u = order?.user;
    if (!u) return '';
    if (typeof u === 'object' && u._id) return u._id.toString();
    return u.toString();
  }

  _isTransactionUnsupported(error) {
    const message = String(error?.message || '');
    return message.includes('Transaction numbers are only allowed on a replica set member or mongos');
  }

  async _applyOrderStatusUpdate(orderId, newStatus, adminId, session = null) {
    const order = await OrderRepository.findById(orderId);

    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (order.status === newStatus) {
      throw new ValidationError(`Order is already ${newStatus}`);
    }

    if (!Order.canTransitionTo(order.status, newStatus)) {
      throw new ValidationError(
        `Invalid status transition: ${order.status} → ${newStatus}. ` +
        `Valid transitions: ${Order.VALID_TRANSITIONS[order.status].join(', ')}`
      );
    }

    return await OrderRepository.updateStatus(orderId, newStatus, adminId, session);
  }

  /**
   * CHECKOUT FLOW - Create order from cart
   * 
   * Transaction Steps:
   * 1. Validate cart exists and has items
   * 2. Fetch product details for snapshot
   * 3. Check stock availability
   * 4. Start MongoDB transaction
   * 5. Reserve stock atomically
   * 6. Create order with snapshots
   * 7. Clear cart
   * 8. Commit transaction
   * 
   * If ANY step fails → Full rollback
   */
  async createOrderFromCart(userId) {
    const session = await mongoose.startSession();
    
    try {
      // Start transaction with proper isolation level
      await session.startTransaction({
        readConcern: { level: 'snapshot' },
        writeConcern: { w: 'majority' }
      });

      // Step 1: Get user's cart
      const cart = await CartRepository.findByUserId(userId);
      
      if (!cart || !cart.items || cart.items.length === 0) {
        throw new ValidationError('Cart is empty');
      }

      // Step 2: Fetch product details and create snapshots
      const orderItems = [];
      const stockReservations = [];
      let adminOwner = null;

      for (const cartItem of cart.items) {
        const cartProductRef = cartItem.product?._id ?? cartItem.product;
        const product = await ProductRepository.findById(cartProductRef);
        
        if (!product) {
          throw new ValidationError(`Product ${cartProductRef} not found`);
        }

        if (!product.isActive) {
          throw new ValidationError(`Product "${product.name}" is no longer available`);
        }

        // Capture the admin who created the first product as adminOwner
        if (!adminOwner && product.createdBy) {
          adminOwner = product.createdBy;
        }

        // Create order item snapshot (immutable)
        orderItems.push({
          productId: product._id,
          name: product.name, // Snapshot
          price: product.price, // Snapshot at purchase time
          quantity: cartItem.quantity,
          subtotal: product.price * cartItem.quantity
        });

        stockReservations.push({
          productId: product._id,
          quantity: cartItem.quantity
        });
      }

      // CRITICAL FIX: Stock reservation happens atomically inside transaction
      // No pre-check needed - reserveStock() validates stock atomically
      // This prevents TOCTOU (Time of Check Time of Use) race conditions
      
      // Step 3: Reserve stock atomically (inside transaction)
      await InventoryService.reserveStock(stockReservations, session);

      // Step 4: Create order
      const orderData = {
        user: userId,
        adminOwner,
        orderNumber: Order.generateOrderNumber(),
        items: orderItems,
        subtotal: orderItems.reduce((sum, item) => sum + item.subtotal, 0),
        total: orderItems.reduce((sum, item) => sum + item.subtotal, 0),
        status: 'PENDING',
        paymentStatus: 'PENDING',
        statusHistory: [{
          status: 'PENDING',
          timestamp: new Date(),
          updatedBy: userId
        }]
      };

      const order = await OrderRepository.create(orderData, session);

      // Step 5: Simulate payment (always succeeds in this stage)
      order.paymentStatus = 'PAID';
      order.status = 'CONFIRMED';
      order.addStatusHistory('CONFIRMED', userId);
      await order.save({ session });

      // Step 6: Clear cart after successful order
      cart.items = [];
      cart.totalAmount = 0;
      await cart.save({ session });

      // Commit transaction - ALL OR NOTHING
      await session.commitTransaction();

      // Emit order created event (async - doesn't block response)
      await EventBus.emit('order.created', {
        orderId: order._id,
        orderNumber: order.orderNumber,
        userId,
        userEmail: order.user?.email, // Will be populated in event handler
        totalAmount: order.total,
        itemCount: order.items.length,
        items: order.items
      });

      // Real-time notification to admin dashboard
      WebSocketGateway.emitNewOrder(order);

      return order;

    } catch (error) {
      // Rollback on ANY error
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  /**
   * Get order by ID
   */
  async getOrderById(orderId, userId, isAdmin = false) {
    const order = await OrderRepository.findById(orderId, true);
    
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    // Non-admin users can only view their own orders (user may be populated)
    if (!isAdmin && this._orderOwnerUserId(order) !== String(userId)) {
      throw new AuthError('Access denied');
    }

    return order;
  }

  /**
   * Get user's orders
   */
  async getUserOrders(userId, options = {}) {
    return await OrderRepository.findByUserId(userId, options);
  }

  /**
   * Get all orders (Admin only)
   */
  async getAllOrders(options = {}) {
    return await OrderRepository.findAll(options);
  }

  /**
   * Update order status (Admin only)
   * 
   * Enforces state machine rules:
   * - Cannot skip states
   * - Cannot go backward
   * - Validates transitions using Order.VALID_TRANSITIONS
   */
  async updateOrderStatus(orderId, newStatus, adminId) {
    const session = await mongoose.startSession();
    
    try {
      await session.startTransaction();

      const updatedOrder = await this._applyOrderStatusUpdate(orderId, newStatus, adminId, session);

      await session.commitTransaction();
      
      return updatedOrder;

    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }

      // Fallback for local Mongo standalone (no replica set transactions)
      if (this._isTransactionUnsupported(error)) {
        return await this._applyOrderStatusUpdate(orderId, newStatus, adminId, null);
      }

      throw error;
    } finally {
      session.endSession();
    }
  }

  /**
   * Cancel order (Customer or Admin)
   * 
   * Rules:
   * - Customer can only cancel PENDING orders
   * - Admin can cancel PENDING/CONFIRMED orders
   * - Stock is released back to inventory
   */
  async cancelOrder(orderId, userId, reason, isAdmin = false) {
    const session = await mongoose.startSession();
    
    try {
      await session.startTransaction();

      const order = await OrderRepository.findById(orderId);
      
      if (!order) {
        throw new NotFoundError('Order not found');
      }

      // Check ownership (non-admin)
      if (!isAdmin && this._orderOwnerUserId(order) !== String(userId)) {
        throw new AuthError('Access denied');
      }

      // Check if cancellable
      if (!order.isCancellable()) {
        throw new ValidationError(
          `Cannot cancel order with status ${order.status}. ` +
          `Only PENDING and CONFIRMED orders can be cancelled.`
        );
      }

      // Release stock back to inventory
      const stockItems = order.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }));

      await InventoryService.releaseStock(stockItems, session);

      // Cancel order
      const cancelledOrder = await OrderRepository.cancel(
        orderId,
        userId,
        reason,
        session
      );

      await session.commitTransaction();

      // Emit order cancelled event (async)
      await EventBus.emit('order.cancelled', {
        orderId: cancelledOrder._id,
        orderNumber: cancelledOrder.orderNumber,
        userId: cancelledOrder.user,
        totalAmount: cancelledOrder.total,
        reason,
        cancelledBy: isAdmin ? 'admin' : 'customer'
      });

      // Real-time notification
      WebSocketGateway.emitOrderStatusUpdate(cancelledOrder);
      
      return cancelledOrder;

    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  /**
   * Get order statistics (Admin only)
   */
  async getStatistics() {
    return await OrderRepository.getStatistics();
  }

  /**
   * CREATE ORDER FROM REQUEST BODY (Frontend localStorage cart)
   *
   * Used when frontend manages its own cart (localStorage).
   * Accepts items + shippingAddress + paymentMethod directly.
   * Still uses atomic stock reservation — race-condition safe.
   *
   * @param {string} userId
   * @param {{ items: Array, shippingAddress: Object, paymentMethod: string, total: number }} body
   */
  async createOrderFromBody(userId, body) {
    const { items, shippingAddress, paymentMethod } = body;

    if (!items || items.length === 0) {
      throw new ValidationError('Order must contain at least one item');
    }

    const orderItems = [];
    const stockReservations = [];
    let adminOwner = null;

    for (const item of items) {
      const productId = item.product || item.id || item._id;
      const quantity = parseInt(item.quantity) || 1;

      const product = await ProductRepository.findById(productId);
      if (!product) throw new ValidationError(`Product not found: ${productId}`);
      if (!product.isActive) throw new ValidationError(`"${product.name}" is no longer available`);

      if (!adminOwner && product.createdBy) adminOwner = product.createdBy;

      const price = product.finalPrice ?? product.price;
      orderItems.push({
        productId: product._id,
        name: product.name,
        price,
        quantity,
        subtotal: price * quantity,
      });

      stockReservations.push({ productId: product._id, quantity });
    }

    // Atomic stock reservation per-document — safe without a replica-set transaction
    await InventoryService.reserveStock(stockReservations, null);

    const subtotal = orderItems.reduce((s, i) => s + i.subtotal, 0);

    const orderData = {
      user: userId,
      adminOwner,
      orderNumber: Order.generateOrderNumber(),
      items: orderItems,
      subtotal,
      total: subtotal,
      shippingAddress: shippingAddress || {},
      paymentMethod: paymentMethod || 'cod',
      status: 'PENDING',
      paymentStatus: 'PENDING',
      statusHistory: [{ status: 'PENDING', timestamp: new Date(), updatedBy: userId }],
    };

    const order = await OrderRepository.create(orderData, null);
    order.status = 'CONFIRMED';
    order.addStatusHistory('CONFIRMED', userId);
    await order.save();

    try {
      await EventBus.emit('order.created', {
        orderId: order._id,
        orderNumber: order.orderNumber,
        userId,
        totalAmount: order.total,
        itemCount: order.items.length,
      });
      WebSocketGateway.emitNewOrder(order);
    } catch (_) { /* non-blocking */ }

    return order;
  }
}

module.exports = new OrderService();
