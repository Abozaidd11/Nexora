/**
 * @fileoverview Reset admin panel runtime data for a clean start
 * @module scripts/resetAdminPanelData
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const logger = require('../src/core/utils/logger');

const User = require('../src/modules/users/models/User');
const Order = require('../src/modules/orders/models/Order');
const Product = require('../src/modules/products/models/Product');
const Category = require('../src/modules/categories/models/Category');
const Cart = require('../src/modules/cart/models/Cart');
const Review = require('../src/modules/reviews/models/Review');
const Conversation = require('../src/modules/chat/models/Conversation');

const connect = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';
  await mongoose.connect(uri);
};

const clearUploads = () => {
  const uploadsDir = path.join(__dirname, '..', 'public', 'uploads', 'products');

  if (!fs.existsSync(uploadsDir)) {
    return { removed: 0, path: uploadsDir, exists: false };
  }

  const entries = fs.readdirSync(uploadsDir);
  let removed = 0;

  for (const entry of entries) {
    const fullPath = path.join(uploadsDir, entry);
    const stat = fs.lstatSync(fullPath);

    if (stat.isDirectory()) {
      fs.rmSync(fullPath, { recursive: true, force: true });
      removed += 1;
      continue;
    }

    fs.unlinkSync(fullPath);
    removed += 1;
  }

  return { removed, path: uploadsDir, exists: true };
};

const resetData = async () => {
  const [admins, usersBefore] = await Promise.all([
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({})
  ]);

  if (admins === 0) {
    throw new Error('No admin users found. Reset aborted to avoid locking access.');
  }

  const results = await Promise.all([
    User.deleteMany({ role: { $ne: 'admin' } }),
    Order.deleteMany({}),
    Product.deleteMany({}),
    Category.deleteMany({}),
    Cart.deleteMany({}),
    Review.deleteMany({}),
    Conversation.deleteMany({})
  ]);

  const [usersAfter, ordersAfter, productsAfter, categoriesAfter, cartsAfter, reviewsAfter, conversationsAfter] = await Promise.all([
    User.countDocuments({}),
    Order.countDocuments({}),
    Product.countDocuments({}),
    Category.countDocuments({}),
    Cart.countDocuments({}),
    Review.countDocuments({}),
    Conversation.countDocuments({})
  ]);

  const uploads = clearUploads();

  return {
    deleted: {
      nonAdminUsers: results[0].deletedCount,
      orders: results[1].deletedCount,
      products: results[2].deletedCount,
      categories: results[3].deletedCount,
      carts: results[4].deletedCount,
      reviews: results[5].deletedCount,
      conversations: results[6].deletedCount
    },
    remaining: {
      usersBefore,
      usersAfter,
      adminsKept: admins,
      ordersAfter,
      productsAfter,
      categoriesAfter,
      cartsAfter,
      reviewsAfter,
      conversationsAfter
    },
    uploads
  };
};

const main = async () => {
  try {
    await connect();
    logger.info('✅ Database connected');

    const summary = await resetData();

    logger.info('✅ Admin panel data reset complete');
    logger.info(`Removed non-admin users: ${summary.deleted.nonAdminUsers}`);
    logger.info(`Removed orders: ${summary.deleted.orders}`);
    logger.info(`Removed products: ${summary.deleted.products}`);
    logger.info(`Removed categories: ${summary.deleted.categories}`);
    logger.info(`Removed carts: ${summary.deleted.carts}`);
    logger.info(`Removed reviews: ${summary.deleted.reviews}`);
    logger.info(`Removed conversations: ${summary.deleted.conversations}`);

    if (summary.uploads.exists) {
      logger.info(`Removed upload entries: ${summary.uploads.removed} (${summary.uploads.path})`);
    }

    logger.info(`Admins kept: ${summary.remaining.adminsKept}`);
    logger.info(`Users before/after: ${summary.remaining.usersBefore}/${summary.remaining.usersAfter}`);

    process.exit(0);
  } catch (error) {
    logger.error('❌ Failed to reset admin panel data:', error.message || error);
    process.exit(1);
  }
};

main();
