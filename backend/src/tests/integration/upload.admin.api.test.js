/**
 * @fileoverview Admin image upload — image processing / multer (bonus coverage).
 */

const request = require('supertest');
const fs = require('fs');
const path = require('path');
const app = require('../../app');
const { createAdminUser, generateAuthToken } = require('../helpers/testHelpers');

/** Minimal valid 1×1 PNG (binary) */
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

describe('POST /api/admin/upload (image processing)', () => {
  let adminToken;

  beforeEach(async () => {
    const admin = await createAdminUser({
      email: `admin-upload-${Date.now()}@example.com`,
    });
    adminToken = generateAuthToken(admin);
  });

  it('should accept a valid WebP/PNG image and return a persistent URL', async () => {
    const res = await request(app)
      .post('/api/admin/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', PNG_1X1, {
        filename: 'pixel.png',
        contentType: 'image/png',
      })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('url');
    expect(res.body.data.url).toMatch(/\/uploads\/products\//);

    const filename = res.body.data.url.split('/').pop();
    const abs = path.join(__dirname, '../../../public/uploads/products', filename);
    expect(fs.existsSync(abs)).toBe(true);
  });

  it('should return 400 when no image file is sent', async () => {
    const res = await request(app)
      .post('/api/admin/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(400);

    expect(res.body.success).toBe(false);
  });

  it('should reject disallowed file types (multer fileFilter)', async () => {
    const res = await request(app)
      .post('/api/admin/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', Buffer.from('not an image'), {
        filename: 'evil.exe',
        contentType: 'application/octet-stream',
      });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });

  it('should return 401 without admin token', async () => {
    await request(app)
      .post('/api/admin/upload')
      .attach('image', PNG_1X1, { filename: 'x.png', contentType: 'image/png' })
      .expect(401);
  });
});
