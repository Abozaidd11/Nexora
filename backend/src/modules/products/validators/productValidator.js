/**
 * @fileoverview Product Validators
 * @module modules/products/validators/productValidator
 */

const { ValidationError } = require('../../../core/errors');

/**
 * Validate product creation data
 */
const validateCreateProduct = (req, res, next) => {
  const { name, description, price, stock, category, discount, images, status } = req.body;

  const errors = [];

  if (!name || name.trim().length < 3) {
    errors.push({ field: 'name', message: 'Product name must be at least 3 characters' });
  }

  if (!description || description.trim().length < 10) {
    errors.push({ field: 'description', message: 'Description must be at least 10 characters' });
  }

  if (price === undefined || Number(price) <= 0) {
    errors.push({ field: 'price', message: 'Price must be greater than zero' });
  }

  const stockNum = Number(stock);
  if (stock === undefined || stockNum < 0 || !Number.isInteger(stockNum)) {
    errors.push({ field: 'stock', message: 'Stock must be a non-negative integer' });
  }

  if (!category) {
    errors.push({ field: 'category', message: 'Category is required' });
  }

  if (discount !== undefined) {
    const d = Number(discount);
    if (isNaN(d) || d < 0 || d > 100) {
      errors.push({ field: 'discount', message: 'Discount must be between 0 and 100' });
    }
  }

  if (status !== undefined && !['active', 'draft', 'hidden'].includes(status)) {
    errors.push({ field: 'status', message: 'Status must be active, draft, or hidden' });
  }

  if (errors.length > 0) {
    throw new ValidationError('Validation failed', errors);
  }

  next();
};

/**
 * Validate product update data
 */
const validateUpdateProduct = (req, res, next) => {
  const { name, description, price, stock, discount, status } = req.body;

  const errors = [];

  if (name !== undefined && name.trim().length < 3) {
    errors.push({ field: 'name', message: 'Product name must be at least 3 characters' });
  }

  if (description !== undefined && description.trim().length < 10) {
    errors.push({ field: 'description', message: 'Description must be at least 10 characters' });
  }

  if (price !== undefined && Number(price) <= 0) {
    errors.push({ field: 'price', message: 'Price must be greater than zero' });
  }

  if (stock !== undefined) {
    const stockNum = Number(stock);
    if (stockNum < 0 || !Number.isInteger(stockNum)) {
      errors.push({ field: 'stock', message: 'Stock must be a non-negative integer' });
    }
  }

  if (discount !== undefined) {
    const d = Number(discount);
    if (isNaN(d) || d < 0 || d > 100) {
      errors.push({ field: 'discount', message: 'Discount must be between 0 and 100' });
    }
  }

  if (status !== undefined && !['active', 'draft', 'hidden'].includes(status)) {
    errors.push({ field: 'status', message: 'Status must be active, draft, or hidden' });
  }

  if (errors.length > 0) {
    throw new ValidationError('Validation failed', errors);
  }

  next();
};

module.exports = {
  validateCreateProduct,
  validateUpdateProduct
};
