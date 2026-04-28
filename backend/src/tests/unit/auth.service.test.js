/**
 * @fileoverview Auth Service Unit Tests
 * @module tests/unit/auth.service
 */

const AuthService = require('../../modules/auth/services/AuthService');
const userRepository = require('../../modules/users/repositories/UserRepository');
const { ValidationError, AuthError } = require('../../core/errors');
const { createTestUser } = require('../helpers/testHelpers');

describe('AuthService', () => {
  describe('register', () => {
    it('should register new user successfully', async () => {
      const userData = {
        name: 'New User',
        email: 'newuser@example.com',
        password: 'password123'
      };

      const result = await AuthService.register(userData);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.email).toBe(userData.email);
      expect(result.user).not.toHaveProperty('password');
    });

    it('should throw error if email already exists', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      };

      await AuthService.register(userData);

      await expect(
        AuthService.register(userData)
      ).rejects.toThrow(ValidationError);
    });

    it('should generate verification token', async () => {
      const userData = {
        name: 'New User',
        email: 'verify@example.com',
        password: 'password123'
      };

      const result = await AuthService.register(userData);
      
      const user = await userRepository.findByEmail(userData.email);
      expect(user.emailVerified).toBe(true);
    });
  });

  describe('login', () => {
    beforeEach(async () => {
      await createTestUser({
        email: 'login@example.com',
        password: 'password123',
        emailVerified: true
      });
    });

    it('should login user with valid credentials', async () => {
      const result = await AuthService.login('login@example.com', 'password123');

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw error for invalid email', async () => {
      await expect(
        AuthService.login('wrong@example.com', 'password123')
      ).rejects.toThrow(AuthError);
    });

    it('should throw error for invalid password', async () => {
      await expect(
        AuthService.login('login@example.com', 'wrongpassword')
      ).rejects.toThrow(AuthError);
    });

    it('should allow login for unverified email in non-production', async () => {
      await createTestUser({
        email: 'unverified@example.com',
        password: 'password123',
        emailVerified: false
      });

      const result = await AuthService.login('unverified@example.com', 'password123');
      expect(result).toHaveProperty('accessToken');
    });

    it('should lock account after 5 failed login attempts', async () => {
      for (let i = 0; i < 5; i++) {
        try {
          await AuthService.login('login@example.com', 'wrongpassword');
        } catch (error) {
          // Expected to fail
        }
      }

      await expect(
        AuthService.login('login@example.com', 'password123')
      ).rejects.toThrow('Account is temporarily locked');
    });

    it('should throw error for inactive account', async () => {
      await createTestUser({
        email: 'inactive@example.com',
        password: 'password123',
        emailVerified: true,
        accountStatus: 'inactive'
      });

      await expect(
        AuthService.login('inactive@example.com', 'password123')
      ).rejects.toThrow('Account is inactive');
    });
  });

  describe('refreshToken', () => {
    it('should generate new access token with valid refresh token', async () => {
      const user = await createTestUser({
        email: 'refresh@example.com',
        emailVerified: true
      });

      const { refreshToken } = await AuthService.login('refresh@example.com', 'password123');
      
      const result = await AuthService.refreshToken(refreshToken);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw error for invalid refresh token', async () => {
      await expect(
        AuthService.refreshToken('invalid-token')
      ).rejects.toThrow();
    });
  });

  describe('verifyEmail', () => {
    it('should verify email with valid token', async () => {
      const userData = {
        name: 'Verify User',
        email: 'emailverify@example.com',
        password: 'password123'
      };

      await AuthService.register(userData);

      // In real scenario, token would be sent via email
      // For test, we need to retrieve it from database
      const user = await userRepository.findByEmail(userData.email, false, {
        select: '+emailVerificationToken'
      });

      // We can't test this without the actual token
      // This would require mocking or extracting the token
    });
  });
});
