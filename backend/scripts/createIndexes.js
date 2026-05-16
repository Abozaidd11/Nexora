/**
 * Database Index Script
 * 
 * Creates optimized indexes for analytics queries
 * Run this script to ensure optimal analytics performance
 */

const mongoose = require('mongoose');
const config = require('../config');
const logger = require('../src/core/utils/logger');

const createAnalyticsIndexes = async () => {
  try {
    logger.info(' Creating analytics indexes...');

    // Connect to MongoDB
    await mongoose.connect(config.mongoUri);
    logger.info(' Connected to MongoDB');

    const db = mongoose.connection.db;

    // Orders collection indexes
    logger.info('Creating Order indexes...');
    await db.collection('orders').createIndex({ createdAt: -1 });
    await db.collection('orders').createIndex({ status: 1 });
    await db.collection('orders').createIndex({ user: 1, createdAt: -1 });
    await db.collection('orders').createIndex({ status: 1, createdAt: -1 });
    await db.collection('orders').createIndex({ paymentStatus: 1, status: 1 });
    await db.collection('orders').createIndex({ 'items.productId': 1 });
    logger.info(' Order indexes created');

    // Products collection indexes
    logger.info('Creating Product indexes...');
    await db.collection('products').createIndex({ category: 1 });
    await db.collection('products').createIndex({ stock: 1 });
    await db.collection('products').createIndex({ isActive: 1, stock: 1 });
    await db.collection('products').createIndex({ createdAt: -1 });
    logger.info(' Product indexes created');

    // Users collection indexes
    logger.info('Creating User indexes...');
    await db.collection('users').createIndex({ createdAt: -1 });
    await db.collection('users').createIndex({ updatedAt: -1 });
    await db.collection('users').createIndex({ role: 1 });
    logger.info(' User indexes created');

    // Categories collection indexes
    logger.info('Creating Category indexes...');
    await db.collection('categories').createIndex({ isActive: 1 });
    await db.collection('categories').createIndex({ parent: 1 });
    logger.info(' Category indexes created');

    // Carts collection indexes
    logger.info('Creating Cart indexes...');
    await db.collection('carts').createIndex({ user: 1 }, { unique: true });
    await db.collection('carts').createIndex({ updatedAt: -1 });
    logger.info(' Cart indexes created');

    logger.info(' All analytics indexes created successfully');
    
    process.exit(0);
  } catch (error) {
    logger.error(' Index creation failed:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  createAnalyticsIndexes();
}

module.exports = createAnalyticsIndexes;
