/**
 * @fileoverview User Service - Business Logic Layer
 * @module modules/users/services/UserService
 */

const userRepository = require('../repositories/UserRepository');
const { NotFoundError, ValidationError } = require('../../../core/errors');

class UserService {
  normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  /**
   * Get user profile
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User profile
   */
  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    
    if (!user) {
      throw new NotFoundError('User');
    }

    return user.toSafeObject();
  }

  /**
   * Update user profile
   * @param {string} userId - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated user
   */
  async updateProfile(userId, updateData) {
    // Validate update data
    const allowedFields = ['name', 'email', 'profilePicture'];
    const filteredData = {};

    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredData[key] = updateData[key];
      }
    });

    if (typeof filteredData.name === 'string') {
      filteredData.name = filteredData.name.trim();
      if (filteredData.name.length < 2) {
        throw new ValidationError('Name must be at least 2 characters');
      }
    }

    if (typeof filteredData.email === 'string') {
      filteredData.email = this.normalizeEmail(filteredData.email);
      if (!/^\S+@\S+\.\S+$/.test(filteredData.email)) {
        throw new ValidationError('Please provide a valid email');
      }

      const emailTaken = await userRepository.emailExistsForOtherUser(filteredData.email, userId);
      if (emailTaken) {
        throw new ValidationError('Email already registered');
      }
    }

    if (typeof filteredData.profilePicture === 'string') {
      filteredData.profilePicture = filteredData.profilePicture.trim();
    }

    if (Object.keys(filteredData).length === 0) {
      throw new ValidationError('No valid fields to update');
    }

    const user = await userRepository.updateById(userId, filteredData);

    if (!user) {
      throw new NotFoundError('User');
    }

    return user.toSafeObject();
  }
}

module.exports = new UserService();
