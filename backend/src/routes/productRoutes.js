/**
 * @fileoverview Product Routes
 * @module routes/productRoutes
 */

const express = require('express');
const router = express.Router();
const productController = require('../modules/products/controllers/productController');
const { validateCreateProduct, validateUpdateProduct } = require('../modules/products/validators/productValidator');
const { authenticate } = require('../core/middleware/auth');
const { requirePermission } = require('../core/middleware/rbac');
const asyncHandler = require('../core/middleware/asyncHandler');

// Public routes
router.get('/', productController.getAllProducts);
router.get('/search', productController.searchProducts);
router.get('/:id', productController.getProductById);

// Admin routes (protected)
router.post(
  '/',
  authenticate,
  requirePermission('product:create'),
  asyncHandler(validateCreateProduct),
  productController.createProduct
);

router.put(
  '/:id',
  authenticate,
  requirePermission('product:update'),
  asyncHandler(validateUpdateProduct),
  productController.updateProduct
);

router.delete(
  '/:id',
  authenticate,
  requirePermission('product:delete'),
  productController.deleteProduct
);

module.exports = router;
