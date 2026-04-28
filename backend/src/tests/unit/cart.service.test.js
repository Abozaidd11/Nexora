/**
 * @fileoverview Cart Service Unit Tests
 * @module tests/unit/cart.service
 */

const CartService = require('../../modules/cart/services/CartService');
const { createTestUser, createTestProduct } = require('../helpers/testHelpers');
const { NotFoundError, ValidationError } = require('../../core/errors');

describe('CartService', () => {
  let user;
  let product;

  beforeEach(async () => {
    user = await createTestUser();
    product = await createTestProduct({ stock: 10 });
  });

  describe('addItem', () => {
    it('should add item to cart', async () => {
      const cart = await CartService.addItem(user._id, product._id, 2);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].quantity).toBe(2);
      expect(cart.totalAmount).toBe(product.price * 2);
    });

    it('should update quantity if item already in cart', async () => {
      await CartService.addItem(user._id, product._id, 2);
      const cart = await CartService.addItem(user._id, product._id, 3);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].quantity).toBe(5);
    });

    it('should throw error if product not found', async () => {
      const fakeId = '507f1f77bcf86cd799439011';

      await expect(
        CartService.addItem(user._id, fakeId, 1)
      ).rejects.toThrow(NotFoundError);
    });

    it('should throw error if product out of stock', async () => {
      const outOfStockProduct = await createTestProduct({ stock: 0 });

      await expect(
        CartService.addItem(user._id, outOfStockProduct._id, 1)
      ).rejects.toThrow('out of stock');
    });

    it('should throw error if requested quantity exceeds stock', async () => {
      await expect(
        CartService.addItem(user._id, product._id, 20)
      ).rejects.toThrow('Only 10 items available');
    });
  });

  describe('updateItemQuantity', () => {
    beforeEach(async () => {
      await CartService.addItem(user._id, product._id, 2);
    });

    it('should update item quantity', async () => {
      const cart = await CartService.updateItemQuantity(user._id, product._id, 5);

      expect(cart.items[0].quantity).toBe(5);
      expect(cart.totalAmount).toBe(product.price * 5);
    });

    it('should throw error if quantity exceeds stock', async () => {
      await expect(
        CartService.updateItemQuantity(user._id, product._id, 20)
      ).rejects.toThrow('Only 10 items available');
    });
  });

  describe('removeItem', () => {
    beforeEach(async () => {
      await CartService.addItem(user._id, product._id, 2);
    });

    it('should remove item from cart', async () => {
      const cart = await CartService.removeItem(user._id, product._id);

      expect(cart.items).toHaveLength(0);
      expect(cart.totalAmount).toBe(0);
    });
  });

  describe('clearCart', () => {
    beforeEach(async () => {
      await CartService.addItem(user._id, product._id, 2);
    });

    it('should clear all items from cart', async () => {
      const cart = await CartService.clearCart(user._id);

      expect(cart.items).toHaveLength(0);
      expect(cart.totalAmount).toBe(0);
    });
  });
});
