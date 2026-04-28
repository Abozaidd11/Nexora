/**
 * @fileoverview Order Service Unit Tests - CRITICAL RACE CONDITION TESTS
 * @module tests/unit/order.service
 */

const OrderService = require('../../modules/orders/services/OrderService');
const CartService = require('../../modules/cart/services/CartService');
const ProductRepository = require('../../modules/products/repositories/ProductRepository');
const Product = require('../../modules/products/models/Product');
const { createTestUser, createTestProduct } = require('../helpers/testHelpers');
describe('OrderService', () => {
  let user;
  let product;

  beforeEach(async () => {
    user = await createTestUser();
    product = await createTestProduct({ stock: 10 });
  });

  describe('createOrderFromCart', () => {
    it('should create order from cart successfully', async () => {
      // Add items to cart
      await CartService.addItem(user._id, product._id, 2);

      // Create order
      const order = await OrderService.createOrderFromCart(user._id);

      expect(order.items).toHaveLength(1);
      expect(order.items[0].quantity).toBe(2);
      expect(order.status).toBe('CONFIRMED');
      expect(order.paymentStatus).toBe('PAID');
      
      // Verify stock was decremented
      const updatedProduct = await ProductRepository.findById(product._id);
      expect(updatedProduct.stock).toBe(8);
    });

    it('should throw error if cart is empty', async () => {
      await expect(
        OrderService.createOrderFromCart(user._id)
      ).rejects.toThrow('Cart is empty');
    });

    it('should throw error if insufficient stock', async () => {
      await CartService.addItem(user._id, product._id, 10);
      await ProductRepository.updateById(product._id, { stock: 5 });

      await expect(
        OrderService.createOrderFromCart(user._id)
      ).rejects.toThrow(/Insufficient stock/i);
    });

    it('should rollback transaction on error', async () => {
      await CartService.addItem(user._id, product._id, 2);

      // Make product inactive during checkout
      await ProductRepository.updateById(product._id, { isActive: false });

      await expect(
        OrderService.createOrderFromCart(user._id)
      ).rejects.toThrow();

      // Stock should not be decremented (inactive product is hidden from ProductRepository.findById)
      const productAfter = await Product.findById(product._id).lean();
      expect(productAfter.stock).toBe(10);
    });

    it('should create order snapshot with prices at purchase time', async () => {
      await CartService.addItem(user._id, product._id, 1);

      const order = await OrderService.createOrderFromCart(user._id);

      // Verify snapshot captured current price
      expect(order.items[0].price).toBe(product.price);
      expect(order.items[0].name).toBe(product.name);

      // Change product price
      await ProductRepository.updateById(product._id, { price: 999 });

      // Order should still have old price
      const orderCheck = await OrderService.getOrderById(order._id, user._id);
      expect(orderCheck.items[0].price).toBe(product.price);
    });

    // CRITICAL: Test for race conditions
    it('should handle concurrent checkouts without overselling', async () => {
      const product2 = await createTestProduct({ stock: 5 });
      const user2 = await createTestUser({ email: 'user2@example.com' });

      // Both users add same product
      await CartService.addItem(user._id, product2._id, 3);
      await CartService.addItem(user2._id, product2._id, 3);

      // Simulate concurrent checkout
      const results = await Promise.allSettled([
        OrderService.createOrderFromCart(user._id),
        OrderService.createOrderFromCart(user2._id)
      ]);

      // One should succeed, one should fail
      const succeeded = results.filter(r => r.status === 'fulfilled');
      const failed = results.filter(r => r.status === 'rejected');

      expect(succeeded).toHaveLength(1);
      expect(failed).toHaveLength(1);

      // Stock should be exactly 2 (5 - 3)
      const finalProduct = await ProductRepository.findById(product2._id);
      expect(finalProduct.stock).toBe(2);
    });
  });

  describe('cancelOrder', () => {
    let order;

    beforeEach(async () => {
      await CartService.addItem(user._id, product._id, 3);
      order = await OrderService.createOrderFromCart(user._id);
    });

    it('should cancel order and restore stock', async () => {
      const cancelledOrder = await OrderService.cancelOrder(order._id, user._id);

      expect(cancelledOrder.status).toBe('CANCELLED');

      // Stock should be restored
      const updatedProduct = await ProductRepository.findById(product._id);
      expect(updatedProduct.stock).toBe(10); // Back to original
    });

    it('should not allow cancellation of delivered orders', async () => {
      await OrderService.updateOrderStatus(order._id, 'PROCESSING', user._id);
      await OrderService.updateOrderStatus(order._id, 'SHIPPED', user._id);
      await OrderService.updateOrderStatus(order._id, 'DELIVERED', user._id);

      await expect(
        OrderService.cancelOrder(order._id, user._id, 'try cancel')
      ).rejects.toThrow();
    });
  });

  describe('updateOrderStatus', () => {
    let order;

    beforeEach(async () => {
      await CartService.addItem(user._id, product._id, 2);
      order = await OrderService.createOrderFromCart(user._id);
    });

    it('should update order status', async () => {
      const updated = await OrderService.updateOrderStatus(
        order._id,
        'PROCESSING',
        user._id
      );

      expect(updated.status).toBe('PROCESSING');
      // PENDING + CONFIRMED (checkout) + PROCESSING
      expect(updated.statusHistory).toHaveLength(3);
    });

    it('should enforce valid state transitions', async () => {
      // Try to skip from CONFIRMED directly to DELIVERED
      await expect(
        OrderService.updateOrderStatus(order._id, 'DELIVERED', user._id)
      ).rejects.toThrow();
    });
  });
});
