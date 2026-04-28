/**
 * @fileoverview Test Helpers & Fixtures
 * @module tests/helpers/testHelpers
 */

const { generateAccessToken } = require('../../core/security/jwt');
const User = require('../../modules/users/models/User');
const Product = require('../../modules/products/models/Product');
const Category = require('../../modules/categories/models/Category');
const { seedRBAC: seedRBACFromSeeder } = require('../../modules/rbac/seeders/rbacSeeder');

/**
 * Create test user
 */
const createTestUser = async (overrides = {}) => {
  const userData = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    role: 'customer',
    emailVerified: true,
    accountStatus: 'active',
    ...overrides
  };

  const user = await User.create(userData);
  return user;
};

/**
 * Create admin user
 */
const createAdminUser = async (overrides = {}) => {
  return createTestUser({
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin',
    ...overrides
  });
};

/**
 * Generate auth token for user
 */
const generateAuthToken = (user) => {
  return generateAccessToken({
    userId: user._id.toString(),
    email: user.email,
    role: user.role
  });
};

const ensureDefaultCategory = async () => {
  const existing = await Category.findOne({ slug: 'electronics' });
  if (existing) return existing;

  return Category.create({
    name: 'Electronics',
    slug: 'electronics',
    description: 'Default test category',
    isActive: true
  });
};

/**
 * Create test product
 */
const createTestProduct = async (overrides = {}) => {
  const defaultCategory = await ensureDefaultCategory();

  const productData = {
    name: `Test Product ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    description: 'Test Description',
    price: 100,
    stock: 50,
    category: defaultCategory._id,
    isActive: true,
    ...overrides
  };

  if (typeof productData.category === 'string') {
    const bySlug = await Category.findOne({ slug: productData.category.toLowerCase() });
    if (bySlug) {
      productData.category = bySlug._id;
    }
  }

  if (productData.isActive === false && !productData.status) {
    productData.status = 'hidden';
  }

  const product = await Product.create(productData);
  return product;
};

/**
 * Create multiple test products
 */
const createTestProducts = async (count = 3) => {
  const products = [];
  
  for (let i = 1; i <= count; i++) {
    const product = await createTestProduct({
      name: `Test Product ${i}`,
      price: 100 * i,
      stock: 10 * i
    });
    products.push(product);
  }
  
  return products;
};

/** Re-use production RBAC seeder so Permission schema (resource/action) stays valid */
const seedRBAC = async () => seedRBACFromSeeder();

module.exports = {
  createTestUser,
  createAdminUser,
  generateAuthToken,
  createTestProduct,
  createTestProducts,
  seedRBAC
};
