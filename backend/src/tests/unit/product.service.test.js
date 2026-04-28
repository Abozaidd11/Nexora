/**
 * @fileoverview Product Service Unit Tests
 * @module tests/unit/product.service
 */

const ProductService = require('../../modules/products/services/ProductService');
const { createAdminUser, createTestProduct } = require('../helpers/testHelpers');
const { NotFoundError, ValidationError } = require('../../core/errors');

describe('ProductService', () => {
  let admin;

  beforeEach(async () => {
    admin = await createAdminUser();
  });

  describe('createProduct', () => {
    it('should create product successfully', async () => {
      const productData = {
        name: 'New Product',
        description: 'Test description',
        price: 150,
        stock: 20,
        category: 'electronics'
      };

      const product = await ProductService.createProduct(productData);

      expect(product.name).toBe(productData.name);
      expect(product.price).toBe(productData.price);
      expect(product.isActive).toBe(true);
    });

    it('should throw error for invalid price', async () => {
      const productData = {
        name: 'Invalid Product',
        price: -10,
        stock: 20
      };

      await expect(
        ProductService.createProduct(productData)
      ).rejects.toThrow();
    });
  });

  describe('getProducts', () => {
    beforeEach(async () => {
      await createTestProduct({ name: 'Product 1', price: 100 });
      await createTestProduct({ name: 'Product 2', price: 200 });
      await createTestProduct({ name: 'Product 3', price: 300, isActive: false });
    });

    it('should return only active products by default', async () => {
      const products = await ProductService.getProducts({});

      expect(products.products).toHaveLength(2);
    });

    it('should return all products including inactive for admin', async () => {
      const products = await ProductService.getProducts({}, true);

      expect(products.products.length).toBeGreaterThanOrEqual(2);
    });

    it('should filter by price range', async () => {
      const products = await ProductService.getProducts({
        minPrice: 150,
        maxPrice: 250
      });

      expect(products.products).toHaveLength(1);
      expect(products.products[0].price).toBe(200);
    });

    it('should support pagination', async () => {
      const page1 = await ProductService.getProducts({ page: 1, limit: 1 });
      const page2 = await ProductService.getProducts({ page: 2, limit: 1 });

      expect(page1.products).toHaveLength(1);
      expect(page2.products).toHaveLength(1);
      expect(page1.products[0]._id).not.toEqual(page2.products[0]._id);
    });
  });

  describe('updateProduct', () => {
    let product;

    beforeEach(async () => {
      product = await createTestProduct();
    });

    it('should update product successfully', async () => {
      const updates = {
        name: 'Updated Name',
        price: 250
      };

      const updated = await ProductService.updateProduct(product._id, updates);

      expect(updated.name).toBe(updates.name);
      expect(updated.price).toBe(updates.price);
    });

    it('should throw error if product not found', async () => {
      const fakeId = '507f1f77bcf86cd799439011';

      await expect(
        ProductService.updateProduct(fakeId, { name: 'Test' })
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe('deleteProduct', () => {
    let product;

    beforeEach(async () => {
      product = await createTestProduct();
    });

    it('should soft delete product (set inactive)', async () => {
      await ProductService.deleteProduct(product._id);

      const deleted = await ProductService.getProductById(product._id, true);
      expect(deleted.isActive).toBe(false);
    });
  });
});
