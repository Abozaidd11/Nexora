/**
 * @fileoverview User Routes
 * @module routes/userRoutes
 */

const express = require('express');
const router = express.Router();
const userController = require('../modules/users/controllers/userController');
const { authenticate } = require('../core/middleware/auth');
const { upload, processProfileImage } = require('../core/middleware/upload');

// All routes require authentication
router.use(authenticate);

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.post('/profile/avatar', upload.single('avatar'), processProfileImage, userController.uploadAvatar);

module.exports = router;
