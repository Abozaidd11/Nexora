const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../../modules/users/models/User');
const logger = require('../../core/utils/logger');

/**
 * WebSocket Gateway - Real-time Admin Dashboard
 * 
 * Features:
 * - Live order updates
 * - Real-time revenue tracking
 * - Stock alerts
 * - User activity monitoring
 * 
 * Authentication: JWT-based socket authentication
 */

class WebSocketGateway {
  constructor() {
    this.io = null;
    this.adminRoom = 'admin-dashboard';
  }

  /**
   * Initialize Socket.IO server
   */
  initialize(httpServer) {
    this.io = new Server(httpServer, {
      cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:3000',
        credentials: true
      },
      transports: ['websocket', 'polling']
    });

    this.setupMiddleware();
    this.setupEventHandlers();

    logger.info('✅ WebSocket Gateway initialized');
  }

  /**
   * Setup authentication middleware
   */
  setupMiddleware() {
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization;

        if (!token) {
          return next(new Error('Authentication token required'));
        }

        // Verify JWT token
        const decoded = jwt.verify(
          token.replace('Bearer ', ''),
          process.env.JWT_SECRET
        );

        // Get user from database
        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
          return next(new Error('User not found'));
        }

        // Attach user to socket
        socket.user = user;
        next();
      } catch (error) {
        next(new Error('Invalid token'));
      }
    });
  }

  /**
   * Setup event handlers
   */
  setupEventHandlers() {
    this.io.on('connection', (socket) => {
      logger.info(`Client connected: ${socket.id} (User: ${socket.user.email})`);

      // Join admin room if user is admin
      if (socket.user.role === 'admin') {
        socket.join(this.adminRoom);
        logger.info(`Admin ${socket.user.email} joined admin dashboard`);
      }

      // Handle disconnection
      socket.on('disconnect', () => {
        logger.info(`Client disconnected: ${socket.id}`);
      });

      // Custom events
      socket.on('subscribe:orders', () => {
        if (socket.user.role === 'admin') {
          socket.join('orders');
          logger.info(`Admin subscribed to orders: ${socket.user.email}`);
        }
      });

      socket.on('subscribe:analytics', () => {
        if (socket.user.role === 'admin') {
          socket.join('analytics');
          logger.info(`Admin subscribed to analytics: ${socket.user.email}`);
        }
      });
    });
  }

  /**
   * Emit new order notification
   */
  emitNewOrder(order) {
    if (!this.io) return;

    this.io.to(this.adminRoom).emit('order:new', {
      orderId: order._id,
      userId: order.userId,
      totalAmount: order.totalAmount,
      status: order.status,
      itemCount: order.items.length,
      timestamp: order.createdAt
    });
  }

  /**
   * Emit order status update
   */
  emitOrderStatusUpdate(order) {
    if (!this.io) return;

    // Notify admin
    this.io.to(this.adminRoom).emit('order:statusUpdate', {
      orderId: order._id,
      status: order.status,
      timestamp: new Date()
    });

    // Notify specific user
    this.io.to(`user:${order.userId}`).emit('order:statusUpdate', {
      orderId: order._id,
      status: order.status,
      timestamp: new Date()
    });
  }

  /**
   * Emit revenue update
   */
  emitRevenueUpdate(data) {
    if (!this.io) return;

    this.io.to('analytics').emit('analytics:revenue', {
      currentRevenue: data.currentRevenue,
      previousRevenue: data.previousRevenue,
      growth: data.growth,
      timestamp: new Date()
    });
  }

  /**
   * Emit stock alert
   */
  emitStockAlert(product) {
    if (!this.io) return;

    this.io.to(this.adminRoom).emit('stock:alert', {
      productId: product._id,
      productName: product.name,
      currentStock: product.stock,
      threshold: product.lowStockThreshold || 10,
      severity: product.stock === 0 ? 'critical' : 'warning',
      timestamp: new Date()
    });
  }

  /**
   * Emit user activity event
   */
  emitUserActivity(activity) {
    if (!this.io) return;

    this.io.to(this.adminRoom).emit('user:activity', {
      userId: activity.userId,
      action: activity.action,
      metadata: activity.metadata,
      timestamp: new Date()
    });
  }

  /**
   * Emit system alert
   */
  emitSystemAlert(alert) {
    if (!this.io) return;

    this.io.to(this.adminRoom).emit('system:alert', {
      type: alert.type,
      severity: alert.severity,
      message: alert.message,
      timestamp: new Date()
    });
  }

  /**
   * Get connected clients count
   */
  getConnectedClientsCount() {
    if (!this.io) return 0;
    return this.io.sockets.sockets.size;
  }

  /**
   * Get admin clients count
   */
  async getAdminClientsCount() {
    if (!this.io) return 0;
    const sockets = await this.io.in(this.adminRoom).fetchSockets();
    return sockets.length;
  }

  /**
   * Shutdown WebSocket server
   */
  async shutdown() {
    if (this.io) {
      await this.io.close();
      logger.info('WebSocket Gateway shut down');
    }
  }
}

module.exports = new WebSocketGateway();
