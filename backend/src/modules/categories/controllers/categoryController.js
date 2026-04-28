/**
 * @fileoverview Category Controller
 * @module modules/categories/controllers/categoryController
 */

const categoryService = require('../services/CategoryService');
const asyncHandler = require('../../../core/middleware/asyncHandler');
const { sendSuccess } = require('../../../core/utils/response');

/**
 * @desc    Get all categories
 * @route   GET /api/categories
 * @access  Public
 */
const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getAllCategories();

  sendSuccess(res, categories, 'Categories retrieved successfully');
});

/**
 * @desc    Get category hierarchy
 * @route   GET /api/categories/hierarchy
 * @access  Public
 */
const getCategoryHierarchy = asyncHandler(async (req, res) => {
  const categories = await categoryService.getCategoryHierarchy();

  sendSuccess(res, categories, 'Category hierarchy retrieved successfully');
});

/**
 * @desc    Get category by ID
 * @route   GET /api/categories/:id
 * @access  Public
 */
const getCategoryById = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryById(req.params.id);

  sendSuccess(res, category, 'Category retrieved successfully');
});

/**
 * @desc    Create category
 * @route   POST /api/categories
 * @access  Private (Admin)
 */
const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body, req.user.userId);

  sendSuccess(res, category, 'Category created successfully', 201);
});

/**
 * @desc    Update category
 * @route   PUT /api/categories/:id
 * @access  Private (Admin)
 */
const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);

  sendSuccess(res, category, 'Category updated successfully');
});

/**
 * @desc    Delete category
 * @route   DELETE /api/categories/:id
 * @access  Private (Admin)
 */
const deleteCategory = asyncHandler(async (req, res) => {
  const result = await categoryService.deleteCategory(req.params.id);

  sendSuccess(res, result, 'Category deleted successfully');
});

module.exports = {
  getAllCategories,
  getCategoryHierarchy,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
