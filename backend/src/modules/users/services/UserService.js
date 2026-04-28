/**
 * @fileoverview User Service - Business Logic Layer
 * @module modules/users/services/UserService
 */

const userRepository = require('../repositories/UserRepository');
const { NotFoundError, ValidationError } = require('../../../core/errors');

class UserService {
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
    const allowedFields = ['name'];
    const filteredData = {};

    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredData[key] = updateData[key];
      }
    });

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
