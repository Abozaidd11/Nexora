/**
 * @fileoverview Remove all non-admin users from database
 * @module scripts/cleanupNonAdminUsers
 */

require('dotenv').config();
const mongoose = require('mongoose');
const logger = require('../src/core/utils/logger');
const User = require('../src/modules/users/models/User');

const runCleanup = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
    logger.info('✅ Database connected');

    const adminCount = await User.countDocuments({ role: 'admin' });
    const totalBefore = await User.countDocuments({});

    if (adminCount === 0) {
      logger.warn('⚠️ No admin user found. Cleanup canceled to avoid removing all users.');
      process.exit(1);
    }

    const result = await User.deleteMany({ role: { $ne: 'admin' } });
    const totalAfter = await User.countDocuments({});

    logger.info(`✅ Removed ${result.deletedCount} non-admin users`);
    logger.info(`ℹ️ Admin users kept: ${adminCount}`);
    logger.info(`ℹ️ Total users before: ${totalBefore}, after: ${totalAfter}`);

    process.exit(0);
  } catch (error) {
    logger.error('❌ Failed to clean non-admin users:', error);
    process.exit(1);
  }
};

runCleanup();
