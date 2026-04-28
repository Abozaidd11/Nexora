/**
 * @fileoverview Cart Controller
 * @module modules/cart/controllers/cartController
 */

const cartService = require('../services/CartService');
const asyncHandler = require('../../../core/middleware/asyncHandler');
const { sendSuccess } = require('../../../core/utils/response');

/**
 * @desc    Get user cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user.userId);

  sendSuccess(res, cart, 'Cart retrieved successfully');
});

/**
 * @desc    Add item to cart
 * @route   POST /api/cart/items
 * @access  Private
 */
const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const cart = await cartService.addItem(req.user.userId, productId, quantity);

  sendSuccess(res, cart, 'Item added to cart successfully', 201);
});

/**
 * @desc    Update item quantity
 * @route   PUT /api/cart/items/:productId
 * @access  Private
 */
const updateItemQuantity = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  const cart = await cartService.updateItemQuantity(
    req.user.userId,
    productId,
    quantity
  );

  sendSuccess(res, cart, 'Cart item updated successfully');
});

/**
 * @desc    Remove item from cart
 * @route   DELETE /api/cart/items/:productId
 * @access  Private
 */
const removeItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const cart = await cartService.removeItem(req.user.userId, productId);

  sendSuccess(res, cart, 'Item removed from cart successfully');
});

/**
 * @desc    Clear cart
 * @route   DELETE /api/cart
 * @access  Private
 */
const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user.userId);

  sendSuccess(res, cart, 'Cart cleared successfully');
});

module.exports = {
  getCart,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart
};
