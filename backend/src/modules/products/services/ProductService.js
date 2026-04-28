/**
 * @fileoverview Product Service - Business Logic Layer
 * @module modules/products/services/ProductService
 * 
 * Enhanced with:
 * - Redis caching for product data
 * - Event emission for low stock alerts
 * - Cache invalidation on updates
 */

const productRepository = require('../repositories/ProductRepository');
const Category = require('../../categories/models/Category');
const Product = require('../models/Product');
const { NotFoundError, ValidationError } = require('../../../core/errors');
const CacheService = require('../../cache/CacheService');
const EventBus = require('../../events/EventBus');
const config = require('../../../config');

const CACHE_PREFIX = 'product:';
const CACHE_TTL = config.cache.productTTL || 600; // 10 minutes
const LOW_STOCK_THRESHOLD = 10;

class ProductService {
  async resolveCategoryId(categoryInput) {
    if (!categoryInput) return null;

    const mongoose = require('mongoose');
    if (mongoose.Types.ObjectId.isValid(categoryInput)) {
      const existing = await Category.findById(categoryInput);
      if (existing) return existing._id;
      return null;
    }

    const normalized = String(categoryInput).trim().toLowerCase();
    const bySlug = await Category.findOne({ slug: normalized });
    if (bySlug) return bySlug._id;

    const byName = await Category.findOne({ name: { $regex: new RegExp(`^${normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } });
    if (byName) return byName._id;

    return null;
  }

  /**
   * Get all products with pagination (cached)
   * @param {Object} filters - Filter criteria
   * @param {Object} options - Pagination options
   * @returns {Promise<Object>} Products with pagination info
   */
  async getAllProducts(filters = {}, options = {}) {
    const { page = 1, limit = 20, category, minPrice, maxPrice } = options;

    // Create cache key
    const cacheKey = `${CACHE_PREFIX}list:page:${page}:limit:${limit}:category:${category || 'all'}`;

    // Try to get from cache
    return await CacheService.getOrSet(
      cacheKey,
      async () => {
        const queryFilters = {};
        if (minPrice !== undefined || maxPrice !== undefined) {
          queryFilters.price = {};
          if (minPrice !== undefined) queryFilters.price.$gte = Number(minPrice);
          if (maxPrice !== undefined) queryFilters.price.$lte = Number(maxPrice);
        }

        if (category) {
          // Accept both MongoDB ObjectId or category name/slug
          const mongoose = require('mongoose');
          if (mongoose.Types.ObjectId.isValid(category)) {
            queryFilters.category = category;
          } else {
            const categoryDoc = await Category.findOne({
              $or: [
                { name: { $regex: new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } },
                { slug: category.toLowerCase().replace(/\s+/g, '-') },
              ],
            });
            if (categoryDoc) {
              queryFilters.category = categoryDoc._id;
            } else {
              // Unknown category — return empty result
              return {
                products: [],
                pagination: { page: parseInt(page), limit: parseInt(limit), total: 0, pages: 0 },
              };
            }
          }
        }

        const [products, total] = await Promise.all([
          productRepository.findAll(queryFilters, { page, limit }),
          productRepository.count(queryFilters)
        ]);

        return {
          products,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        };
      },
      CACHE_TTL
    );
  }

  /**
   * Get product by ID (cached)
   * @param {string} id - Product ID
   * @returns {Promise<Object>} Product
   */
  async getProductById(id, includeInactive = false) {
    if (includeInactive) {
      const product = await Product.findById(id).populate('category', 'name slug');
      if (!product) {
        throw new NotFoundError('Product');
      }
      return product.toSafeObject();
    }

    const cacheKey = `${CACHE_PREFIX}${id}`;

    return await CacheService.getOrSet(
      cacheKey,
      async () => {
        const product = await productRepository.findById(id);
        
        if (!product) {
          throw new NotFoundError('Product');
        }

        return product.toSafeObject();
      },
      CACHE_TTL
    );
  }

  /**
   * Create product
   * @param {Object} productData - Product data
   * @param {string} userId - User ID creating the product
   * @returns {Promise<Object>} Created product
   */
  async createProduct(productData, userId) {
    // Validate stock
    if (productData.stock !== undefined && Number(productData.stock) < 0) {
      throw new ValidationError('Stock cannot be negative');
    }

    // Validate price
    if (Number(productData.price) <= 0) {
      throw new ValidationError('Price must be greater than zero');
    }

    // Validate/resolve category
    if (productData.category) {
      const categoryId = await this.resolveCategoryId(productData.category);
      if (!categoryId) {
        throw new ValidationError('Category does not exist');
      }
      productData.category = categoryId;
    }

    // Compute finalPrice
    const price = Number(productData.price);
    const discount = Number(productData.discount) || 0;
    const finalPrice = parseFloat((price - (price * discount / 100)).toFixed(2));

    const product = await productRepository.create({
      ...productData,
      price,
      discount,
      finalPrice,
      stock: Number(productData.stock) || 0,
      createdBy: userId
    });

    // Invalidate product listing cache
    await this.invalidateListCache();

    return product.toSafeObject();
  }

  /**
   * Update product
   * @param {string} id - Product ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated product
   */
  async updateProduct(id, updateData) {
    // Prevent updating sensitive fields
    delete updateData.createdBy;
    delete updateData.createdAt;

    // Validate stock if provided
    if (updateData.stock !== undefined && Number(updateData.stock) < 0) {
      throw new ValidationError('Stock cannot be negative');
    }

    // Validate price if provided
    if (updateData.price !== undefined && Number(updateData.price) <= 0) {
      throw new ValidationError('Price must be greater than zero');
    }

    // Recompute finalPrice if price or discount changed
    if (updateData.price !== undefined || updateData.discount !== undefined) {
      // We need to get current product to fill missing fields for calculation
      const existing = await productRepository.findById(id);
      if (!existing) throw new NotFoundError('Product');
      const price = updateData.price !== undefined ? Number(updateData.price) : existing.price;
      const discount = updateData.discount !== undefined ? Number(updateData.discount) : (existing.discount || 0);
      updateData.finalPrice = parseFloat((price - (price * discount / 100)).toFixed(2));
    }

    // Validate category if changed
    if (updateData.category) {
      const categoryId = await this.resolveCategoryId(updateData.category);
      if (!categoryId) {
        throw new ValidationError('Category does not exist');
      }
      updateData.category = categoryId;
    }

    const product = await productRepository.updateById(id, updateData);

    if (!product) {
      throw new NotFoundError('Product');
    }

    // Invalidate cache
    await this.invalidateProductCache(id);

    // Check for low stock and emit alert
    if (product.stock <= LOW_STOCK_THRESHOLD && product.stock > 0) {
      await EventBus.emit('product.stock.low', {
        productId: product._id,
        productName: product.name,
        currentStock: product.stock,
        threshold: LOW_STOCK_THRESHOLD
      });
    }

    return product.toSafeObject();
  }

  /**
   * Delete product (soft delete)
   * @param {string} id - Product ID
   * @returns {Promise<Object>} Deleted product
   */
  async deleteProduct(id) {
    const product = await productRepository.deleteById(id);

    if (!product) {
      throw new NotFoundError('Product');
    }

    // Invalidate cache
    await this.invalidateProductCache(id);

    return { message: 'Product deleted successfully' };
  }

  /**
   * Search products
   * @param {string} searchTerm - Search term
   * @param {Object} options - Search options
   * @returns {Promise<Object>} Search results
   */
  async searchProducts(searchTerm, options = {}) {
    const { page = 1, limit = 20 } = options;

    const products = await productRepository.search(searchTerm, { page, limit });
    const total = products.length; // Simplified count

    return {
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total
      }
    };
  }

  /**
   * Update product stock
   * @param {string} id - Product ID
   * @param {number} quantity - Quantity to add/remove
   * @returns {Promise<Object>} Updated product
   */
  async updateStock(id, quantity) {
    const product = await productRepository.findById(id);

    if (!product) {
      throw new NotFoundError('Product');
    }

    const newStock = product.stock + quantity;

    if (newStock < 0) {
      throw new ValidationError('Insufficient stock');
    }

    const updatedProduct = await productRepository.updateStock(id, quantity);

    // Invalidate cache
    await this.invalidateProductCache(id);

    // Check for low stock and emit alert
    if (updatedProduct.stock <= LOW_STOCK_THRESHOLD && updatedProduct.stock > 0) {
      await EventBus.emit('product.stock.low', {
        productId: updatedProduct._id,
        productName: updatedProduct.name,
        currentStock: updatedProduct.stock,
        threshold: LOW_STOCK_THRESHOLD
      });
    }

    return updatedProduct.toSafeObject();
  }

  /**
   * Toggle product active/inactive status
   */
  async toggleStatus(id) {
    const product = await productRepository.findById(id);
    if (!product) throw new NotFoundError('Product');

    const newStatus = product.status === 'active' ? 'hidden' : 'active';
    const updated = await productRepository.updateById(id, {
      status: newStatus,
      isActive: newStatus === 'active'
    });

    await this.invalidateProductCache(id);
    return updated.toSafeObject();
  }

  /**
   * Backward-compatible method used by older tests
   */
  async getProducts(filters = {}, includeInactiveForAdmin = false) {
    const page = Number(filters.page) || 1;
    const limit = Number(filters.limit) || 20;

    const query = {};
    if (!includeInactiveForAdmin) {
      query.isActive = true;
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.price = {};
      if (filters.minPrice !== undefined) query.price.$gte = Number(filters.minPrice);
      if (filters.maxPrice !== undefined) query.price.$lte = Number(filters.maxPrice);
    }

    const skip = (page - 1) * limit;
    const [products, total] = await Promise.all([
      Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Product.countDocuments(query)
    ]);

    return {
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Invalidate product cache
   */
  async invalidateProductCache(productId) {
    await CacheService.del(`${CACHE_PREFIX}${productId}`);
    await this.invalidateListCache();
  }

  /**
   * Invalidate product list cache
   */
  async invalidateListCache() {
    await CacheService.delPattern(`${CACHE_PREFIX}list:*`);
  }
}

module.exports = new ProductService();
