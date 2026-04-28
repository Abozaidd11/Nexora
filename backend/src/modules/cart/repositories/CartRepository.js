/**
 * @fileoverview Cart Repository
 * @module modules/cart/repositories/CartRepository
 */

const Cart = require('../models/Cart');

class CartRepository {
  /**
   * Find cart by user ID
   * @param {string} userId - User ID
   * @returns {Promise<Object|null>} Cart
   */
  async findByUserId(userId) {
    return Cart.findOne({ user: userId })
      .populate('items.product', 'name price stock isActive');
  }

  /**
   * Create cart for user
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Created cart
   */
  async create(userId) {
    return Cart.create({ user: userId, items: [] });
  }

  /**
   * Update cart
   * @param {string} userId - User ID
   * @param {Object} cartData - Cart data
   * @returns {Promise<Object>} Updated cart
   */
  async updateByUserId(userId, cartData) {
    return Cart.findOneAndUpdate(
      { user: userId },
      cartData,
      { new: true, upsert: true, runValidators: true }
    ).populate('items.product', 'name price stock isActive');
  }

  /**
   * Delete cart
   * @param {string} userId - User ID
   * @returns {Promise<Object|null>} Deleted cart
   */
  async deleteByUserId(userId) {
    return Cart.findOneAndDelete({ user: userId });
  }

  /**
   * Save cart instance
   * @param {Object} cart - Cart instance
   * @returns {Promise<Object>} Saved cart
   */
  async save(cart) {
    return cart.save();
  }
}

module.exports = new CartRepository();
