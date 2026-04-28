/**
 * @fileoverview Jest Test Setup & Teardown
 * @module tests/setup
 */

const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const { seedRBAC } = require('../modules/rbac/seeders/rbacSeeder');
const Category = require('../modules/categories/models/Category');

let mongoServer;

/**
 * Connect to in-memory MongoDB for testing
 */
beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';

  // Create in-memory MongoDB replica set on dynamic ports to avoid local conflicts.
  mongoServer = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      storageEngine: 'wiredTiger',
    },
    instanceOpts: [{ port: 0 }],
  });
  const mongoUri = mongoServer.getUri();

  // Connect to in-memory database
  await mongoose.connect(mongoUri);
});

beforeEach(async () => {
  await seedRBAC();

  await Category.findOneAndUpdate(
    { slug: 'electronics' },
    {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Default test category',
      isActive: true
    },
    { upsert: true, new: true }
  );
});

/**
 * Clear all test data after each test
 */
afterEach(async () => {
  if (mongoose.connection.readyState !== 1) return;
  const collections = mongoose.connection.collections;
  
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

/**
 * Disconnect and stop MongoDB after all tests
 */
afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});
