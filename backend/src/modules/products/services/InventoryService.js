const Product = require('../models/Product');
const { ValidationError } = require('../../../core/errors');

/**
 * Inventory Service - Atomic Stock Management
 * 
 * CRITICAL: Prevents overselling through atomic operations
 * Uses MongoDB's atomic update operators to ensure stock safety
 */

class InventoryService {
  /**
   * Reserve stock atomically (transaction-safe)
   * 
   * This method prevents race conditions:
   * - Uses $inc with condition check
   * - Ensures stock cannot go below 0
   * - Atomic operation prevents concurrent overselling
   * 
   * @param {Array} items - Array of { productId, quantity }
   * @param {Object} session - MongoDB session for transaction
   * @returns {Promise<void>}
   * @throws {ValidationError} If insufficient stock
   */
  async reserveStock(items, session = null) {
    const reservations = [];
    
    try {
      for (const item of items) {
        const { productId, quantity } = item;

        // Atomic update: decrement stock only if sufficient
        const result = await Product.findOneAndUpdate(
          {
            _id: productId,
            stock: { $gte: quantity }, // Critical: check stock BEFORE update
            isActive: true
          },
          {
            $inc: { stock: -quantity } // Atomic decrement
          },
          {
            new: true,
            session // Use transaction session
          }
        );

        if (!result) {
          // Stock reservation failed - insufficient stock or product inactive
          const product = await Product.findById(productId).session(session);
          
          if (!product) {
            throw new ValidationError(`Product ${productId} not found`);
          }
          
          if (!product.isActive) {
            throw new ValidationError(`Product "${product.name}" is not available`);
          }
          
          throw new ValidationError(
            `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${quantity}`
          );
        }

        reservations.push({
          productId,
          quantity,
          previousStock: result.stock + quantity,
          newStock: result.stock
        });
      }

      return reservations;
    } catch (error) {
      // If any reservation fails, the transaction will rollback
      throw error;
    }
  }

  /**
   * Release stock atomically (rollback operation)
   * 
   * Used when order is cancelled or transaction fails
   * 
   * @param {Array} items - Array of { productId, quantity }
   * @param {Object} session - MongoDB session for transaction
   */
  async releaseStock(items, session = null) {
    for (const item of items) {
      const { productId, quantity } = item;

      await Product.findByIdAndUpdate(
        productId,
        {
          $inc: { stock: quantity } // Atomic increment
        },
        { session }
      );
    }
  }

  /**
   * Check stock availability for multiple items
   * 
   * @param {Array} items - Array of { productId, quantity }
   * @returns {Promise<Object>} { available: boolean, insufficientItems: [] }
   */
  async checkStockAvailability(items) {
    const insufficientItems = [];

    for (const item of items) {
      const { productId, quantity } = item;
      
      const product = await Product.findById(productId).select('name stock isActive');
      
      if (!product) {
        insufficientItems.push({
          productId,
          reason: 'Product not found'
        });
        continue;
      }

      if (!product.isActive) {
        insufficientItems.push({
          productId,
          name: product.name,
          reason: 'Product not available'
        });
        continue;
      }

      if (product.stock < quantity) {
        insufficientItems.push({
          productId,
          name: product.name,
          available: product.stock,
          requested: quantity,
          reason: `Insufficient stock. Available: ${product.stock}, Requested: ${quantity}`
        });
      }
    }

    return {
      available: insufficientItems.length === 0,
      insufficientItems
    };
  }

  /**
   * Get product stock level
   */
  async getStockLevel(productId) {
    const product = await Product.findById(productId).select('stock');
    return product ? product.stock : 0;
  }

  /**
   * Update stock manually (Admin only)
   * NOT used in checkout flow - only for manual adjustments
   */
  async updateStock(productId, newStock, session = null) {
    if (newStock < 0) {
      throw new ValidationError('Stock cannot be negative');
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      { stock: newStock },
      { new: true, session }
    );

    if (!product) {
      throw new ValidationError('Product not found');
    }

    return product;
  }
}

module.exports = new InventoryService();
