const request = require('supertest');
const fs = require('fs');
const path = require('path');
const app = require('../../app');
const { createTestUser, generateAuthToken } = require('../helpers/testHelpers');

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

describe('User Profile API', () => {
  let user;
  let token;

  beforeEach(async () => {
    user = await createTestUser({
      email: `profile-${Date.now()}@example.com`,
    });
    token = generateAuthToken(user);
  });

  it('should return current user profile', async () => {
    const res = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe(user.email);
    expect(res.body.data).not.toHaveProperty('password');
  });

  it('should update name and email', async () => {
    const res = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Updated Profile',
        email: 'updated-profile@example.com',
      })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Updated Profile');
    expect(res.body.data.email).toBe('updated-profile@example.com');
  });

  it('should reject duplicate profile email', async () => {
    await createTestUser({ email: 'taken-profile@example.com' });

    const res = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: 'taken-profile@example.com' })
      .expect(400);

    expect(res.body.success).toBe(false);
  });

  it('should upload and save a profile avatar URL', async () => {
    const res = await request(app)
      .post('/api/users/profile/avatar')
      .set('Authorization', `Bearer ${token}`)
      .attach('avatar', PNG_1X1, {
        filename: 'avatar.png',
        contentType: 'image/png',
      })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.url).toMatch(/\/uploads\/profiles\/.+\.webp$/);
    expect(res.body.data.user.profilePicture).toBe(res.body.data.url);

    const filename = res.body.data.url.split('/').pop();
    const abs = path.join(__dirname, '../../../public/uploads/profiles', filename);
    expect(fs.existsSync(abs)).toBe(true);
    fs.unlinkSync(abs);
  });
});
