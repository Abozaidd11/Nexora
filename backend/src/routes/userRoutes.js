/**
 * @fileoverview User Routes
 * @module routes/userRoutes
 */

const express = require('express');
const router = express.Router();
const userController = require('../modules/users/controllers/userController');
const { authenticate } = require('../core/middleware/auth');

// All routes require authentication
router.use(authenticate);

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

module.exports = router;
