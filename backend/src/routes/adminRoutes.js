/**
 * @fileoverview Admin Routes
 * @module routes/adminRoutes
 *
 * All routes require: authenticate → requireAdmin
 */

const express = require('express');
const path = require('path');
const router = express.Router();
const { authenticate } = require('../core/middleware/auth');
const requireAdmin = require('../core/middleware/requireAdmin');
const productController = require('../modules/products/controllers/productController');
const orderController = require('../modules/orders/controllers/orderController');
const User = require('../modules/users/models/User');
const reviewController = require('../modules/reviews/controllers/reviewController');
const { validateCreateProduct, validateUpdateProduct } = require('../modules/products/validators/productValidator');
const { validateStatusUpdate } = require('../modules/orders/validators/orderValidator');
const asyncHandler = require('../core/middleware/asyncHandler');
const Category = require('../modules/categories/models/Category');
const { sendSuccess } = require('../core/utils/response');
const { upload, processProductImage } = require('../core/middleware/upload');

// Apply auth + admin guard to every route in this router
router.use(authenticate, requireAdmin);

// ─── Products ────────────────────────────────────────────────────────────────

/**
 * @route   GET /api/admin/products
 * @desc    Get all products (admin view)
 */
router.get('/products', productController.getAllProducts);

/**
 * @route   POST /api/admin/products
 * @desc    Create a product (createdBy set to admin)
 */
router.post('/products', asyncHandler(validateCreateProduct), productController.createProduct);

/**
 * @route   PUT /api/admin/products/:id
 * @desc    Update a product
 */
router.put('/products/:id', asyncHandler(validateUpdateProduct), productController.updateProduct);

/**
 * @route   DELETE /api/admin/products/:id
 * @desc    Delete a product
 */
router.delete('/products/:id', productController.deleteProduct);

/**
 * @route   PATCH /api/admin/products/:id/toggle-status
 * @desc    Toggle product active/hidden
 */
router.patch('/products/:id/toggle-status', productController.toggleProductStatus);

/**
 * @route   GET /api/admin/categories
 * @desc    Get all categories for product form dropdown
 */
router.get('/categories', asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).select('_id name slug').sort('name');
  sendSuccess(res, categories, 'Categories retrieved');
}));

/**
 * @route   POST /api/admin/upload
 * @desc    Upload, optimize, and persist a single product image
 */
router.post('/upload', upload.single('image'), processProductImage, (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  const url = `${req.protocol}://${req.get('host')}/uploads/products/${req.file.filename}`;
  sendSuccess(res, { url }, 'Image uploaded successfully');
});

// ─── Orders ──────────────────────────────────────────────────────────────────

/**
 * @route   GET /api/admin/orders
 * @desc    Get all orders
 */
router.get('/orders', orderController.getAllOrders);

/**
 * @route   GET /api/admin/orders/:id
 * @desc    Get single order
 */
router.get('/orders/:id', orderController.getOrderById);

/**
 * @route   PATCH /api/admin/orders/:id/status
 * @desc    Update order status (admin only)
 */
router.patch('/orders/:id/status', validateStatusUpdate, orderController.updateOrderStatus);

/**
 * @route   GET /api/admin/orders/statistics
 * @desc    Order statistics
 */
router.get('/orders/statistics', orderController.getStatistics);

// ─── Users ───────────────────────────────────────────────────────────────────

/**
 * @route   GET /api/admin/users
 * @desc    Get all users
 */
router.get('/users', asyncHandler(async (req, res) => {
  const users = await User.find({}).select('_id name email role accountStatus createdAt').sort('-createdAt');
  sendSuccess(res, users, 'Users retrieved');
}));

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete a user
 */
router.delete('/users/:id', asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  sendSuccess(res, null, 'User deleted');
}));

// ─── Reviews ─────────────────────────────────────────────────────────────────

/**
 * @route   GET /api/admin/reviews
 * @desc    Get all customer reviews with user email + product name
 */
router.get('/reviews', reviewController.getAdminReviews);

module.exports = router;
