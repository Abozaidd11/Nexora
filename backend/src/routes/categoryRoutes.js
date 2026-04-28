/**
 * @fileoverview Category Routes
 * @module routes/categoryRoutes
 */

const express = require('express');
const router = express.Router();
const categoryController = require('../modules/categories/controllers/categoryController');
const { authenticate } = require('../core/middleware/auth');
const { requirePermission } = require('../core/middleware/rbac');

// Public routes
router.get('/', categoryController.getAllCategories);
router.get('/hierarchy', categoryController.getCategoryHierarchy);
router.get('/:id', categoryController.getCategoryById);

// Admin routes (protected)
router.post(
  '/',
  authenticate,
  requirePermission('category:create'),
  categoryController.createCategory
);

router.put(
  '/:id',
  authenticate,
  requirePermission('category:update'),
  categoryController.updateCategory
);

router.delete(
  '/:id',
  authenticate,
  requirePermission('category:delete'),
  categoryController.deleteCategory
);

module.exports = router;
