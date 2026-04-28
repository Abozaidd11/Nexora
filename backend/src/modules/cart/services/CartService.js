/**
 * @fileoverview Cart Service
 * @module modules/cart/services/CartService
 */

const cartRepository = require('../repositories/CartRepository');
const productRepository = require('../../products/repositories/ProductRepository');
const { NotFoundError, ValidationError } = require('../../../core/errors');

class CartService {
  /**
   * Get user cart
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Cart
   */
  async getCart(userId) {
    let cart = await cartRepository.findByUserId(userId);

    if (!cart) {
      cart = await cartRepository.create(userId);
    }

    return cart;
  }

  /**
   * Add item to cart
   * @param {string} userId - User ID
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to add
   * @returns {Promise<Object>} Updated cart
   */
  async addItem(userId, productId, quantity) {
    // Validate product
    const product = await productRepository.findById(productId);

    if (!product) {
      throw new NotFoundError('Product');
    }

    if (!product.isInStock()) {
      throw new ValidationError('Product is out of stock');
    }

    if (product.stock < quantity) {
      throw new ValidationError(`Only ${product.stock} items available`);
    }

    // Get or create cart
    let cart = await cartRepository.findByUserId(userId);

    if (!cart) {
      cart = await cartRepository.create(userId);
    }

    // Add item
    cart.addItem(productId, quantity, product.price);

    // Save cart
    await cartRepository.save(cart);

    // Return populated cart
    return cartRepository.findByUserId(userId);
  }

  /**
   * Update item quantity
   * @param {string} userId - User ID
   * @param {string} productId - Product ID
   * @param {number} quantity - New quantity
   * @returns {Promise<Object>} Updated cart
   */
  async updateItemQuantity(userId, productId, quantity) {
    const cart = await cartRepository.findByUserId(userId);

    if (!cart) {
      throw new NotFoundError('Cart');
    }

    // Validate product stock
    const product = await productRepository.findById(productId);

    if (!product) {
      throw new NotFoundError('Product');
    }

    if (product.stock < quantity) {
      throw new ValidationError(`Only ${product.stock} items available`);
    }

    // Update quantity
    cart.updateQuantity(productId, quantity);

    // Save cart
    await cartRepository.save(cart);

    // Return populated cart
    return cartRepository.findByUserId(userId);
  }

  /**
   * Remove item from cart
   * @param {string} userId - User ID
   * @param {string} productId - Product ID
   * @returns {Promise<Object>} Updated cart
   */
  async removeItem(userId, productId) {
    const cart = await cartRepository.findByUserId(userId);

    if (!cart) {
      throw new NotFoundError('Cart');
    }

    // Remove item
    cart.removeItem(productId);

    // Save cart
    await cartRepository.save(cart);

    // Return populated cart
    return cartRepository.findByUserId(userId);
  }

  /**
   * Clear cart
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Empty cart
   */
  async clearCart(userId) {
    const cart = await cartRepository.findByUserId(userId);

    if (!cart) {
      throw new NotFoundError('Cart');
    }

    // Clear cart
    cart.clearCart();

    // Save cart
    await cartRepository.save(cart);

    // Return populated cart
    return cartRepository.findByUserId(userId);
  }
}

module.exports = new CartService();
