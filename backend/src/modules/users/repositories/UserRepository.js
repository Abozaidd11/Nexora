/**
 * @fileoverview User Repository - Database Access Layer
 * @module modules/users/repositories/UserRepository
 */

const User = require('../models/User');

class UserRepository {
  /**
   * Find user by email
   * @param {string} email - User email
   * @param {boolean} includePassword - Include password field
   * @returns {Promise<Object|null>} User document
   */
  async findByEmail(email, includePassword = false) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    let query = User.findOne({ email: normalizedEmail });
    if (includePassword) {
      query = query.select('+password');
    }
    return query;
  }

  /**
   * Find user by ID
   * @param {string} id - User ID
   * @returns {Promise<Object|null>} User document
   */
  async findById(id) {
    return User.findById(id);
  }

  /**
   * Create new user
   * @param {Object} userData - User data
   * @returns {Promise<Object>} Created user
   */
  async create(userData) {
    return User.create(userData);
  }

  /**
   * Update user by ID
   * @param {string} id - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object|null>} Updated user
   */
  async updateById(id, updateData) {
    return User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  /**
   * Find user by verification token
   * @param {string} tokenHash - Hashed verification token
   * @returns {Promise<Object|null>} User document
   */
  async findByVerificationToken(tokenHash) {
    return User.findOne({
      emailVerificationToken: tokenHash,
      emailVerificationExpires: { $gt: Date.now() }
    });
  }

  /**
   * Find user by refresh token
   * @param {string} tokenHash - Hashed refresh token
   * @returns {Promise<Object|null>} User document
   */
  async findByRefreshToken(tokenHash) {
    return User.findOne({ refreshTokenHash: tokenHash }).select('+refreshTokenHash');
  }

  /**
   * Check if email exists
   * @param {string} email - Email to check
   * @returns {Promise<boolean>} True if exists
   */
  async emailExists(email) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const count = await User.countDocuments({ email: normalizedEmail });
    return count > 0;
  }

  /**
   * Check if email belongs to another user
   * @param {string} email - Email to check
   * @param {string} userId - Current user ID
   * @returns {Promise<boolean>} True if another user has this email
   */
  async emailExistsForOtherUser(email, userId) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const count = await User.countDocuments({
      email: normalizedEmail,
      _id: { $ne: userId }
    });
    return count > 0;
  }
}

module.exports = new UserRepository();
