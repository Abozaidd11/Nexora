const QueueService = require('../queue/QueueService');
const logger = require('../../core/utils/logger');

/**
 * Event Bus - Application-Wide Event System
 * 
 * Decouples business logic from side effects:
 * - Order events  
 * - User events
 * - Product events
 * - System events
 */

class EventBus {
  constructor() {
    this.initialized = false;
  }

  /**
   * Initialize event system
   */
  async initialize() {
    if (this.initialized) return;

    const queueReady = await QueueService.initialize();
    if (!queueReady) {
      logger.info('Event bus disabled because queue is unavailable');
      return false;
    }

    // Register queue workers
    this.registerEventWorkers();

    this.initialized = true;
    logger.info('✅ Event bus initialized');
    return true;
  }

  /**
   * Emit event (add to queue)
   */
  async emit(eventName, data, options = {}) {
    try {
      await QueueService.addJob('events', eventName, data, options);
      logger.info(`📡 Event emitted: ${eventName}`);
      return true;
    } catch (error) {
      logger.error(`Failed to emit event ${eventName}:`, error.message);
      return false;
    }
  }

  /**
   * Register event workers (processors)
   */
  registerEventWorkers() {
    QueueService.registerWorker('events', async (job) => {
      const { name, data } = job;
      
      logger.info(`⚡ Processing event: ${name}`);

      try {
        // Route to appropriate handler
        switch (name) {
          case 'order.created':
            await this.handleOrderCreated(data);
            break;

          case 'order.cancelled':
            await this.handleOrderCancelled(data);
            break;

          case 'product.stock.low':
            await this.handleProductStockLow(data);
            break;

          case 'user.registered':
            await this.handleUserRegistered(data);
            break;

          default:
            logger.info(`⚠️  No handler for event: ${name}`);
        }

        return { success: true, event: name };
      } catch (error) {
        logger.error(`Event handler error for ${name}:`, error.message);
        throw error; // Retry on failure
      }
    }, {
      concurrency: 10 // Process 10 events simultaneously
    });
  }

  /**
   * Event Handlers
   */

  async handleOrderCreated(data) {
    logger.info(`📦 Handling order.created: ${data.orderId}`);
    
    // TODO: Send order confirmation email
    // TODO: Update analytics
    // TODO: Send to warehouse system
    
    return { processed: true };
  }

  async handleOrderCancelled(data) {
    logger.info(`❌ Handling order.cancelled: ${data.orderId}`);
    
    // TODO: Send cancellation email
    // TODO: Update analytics
    // TODO: Notify warehouse
    
    return { processed: true };
  }

  async handleProductStockLow(data) {
    logger.info(`⚠️  Handling product.stock.low: ${data.productId}`);
    
    // TODO: Send alert to admin
    // TODO: Notify purchasing team
    // TODO: Update dashboard
    
    return { processed: true };
  }

  async handleUserRegistered(data) {
    logger.info(`👤 Handling user.registered: ${data.userId}`);
    
    // TODO: Send welcome email
    // TODO: Update analytics
    // TODO: Send to CRM
    
    return { processed: true };
  }

  /**
   * Get event statistics
   */
  async getStats() {
    return await QueueService.getQueueStats('events');
  }

  /**
   * Shutdown event bus
   */
  async shutdown() {
    await QueueService.shutdown();
  }
}

module.exports = new EventBus();
