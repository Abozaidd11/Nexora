/**
 * @fileoverview Authentication Service - Business Logic Layer
 * @module modules/auth/services/AuthService
 */

const logger = require('../../../core/utils/logger');
const userRepository = require('../../users/repositories/UserRepository');
const { generateAccessToken, generateRefreshToken, verifyToken } = require('../../../core/security/jwt');
const { hashToken, generateToken } = require('../../../core/security/hash');
const { AuthError, ValidationError, NotFoundError } = require('../../../core/errors');

class AuthService {
  normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} User and tokens
   */
  async register({ name, email, password }) {
    const normalizedEmail = this.normalizeEmail(email);

    // Check if email already exists
    const emailExists = await userRepository.emailExists(normalizedEmail);
    if (emailExists) {
      throw new ValidationError('Email already registered');
    }

    // Generate email verification token
    const verificationToken = generateToken(32);
    const verificationTokenHash = hashToken(verificationToken);

    // Determine role — only the predefined admin credentials get admin role
    const ADMIN_EMAIL = 'admin@gmail.com';
    const ADMIN_PASSWORD = 'admin123';
    const role = (normalizedEmail === ADMIN_EMAIL && password === ADMIN_PASSWORD)
      ? 'admin'
      : 'customer';

    // Create user (auto-verify email in development)
    const user = await userRepository.create({
      name,
      email: normalizedEmail,
      password,
      role,
      emailVerified: true,
      emailVerificationToken: verificationTokenHash,
      emailVerificationExpires: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
    });

    // Generate tokens
    const accessToken = generateAccessToken({ 
      userId: user._id, 
      email: user.email,
      role: user.role 
    });
    
    const refreshToken = generateRefreshToken({ userId: user._id });

    // Hash and store refresh token
    const refreshTokenHash = hashToken(refreshToken);
    await userRepository.updateById(user._id, { refreshTokenHash });

    // TODO: Send verification email
    logger.info(` Email verification token (for testing): ${verificationToken}`);
    logger.info(`   Use this to verify: POST /api/auth/verify-email with { "token": "${verificationToken}" }`);

    return {
      user: user.toSafeObject(),
      accessToken,
      refreshToken
    };
  }

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} User and tokens
   */
  async login(email, password) {
    const normalizedEmail = this.normalizeEmail(email);

    // Find user with password
    const user = await userRepository.findByEmail(normalizedEmail, true);
    
    if (!user) {
      throw new AuthError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    // Check if account is locked
    if (user.isLocked()) {
      throw new AuthError('Account is temporarily locked due to multiple failed login attempts', 'ACCOUNT_LOCKED');
    }

    // Check if account is active
    if (user.accountStatus !== 'active') {
      throw new AuthError(`Account is ${user.accountStatus}`, 'ACCOUNT_INACTIVE');
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      await user.incrementLoginAttempts();
      throw new AuthError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    // Check if email is verified (skip in development)
    if (process.env.NODE_ENV === 'production' && !user.emailVerified) {
      throw new AuthError('Please verify your email before logging in', 'EMAIL_NOT_VERIFIED');
    }

    // Reset login attempts on successful login
    await user.resetLoginAttempts();

    // Generate tokens
    const accessToken = generateAccessToken({ 
      userId: user._id, 
      email: user.email,
      role: user.role 
    });
    
    const refreshToken = generateRefreshToken({ userId: user._id });

    // Hash and store refresh token
    const refreshTokenHash = hashToken(refreshToken);
    await userRepository.updateById(user._id, { refreshTokenHash });

    return {
      user: user.toSafeObject(),
      accessToken,
      refreshToken
    };
  }

  /**
   * Refresh access token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<Object>} New tokens
   */
  async refreshToken(refreshToken) {
    if (!refreshToken) {
      throw new AuthError('Refresh token required', 'TOKEN_REQUIRED');
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = verifyToken(refreshToken);
    } catch (error) {
      throw new AuthError('Invalid or expired refresh token', 'INVALID_TOKEN');
    }

    // Hash token and find user
    const tokenHash = hashToken(refreshToken);
    const user = await userRepository.findByRefreshToken(tokenHash);

    if (!user) {
      throw new AuthError('Invalid refresh token', 'INVALID_TOKEN');
    }

    // Check account status
    if (user.accountStatus !== 'active') {
      throw new AuthError('Account is not active', 'ACCOUNT_INACTIVE');
    }

    // Generate new tokens (token rotation)
    const newAccessToken = generateAccessToken({ 
      userId: user._id, 
      email: user.email,
      role: user.role 
    });
    
    const newRefreshToken = generateRefreshToken({ userId: user._id });

    // Update refresh token in database
    const newRefreshTokenHash = hashToken(newRefreshToken);
    await userRepository.updateById(user._id, { refreshTokenHash: newRefreshTokenHash });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    };
  }

  /**
   * Logout user
   * @param {string} userId - User ID
   */
  async logout(userId) {
    // Remove refresh token
    await userRepository.updateById(userId, { 
      $unset: { refreshTokenHash: 1 } 
    });

    return { message: 'Logged out successfully' };
  }

  /**
   * Verify email
   * @param {string} token - Verification token
   * @returns {Promise<Object>} Success message
   */
  async verifyEmail(token) {
    const tokenHash = hashToken(token);
    const user = await userRepository.findByVerificationToken(tokenHash);

    if (!user) {
      throw new AuthError('Invalid or expired verification token', 'INVALID_TOKEN');
    }

    // Mark email as verified
    await userRepository.updateById(user._id, {
      emailVerified: true,
      $unset: { 
        emailVerificationToken: 1, 
        emailVerificationExpires: 1 
      }
    });

    return { message: 'Email verified successfully' };
  }
}

module.exports = new AuthService();
