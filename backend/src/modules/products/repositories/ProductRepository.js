/**
 * @fileoverview Product Repository - Database Access Layer
 * @module modules/products/repositories/ProductRepository
 */

const Product = require('../models/Product');

class ProductRepository {
  /**
   * Find all products with filters
   * @param {Object} filters - Query filters
   * @param {Object} options - Query options (pagination, sort)
   * @returns {Promise<Array>} Products
   */
  async findAll(filters = {}, options = {}) {
    const {
      page = 1,
      limit = 20,
      sort = { createdAt: -1 }
    } = options;

    const skip = (page - 1) * limit;

    const query = { isActive: true, ...filters };

    return Product.find(query)
      .populate('category', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  /**
   * Count products with filters
   * @param {Object} filters - Query filters
   * @returns {Promise<number>} Count
   */
  async count(filters = {}) {
    const query = { isActive: true, ...filters };
    return Product.countDocuments(query);
  }

  /**
   * Find product by ID
   * @param {string} id - Product ID
   * @returns {Promise<Object|null>} Product
   */
  async findById(id) {
    return Product.findOne({ _id: id, isActive: true })
      .populate('category', 'name slug');
  }

  /**
   * Find product by slug
   * @param {string} slug - Product slug
   * @returns {Promise<Object|null>} Product
   */
  async findBySlug(slug) {
    return Product.findOne({ slug, isActive: true })
      .populate('category', 'name slug');
  }

  /**
   * Create product
   * @param {Object} productData - Product data
   * @returns {Promise<Object>} Created product
   */
  async create(productData) {
    return Product.create(productData);
  }

  /**
   * Update product by ID
   * @param {string} id - Product ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object|null>} Updated product
   */
  async updateById(id, updateData) {
    return Product.findOneAndUpdate(
      { _id: id, isActive: true },
      updateData,
      { new: true, runValidators: true }
    ).populate('category', 'name slug');
  }

  /**
   * Soft delete product
   * @param {string} id - Product ID
   * @returns {Promise<Object|null>} Deleted product
   */
  async deleteById(id) {
    return Product.findOneAndUpdate(
      { _id: id, isActive: true },
      { isActive: false },
      { new: true }
    );
  }

  /**
   * Update stock
   * @param {string} id - Product ID
   * @param {number} quantity - Quantity change (positive or negative)
   * @returns {Promise<Object|null>} Updated product
   */
  async updateStock(id, quantity) {
    return Product.findOneAndUpdate(
      { _id: id, isActive: true },
      { $inc: { stock: quantity } },
      { new: true, runValidators: true }
    );
  }

  /**
   * Search products
   * @param {string} searchTerm - Search term
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Products
   */
  async search(searchTerm, options = {}) {
    const {
      page = 1,
      limit = 20
    } = options;

    const skip = (page - 1) * limit;

    return Product.find({
      $text: { $search: searchTerm },
      isActive: true
    })
      .populate('category', 'name slug')
      .skip(skip)
      .limit(limit);
  }
}

module.exports = new ProductRepository();
