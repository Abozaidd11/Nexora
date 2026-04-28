/**
 * @fileoverview Product API Integration Tests
 * @module tests/integration/product.api
 */

const request = require('supertest');
const app = require('../../app');
const { createAdminUser, createTestUser, createTestProduct, generateAuthToken } = require('../helpers/testHelpers');

describe('Product API Integration Tests', () => {
  let adminToken;
  let customerToken;

  beforeEach(async () => {
    const admin = await createAdminUser();
    const customer = await createTestUser();
    
    adminToken = generateAuthToken(admin);
    customerToken = generateAuthToken(customer);
  });

  describe('GET /api/products/:id', () => {
    it('should return a single product by id', async () => {
      const product = await createTestProduct({ name: 'Single View Product' });

      const response = await request(app)
        .get(`/api/products/${product._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Single View Product');
    });
  });

  describe('GET /api/products/search', () => {
    it('should return search results structure', async () => {
      await createTestProduct({ name: 'UniqueSearchMarkerXYZ' });

      const response = await request(app)
        .get('/api/products/search?q=UniqueSearchMarkerXYZ')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('products');
    });
  });

  describe('GET /api/products', () => {
    beforeEach(async () => {
      await createTestProduct({ name: 'Product 1', price: 100 });
      await createTestProduct({ name: 'Product 2', price: 200 });
    });

    it('should return all active products (public)', async () => {
      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.products.length).toBeGreaterThanOrEqual(2);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/products?page=1&limit=1')
        .expect(200);

      expect(response.body.data.products).toHaveLength(1);
      expect(response.body.data.pagination).toHaveProperty('total');
    });

    it('should filter by price range', async () => {
      const response = await request(app)
        .get('/api/products?minPrice=150&maxPrice=250')
        .expect(200);

      const products = response.body.data.products;
      products.forEach(p => {
        expect(p.price).toBeGreaterThanOrEqual(150);
        expect(p.price).toBeLessThanOrEqual(250);
      });
    });
  });

  describe('POST /api/products', () => {
    it('should create product with admin token', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Product',
          description: 'Valid test description',
          price: 150,
          stock: 20,
          category: 'electronics'
        })
        .expect(201);

      expect(response.body.data.name).toBe('New Product');
    });

    it('should return 403 for customer token', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          name: 'New Product',
          description: 'Valid test description',
          price: 150,
          stock: 20,
          category: 'electronics'
        })
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should return 401 without token', async () => {
      await request(app)
        .post('/api/products')
        .send({
          name: 'New Product',
          price: 150,
          stock: 20
        })
        .expect(401);
    });

    it('should return 400 for invalid data', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: '',
          price: -10
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/products/:id', () => {
    let product;

    beforeEach(async () => {
      product = await createTestProduct();
    });

    it('should update product with admin token', async () => {
      const response = await request(app)
        .put(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Name',
          price: 250
        })
        .expect(200);

      expect(response.body.data.name).toBe('Updated Name');
      expect(response.body.data.price).toBe(250);
    });

    it('should return 403 for customer', async () => {
      await request(app)
        .put(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ name: 'Hacked' })
        .expect(403);
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = '507f1f77bcf86cd799439011';

      await request(app)
        .put(`/api/products/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Test' })
        .expect(404);
    });
  });

  describe('DELETE /api/products/:id', () => {
    let product;

    beforeEach(async () => {
      product = await createTestProduct();
    });

    it('should soft delete product with admin token', async () => {
      await request(app)
        .delete(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Product should still exist but inactive
      const response = await request(app)
        .get('/api/products')
        .expect(200);

      const activeProducts = response.body.data.products;
      const deletedProduct = activeProducts.find(p => p._id.toString() === product._id.toString());
      expect(deletedProduct).toBeUndefined();
    });

    it('should return 403 for customer', async () => {
      await request(app)
        .delete(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);
    });
  });
});
