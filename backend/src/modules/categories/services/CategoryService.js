/**
 * @fileoverview Category Service
 * @module modules/categories/services/CategoryService
 */

const categoryRepository = require('../repositories/CategoryRepository');
const { NotFoundError, ValidationError } = require('../../../core/errors');

class CategoryService {
  /**
   * Get all categories
   * @returns {Promise<Array>} Categories
   */
  async getAllCategories() {
    return categoryRepository.findAll();
  }

  /**
   * Get root categories (hierarchy)
   * @returns {Promise<Array>} Root categories with subcategories
   */
  async getCategoryHierarchy() {
    const rootCategories = await categoryRepository.findRootCategories();
    
    // Populate subcategories for each root category
    for (const category of rootCategories) {
      const subcategories = await categoryRepository.findSubcategories(category._id);
      category.subcategories = subcategories;
    }

    return rootCategories;
  }

  /**
   * Get category by ID
   * @param {string} id - Category ID
   * @returns {Promise<Object>} Category
   */
  async getCategoryById(id) {
    const category = await categoryRepository.findById(id);

    if (!category) {
      throw new NotFoundError('Category');
    }

    return category;
  }

  /**
   * Create category
   * @param {Object} categoryData - Category data
   * @param {string} userId - User ID creating the category
   * @returns {Promise<Object>} Created category
   */
  async createCategory(categoryData, userId) {
    // Validate parent if provided
    if (categoryData.parent) {
      const parentExists = await categoryRepository.exists(categoryData.parent);
      if (!parentExists) {
        throw new NotFoundError('Parent category');
      }
    }

    const category = await categoryRepository.create({
      ...categoryData,
      createdBy: userId
    });

    return category;
  }

  /**
   * Update category
   * @param {string} id - Category ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated category
   */
  async updateCategory(id, updateData) {
    // Prevent updating sensitive fields
    delete updateData.createdBy;
    delete updateData.createdAt;

    // Validate parent if provided
    if (updateData.parent) {
      // Prevent circular reference
      if (updateData.parent === id) {
        throw new ValidationError('Category cannot be its own parent');
      }

      const parentExists = await categoryRepository.exists(updateData.parent);
      if (!parentExists) {
        throw new NotFoundError('Parent category');
      }
    }

    const category = await categoryRepository.updateById(id, updateData);

    if (!category) {
      throw new NotFoundError('Category');
    }

    return category;
  }

  /**
   * Delete category
   * @param {string} id - Category ID
   * @returns {Promise<Object>} Deleted category
   */
  async deleteCategory(id) {
    // Check if category has subcategories
    const subcategories = await categoryRepository.findSubcategories(id);
    
    if (subcategories.length > 0) {
      throw new ValidationError('Cannot delete category with subcategories');
    }

    const category = await categoryRepository.deleteById(id);

    if (!category) {
      throw new NotFoundError('Category');
    }

    return { message: 'Category deleted successfully' };
  }
}

module.exports = new CategoryService();
