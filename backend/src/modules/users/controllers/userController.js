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

/**
 * @desc    Upload user profile picture
 * @route   POST /api/users/profile/avatar
 * @access  Private
 */
const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  const url = `${req.protocol}://${req.get('host')}/uploads/profiles/${req.file.filename}`;
  const user = await userService.updateProfile(req.user.userId, { profilePicture: url });

  sendSuccess(res, { user, url }, 'Profile picture uploaded successfully');
});

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar
};
