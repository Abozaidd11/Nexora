/**
 * @fileoverview Database Seeder - Initialize RBAC and Categories
 * @module scripts/seed
 */

require('dotenv').config();
const mongoose = require('mongoose');
const logger = require('../src/core/utils/logger');
const { seedRBAC } = require('../src/modules/rbac/seeders/rbacSeeder');
const Category = require('../src/modules/categories/models/Category');

/**
 * Seed categories
 */
const seedCategories = async () => {
  logger.info('🌱 Seeding categories...');

  const categories = [
    { name: 'Electronics', description: 'Electronic devices and accessories' },
    { name: 'Clothing', description: 'Fashion and apparel' },
    { name: 'Books', description: 'Books and publications' },
    { name: 'Home & Garden', description: 'Home improvement and garden supplies' },
    { name: 'Sports', description: 'Sports equipment and outdoor gear' }
  ];

  for (const catData of categories) {
    await Category.findOneAndUpdate(
      { name: catData.name },
      { ...catData, isActive: true },
      { upsert: true, new: true }
    );
  }

  logger.info(`✅ Seeded ${categories.length} categories`);
};

/**
 * Main seeder
 */
const runSeeder = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
    logger.info('✅ Database connected');

    // Seed RBAC
    await seedRBAC();

    // Seed categories
    await seedCategories();

    logger.info('✅ Seeding completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run seeder
runSeeder();
