/**
 * @fileoverview User Controller
 * @module modules/users/controllers/userController
 */

const userService = require('../services/UserService');
const asyncHandler = require('../../../core/middleware/asyncHandler');
const { sendSuccess } = require('../../../core/utils/response');

/**
 * @desc    Get user profile
 * @route   GET /api/users/profile
 * @access  Private
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user.userId);

  sendSuccess(res, user, 'Profile retrieved successfully');
});

/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user.userId, req.body);

  sendSuccess(res, user, 'Profile updated successfully');
});

module.exports = {
  getProfile,
  updateProfile
};
