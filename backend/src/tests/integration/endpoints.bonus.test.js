/**
 * @fileoverview One smoke test per major API area (course bonus: endpoint coverage).
 */

const request = require('supertest');
const app = require('../../app');
const {
  createTestUser,
  createAdminUser,
  createTestProduct,
  generateAuthToken,
} = require('../helpers/testHelpers');

describe('Bonus: API endpoint smoke coverage', () => {
  describe('Auth', () => {
    it('POST /api/auth/logout should succeed with Bearer token', async () => {
      const user = await createTestUser({ email: `logout-${Date.now()}@example.com` });
      const token = generateAuthToken(user);

      const res = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('POST /api/auth/verify-email should fail for invalid token', async () => {
      const res = await request(app)
        .post('/api/auth/verify-email')
        .send({ token: 'invalid-token-xyz' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  describe('Users', () => {
    it('GET /api/users/profile and PUT /api/users/profile', async () => {
      const user = await createTestUser({ email: `prof-${Date.now()}@example.com` });
      const token = generateAuthToken(user);

      const getRes = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      expect(getRes.body.data.email).toBe(user.email);

      const putRes = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated Display Name' })
        .expect(200);
      expect(putRes.body.data.name).toBe('Updated Display Name');
    });
  });

  describe('Categories', () => {
    it('GET /api/categories', async () => {
      const res = await request(app).get('/api/categories').expect(200);
      expect(res.body.success).toBe(true);
    });

    it('GET /api/categories/hierarchy', async () => {
      const res = await request(app).get('/api/categories/hierarchy').expect(200);
      expect(res.body.success).toBe(true);
    });

    it('GET /api/categories/:id', async () => {
      const list = await request(app).get('/api/categories').expect(200);
      const id = list.body.data[0]?._id || list.body.data?.[0]?.id;
      if (!id) return;
      const res = await request(app).get(`/api/categories/${id}`).expect(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('Cart mutations', () => {
    it('PUT /api/cart/items/:productId and DELETE line and DELETE /api/cart', async () => {
      const user = await createTestUser({ email: `cart-${Date.now()}@example.com` });
      const token = generateAuthToken(user);
      const product = await createTestProduct({ stock: 20 });

      await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ productId: product._id, quantity: 2 })
        .expect(201);

      await request(app)
        .put(`/api/cart/items/${product._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ quantity: 3 })
        .expect(200);

      await request(app)
        .delete(`/api/cart/items/${product._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      await request(app)
        .delete('/api/cart')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
    });
  });

  describe('Orders API', () => {
    it('POST /api/orders (body) creates order for customer', async () => {
      const user = await createTestUser({ email: `ord-body-${Date.now()}@example.com` });
      const token = generateAuthToken(user);
      const product = await createTestProduct({ stock: 5 });

      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({
          items: [{ product: product._id.toString(), quantity: 1 }],
          paymentMethod: 'cod',
        })
        .expect(201);

      expect(res.body.data.order.items).toHaveLength(1);
    });

    it('GET /api/orders/my-orders returns paginated shape', async () => {
      const user = await createTestUser({ email: `myord-${Date.now()}@example.com` });
      const token = generateAuthToken(user);

      const res = await request(app)
        .get('/api/orders/my-orders')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.data).toHaveProperty('orders');
      expect(res.body.data).toHaveProperty('pagination');
    });

    it('GET /api/orders/my-orders/history', async () => {
      const user = await createTestUser({ email: `hist-${Date.now()}@example.com` });
      const token = generateAuthToken(user);

      const res = await request(app)
        .get('/api/orders/my-orders/history')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.data.orders).toBeDefined();
    });

    it('GET /api/orders/:id after checkout', async () => {
      const user = await createTestUser({ email: `oid-${Date.now()}@example.com` });
      const token = generateAuthToken(user);
      const product = await createTestProduct({ stock: 10 });

      await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ productId: product._id, quantity: 1 })
        .expect(201);

      const checkout = await request(app)
        .post('/api/orders/checkout')
        .set('Authorization', `Bearer ${token}`)
        .expect(201);

      const orderId = checkout.body.data.order._id;
      const res = await request(app)
        .get(`/api/orders/${orderId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.data.order._id.toString()).toBe(orderId.toString());
    });

    it('GET /api/orders (admin) and PATCH status', async () => {
      const customer = await createTestUser({ email: `cust-ad-${Date.now()}@example.com` });
      const cToken = generateAuthToken(customer);
      const product = await createTestProduct({ stock: 10 });

      await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${cToken}`)
        .send({ productId: product._id, quantity: 1 })
        .expect(201);

      const checkout = await request(app)
        .post('/api/orders/checkout')
        .set('Authorization', `Bearer ${cToken}`)
        .expect(201);
      const orderId = checkout.body.data.order._id;

      const admin = await createAdminUser({ email: `adm-ord-${Date.now()}@example.com` });
      const aToken = generateAuthToken(admin);

      const list = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${aToken}`)
        .expect(200);
      expect(list.body.data.orders.length).toBeGreaterThanOrEqual(1);

      const patch = await request(app)
        .patch(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${aToken}`)
        .send({ status: 'PROCESSING' })
        .expect(200);
      expect(patch.body.data.order.status).toBe('PROCESSING');
    });

    it('GET /api/orders/admin/statistics', async () => {
      const admin = await createAdminUser({ email: `adm-stat-${Date.now()}@example.com` });
      const token = generateAuthToken(admin);

      const res = await request(app)
        .get('/api/orders/admin/statistics')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });

  describe('Health', () => {
    it('GET /api/health/db', async () => {
      const res = await request(app).get('/api/health/db').expect(200);
      expect(res.body).toHaveProperty('success');
    });

    it('GET /api/health/redis', async () => {
      await request(app).get('/api/health/redis').expect([200, 503]);
    });

    it('GET /api/health/queue', async () => {
      await request(app).get('/api/health/queue').expect([200, 503]);
    });
  });

  describe('Analytics', () => {
    it('GET /api/analytics/dashboard (admin)', async () => {
      const admin = await createAdminUser({ email: `adm-an-${Date.now()}@example.com` });
      const token = generateAuthToken(admin);

      const res = await request(app)
        .get('/api/analytics/dashboard')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });

  describe('Reviews', () => {
    it('GET /api/reviews/product/:productId (public)', async () => {
      const product = await createTestProduct();
      const res = await request(app)
        .get(`/api/reviews/product/${product._id}`)
        .expect(200);

      expect(res.body.data.reviews).toBeDefined();
      expect(res.body.data.count).toBe(0);
    });
  });

  describe('Admin JSON routes', () => {
    it('GET /api/admin/products', async () => {
      const admin = await createAdminUser({ email: `adm-p-${Date.now()}@example.com` });
      const token = generateAuthToken(admin);

      const res = await request(app)
        .get('/api/admin/products')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('GET /api/admin/categories', async () => {
      const admin = await createAdminUser({ email: `adm-cat-${Date.now()}@example.com` });
      const token = generateAuthToken(admin);

      const res = await request(app)
        .get('/api/admin/categories')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('GET /api/admin/orders', async () => {
      const admin = await createAdminUser({ email: `adm-o-${Date.now()}@example.com` });
      const token = generateAuthToken(admin);

      const res = await request(app)
        .get('/api/admin/orders')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('GET /api/admin/users', async () => {
      const admin = await createAdminUser({ email: `adm-u-${Date.now()}@example.com` });
      const token = generateAuthToken(admin);

      const res = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('GET /api/admin/reviews', async () => {
      const admin = await createAdminUser({ email: `adm-rv-${Date.now()}@example.com` });
      const token = generateAuthToken(admin);

      const res = await request(app)
        .get('/api/admin/reviews')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.data.reviews).toBeDefined();
    });
  });
});
