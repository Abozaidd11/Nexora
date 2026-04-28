/**
 * @fileoverview Category Repository
 * @module modules/categories/repositories/CategoryRepository
 */

const Category = require('../models/Category');

class CategoryRepository {
  /**
   * Find all categories
   * @param {Object} filters - Query filters
   * @returns {Promise<Array>} Categories
   */
  async findAll(filters = {}) {
    const query = { isActive: true, ...filters };
    return Category.find(query).populate('parent', 'name slug');
  }

  /**
   * Find category by ID
   * @param {string} id - Category ID
   * @returns {Promise<Object|null>} Category
   */
  async findById(id) {
    return Category.findOne({ _id: id, isActive: true })
      .populate('parent', 'name slug');
  }

  /**
   * Find category by slug
   * @param {string} slug - Category slug
   * @returns {Promise<Object|null>} Category
   */
  async findBySlug(slug) {
    return Category.findOne({ slug, isActive: true })
      .populate('parent', 'name slug');
  }

  /**
   * Find root categories (no parent)
   * @returns {Promise<Array>} Root categories
   */
  async findRootCategories() {
    return Category.find({ parent: null, isActive: true });
  }

  /**
   * Find subcategories
   * @param {string} parentId - Parent category ID
   * @returns {Promise<Array>} Subcategories
   */
  async findSubcategories(parentId) {
    return Category.find({ parent: parentId, isActive: true });
  }

  /**
   * Create category
   * @param {Object} categoryData - Category data
   * @returns {Promise<Object>} Created category
   */
  async create(categoryData) {
    return Category.create(categoryData);
  }

  /**
   * Update category by ID
   * @param {string} id - Category ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object|null>} Updated category
   */
  async updateById(id, updateData) {
    return Category.findOneAndUpdate(
      { _id: id, isActive: true },
      updateData,
      { new: true, runValidators: true }
    ).populate('parent', 'name slug');
  }

  /**
   * Soft delete category
   * @param {string} id - Category ID
   * @returns {Promise<Object|null>} Deleted category
   */
  async deleteById(id) {
    return Category.findOneAndUpdate(
      { _id: id, isActive: true },
      { isActive: false },
      { new: true }
    );
  }

  /**
   * Check if category exists
   * @param {string} id - Category ID
   * @returns {Promise<boolean>} True if exists
   */
  async exists(id) {
    const count = await Category.countDocuments({ _id: id, isActive: true });
    return count > 0;
  }
}

module.exports = new CategoryRepository();
