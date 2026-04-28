/**
 * @fileoverview Cart & Order E2E Tests - CRITICAL RACE CONDITIONS
 * @module tests/integration/checkout.e2e
 */

const request = require('supertest');
const app = require('../../app');
const { createTestUser, createTestProduct, generateAuthToken } = require('../helpers/testHelpers');
const ProductRepository = require('../../modules/products/repositories/ProductRepository');

describe('Checkout Flow E2E Tests', () => {
  let user;
  let token;
  let product;

  beforeEach(async () => {
    user = await createTestUser();
    token = generateAuthToken(user);
    product = await createTestProduct({ stock: 10 });
  });

  describe('Complete checkout flow', () => {
    it('should complete checkout from cart to order', async () => {
      // Step 1: Add to cart
      const cartRes = await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({
          productId: product._id,
          quantity: 2
        })
        .expect(201);

      expect(cartRes.body.data.items).toHaveLength(1);

      // Step 2: Create order
      const orderRes = await request(app)
        .post('/api/orders/checkout')
        .set('Authorization', `Bearer ${token}`)
        .expect(201);

      const placed = orderRes.body.data.order;
      expect(placed.items).toHaveLength(1);
      expect(placed.status).toBe('CONFIRMED');

      // Step 3: Verify cart is cleared
      const getCartRes = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(getCartRes.body.data.items).toHaveLength(0);

      // Step 4: Verify stock decremented
      const updatedProduct = await ProductRepository.findById(product._id);
      expect(updatedProduct.stock).toBe(8);
    });

    it('should prevent overselling with insufficient stock', async () => {
      // Try to add more than available
      await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({
          productId: product._id,
          quantity: 15
        })
        .expect(400);
    });

    it('should prevent checkout if stock becomes insufficient', async () => {
      // Add to cart
      await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({
          productId: product._id,
          quantity: 8
        })
        .expect(201);

      // Manually reduce stock (simulating another purchase)
      await ProductRepository.updateById(product._id, { stock: 5 });

      // Checkout should fail
      const response = await request(app)
        .post('/api/orders/checkout')
        .set('Authorization', `Bearer ${token}`)
        .expect(400);

      expect(response.body.message).toMatch(/Insufficient stock|not available/i);
    });
  });

  describe('CRITICAL: Concurrent checkout stress test', () => {
    it('should prevent overselling during concurrent checkouts', async () => {
      // Create product with limited stock
      const limitedProduct = await createTestProduct({ stock: 5 });

      // Create 3 users
      const user1 = await createTestUser({ email: 'user1@test.com' });
      const user2 = await createTestUser({ email: 'user2@test.com' });
      const user3 = await createTestUser({ email: 'user3@test.com' });

      const token1 = generateAuthToken(user1);
      const token2 = generateAuthToken(user2);
      const token3 = generateAuthToken(user3);

      // All add 3 items to cart
      await Promise.all([
        request(app)
          .post('/api/cart/items')
          .set('Authorization', `Bearer ${token1}`)
          .send({ productId: limitedProduct._id, quantity: 3 }),
        request(app)
          .post('/api/cart/items')
          .set('Authorization', `Bearer ${token2}`)
          .send({ productId: limitedProduct._id, quantity: 3 }),
        request(app)
          .post('/api/cart/items')
          .set('Authorization', `Bearer ${token3}`)
          .send({ productId: limitedProduct._id, quantity: 3 })
      ]);

      // All try to checkout simultaneously
      const checkoutResults = await Promise.allSettled([
        request(app)
          .post('/api/orders/checkout')
          .set('Authorization', `Bearer ${token1}`),
        request(app)
          .post('/api/orders/checkout')
          .set('Authorization', `Bearer ${token2}`),
        request(app)
          .post('/api/orders/checkout')
          .set('Authorization', `Bearer ${token3}`)
      ]);

      // Count successes
      const succeeded = checkoutResults.filter(r =>
        r.status === 'fulfilled' && r.value.status === 201
      );
      const failed = checkoutResults.filter(r =>
        r.status === 'fulfilled' && (r.value.status === 400 || r.value.status === 500)
      );

      // Only one cart can win the race for 5 units when each checkout needs 3
      expect(succeeded).toHaveLength(1);
      expect(failed.length).toBeGreaterThanOrEqual(2);

      const finalProduct = await ProductRepository.findById(limitedProduct._id);
      expect(finalProduct.stock).toBe(2);
    });
  });

  describe('Order cancellation', () => {
    it('should cancel order and restore stock', async () => {
      // Create order
      await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ productId: product._id, quantity: 3 })
        .expect(201);

      const orderRes = await request(app)
        .post('/api/orders/checkout')
        .set('Authorization', `Bearer ${token}`)
        .expect(201);

      const orderId = orderRes.body.data.order._id;

      // Cancel order
      await request(app)
        .post(`/api/orders/${orderId}/cancel`)
        .set('Authorization', `Bearer ${token}`)
        .send({ reason: 'test' })
        .expect(200);

      // Stock should be restored
      const restoredProduct = await ProductRepository.findById(product._id);
      expect(restoredProduct.stock).toBe(10);
    });
  });
});
