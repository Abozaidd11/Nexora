/**
 * @fileoverview Product Controller
 * @module modules/products/controllers/productController
 */

const productService = require('../services/ProductService');
const asyncHandler = require('../../../core/middleware/asyncHandler');
const { sendSuccess } = require('../../../core/utils/response');

/**
 * @desc    Get all products
 * @route   GET /api/products
 * @access  Public
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const { page, limit, category, minPrice, maxPrice } = req.query;

  const result = await productService.getAllProducts(
    {},
    { page, limit, category, minPrice, maxPrice }
  );

  sendSuccess(res, result, 'Products retrieved successfully');
});

/**
 * @desc    Get product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);

  sendSuccess(res, product, 'Product retrieved successfully');
});

/**
 * @desc    Create product
 * @route   POST /api/products
 * @access  Private (Admin)
 */
const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body, req.user.userId);

  sendSuccess(res, product, 'Product created successfully', 201);
});

/**
 * @desc    Update product
 * @route   PUT /api/products/:id
 * @access  Private (Admin)
 */
const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);

  sendSuccess(res, product, 'Product updated successfully');
});

/**
 * @desc    Delete product
 * @route   DELETE /api/products/:id
 * @access  Private (Admin)
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const result = await productService.deleteProduct(req.params.id);

  sendSuccess(res, result, 'Product deleted successfully');
});

/**
 * @desc    Search products
 * @route   GET /api/products/search
 * @access  Public
 */
const searchProducts = asyncHandler(async (req, res) => {
  const { q, page, limit } = req.query;

  const result = await productService.searchProducts(q, { page, limit });

  sendSuccess(res, result, 'Search completed successfully');
});

/**
 * @desc    Toggle product status active/hidden
 * @route   PATCH /api/admin/products/:id/toggle-status
 * @access  Private (Admin)
 */
const toggleProductStatus = asyncHandler(async (req, res) => {
  const product = await productService.toggleStatus(req.params.id);
  sendSuccess(res, product, 'Product status updated');
});

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  toggleProductStatus
};
