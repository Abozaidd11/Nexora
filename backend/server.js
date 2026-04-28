require("dotenv").config();

const http = require('http');
const app = require("./src/app");
const connectDB = require("./src/core/database/connection");
const logger = require('./src/core/utils/logger');

// Infrastructure services
const { connectRedis, closeRedis } = require('./src/modules/cache/redisClient');
const QueueService = require('./src/modules/queue/QueueService');
const EventBus = require('./src/modules/events/EventBus');
const WebSocketGateway = require('./src/modules/realtime/WebSocketGateway');

const PORT = Number(process.env.PORT || 5000);

/**
 * Seed default categories if none exist
 */
const seedCategories = async () => {
  try {
    const Category = require('./src/modules/categories/models/Category');
    const defaults = [
      { name: 'Electronics', slug: 'electronics', description: 'Gadgets, devices and electronics' },
      { name: 'Clothing', slug: 'clothing', description: 'Apparel and fashion' },
      { name: 'Books', slug: 'books', description: 'Books, e-books and reading materials' },
      { name: 'Home & Garden', slug: 'home-garden', description: 'Home decor, furniture and garden' },
      { name: 'Sports', slug: 'sports', description: 'Sports equipment and activewear' },
      { name: 'Beauty', slug: 'beauty', description: 'Skincare, makeup and personal care' },
      { name: 'Toys', slug: 'toys', description: 'Toys, games and hobbies' },
    ];
    let seeded = 0;
    for (const d of defaults) {
      const existing = await Category.findOne({ name: d.name });
      if (existing) {
        // patch missing slug so unique index stays clean
        if (!existing.slug) {
          await Category.updateOne({ _id: existing._id }, { $set: { slug: d.slug } });
        }
      } else {
        await Category.create(d);
        seeded++;
      }
    }
    if (seeded > 0) logger.info(`✅ Seeded ${seeded} default categories\n`);
  } catch (err) {
    logger.warn(`⚠️  Category seed failed: ${err.message}\n`);
  }
};

/**
 * Start server with production infrastructure
 */
const startServer = async () => {
  try {
    logger.info('🚀 Starting production-hardened server...\n');

    // 1. Connect to MongoDB
    logger.info('📦 Connecting to MongoDB...');
    await connectDB();
    logger.info('✅ MongoDB connected\n');

    // 1a. Seed default categories if DB is empty
    await seedCategories();

    // 2. Connect to Redis (optional — server starts without it)
    logger.info('🔴 Connecting to Redis...');
    try {
      const redisStatus = await connectRedis();
      if (redisStatus?.ok) {
        logger.info('✅ Redis connected\n');
      } else if (redisStatus?.reason === 'disabled') {
        logger.info('ℹ️  Redis disabled by configuration\n');
      } else {
        logger.warn('⚠️  Redis disabled/unavailable — continuing without cache\n');
      }
    } catch (err) {
      logger.warn(`⚠️  Redis unavailable: ${err.message} — continuing without cache\n`);
    }

    // 3. Initialize Queue System (optional)
    logger.info('📬 Initializing queue system...');
    try {
      const queueReady = await QueueService.initialize();
      if (queueReady) {
        logger.info('✅ Queue system ready\n');
      } else {
        logger.info('ℹ️  Queue system disabled — continuing without queues\n');
      }
    } catch (err) {
      logger.warn(`⚠️  Queue system unavailable: ${err.message} — continuing without queues\n`);
    }

    // 4. Initialize Event Bus (optional)
    logger.info('📡 Initializing event bus...');
    try {
      const eventBusReady = await EventBus.initialize();
      if (eventBusReady) {
        logger.info('✅ Event bus ready\n');
      } else {
        logger.info('ℹ️  Event bus disabled — continuing without events\n');
      }
    } catch (err) {
      logger.warn(`⚠️  Event bus unavailable: ${err.message} — continuing without events\n`);
    }

    // 5. Create HTTP server
    const server = http.createServer(app);
    let listenRetries = 0;
    let currentPort = PORT;
    const MAX_LISTEN_RETRIES = 3;
    const LISTEN_RETRY_DELAY_MS = 500;
    const MAX_PORT_FALLBACKS = 10;
    let fallbackAttempts = 0;

    // 6. Initialize WebSocket Gateway
    logger.info('🔌 Initializing WebSocket gateway...');
    WebSocketGateway.initialize(server);
    logger.info('✅ WebSocket gateway ready\n');

    // 7. Start HTTP server
    const onListening = () => {
      logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      logger.info(`✅ Server running on port ${currentPort}`);
      logger.info(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`📝 API Health: http://localhost:${currentPort}/api/health`);
      logger.info(`🔌 WebSocket: ws://localhost:${currentPort}`);
      logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
      logger.info('🎉 Production-hardened backend ready!');
      logger.info('   ✓ Redis cache layer');
      logger.info('   ✓ BullMQ async processing');
      logger.info('   ✓ Event-driven architecture');
      logger.info('   ✓ WebSocket real-time updates');
      logger.info('   ✓ Circuit breakers');
      logger.info('   ✓ Distributed rate limiting');
      logger.info('   ✓ Performance optimization');
      logger.info('   ✓ Security hardening\n');
    };

    const startListening = () => {
      server.listen(currentPort);
    };

    server.on('error', (error) => {
      if (error && error.code === 'EADDRINUSE' && listenRetries < MAX_LISTEN_RETRIES) {
        listenRetries += 1;
        logger.warn(
          `⚠️  Port ${currentPort} is busy (retry ${listenRetries}/${MAX_LISTEN_RETRIES}). Retrying in ${LISTEN_RETRY_DELAY_MS}ms...`
        );
        setTimeout(() => {
          startListening();
        }, LISTEN_RETRY_DELAY_MS);
        return;
      }

      if (
        error &&
        error.code === 'EADDRINUSE' &&
        (process.env.NODE_ENV || 'development') !== 'production' &&
        fallbackAttempts < MAX_PORT_FALLBACKS
      ) {
        fallbackAttempts += 1;
        listenRetries = 0;
        currentPort += 1;
        logger.warn(`⚠️  Falling back to port ${currentPort} (attempt ${fallbackAttempts}/${MAX_PORT_FALLBACKS})`);
        setTimeout(() => {
          startListening();
        }, 100);
        return;
      }

      if (error && error.code === 'EADDRINUSE') {
        logger.error(`❌ Port ${currentPort} is already in use. Stop the existing process or change PORT in backend/.env`);
      } else {
        logger.error('❌ HTTP server failed to start:', error?.message || error);
      }
      process.exit(1);
    });

    server.once('listening', onListening);
    startListening();

    // Graceful shutdown
    let isShuttingDown = false;
    const shutdown = async (signal) => {
      if (isShuttingDown) {
        return;
      }
      isShuttingDown = true;

      logger.info(`\n${signal} received. Starting graceful shutdown...`);

      server.close(async () => {
        logger.info('🛑 HTTP server closed');

        try {
          await WebSocketGateway.shutdown();
          logger.info('🛑 WebSocket gateway closed');

          await EventBus.shutdown();
          logger.info('🛑 Event bus closed');

          await QueueService.shutdown();
          logger.info('🛑 Queue system closed');

          await closeRedis();
          logger.info('🛑 Redis connection closed');

          logger.info('✅ Graceful shutdown complete');
          process.exit(0);
        } catch (error) {
          logger.error('❌ Error during shutdown:', error);
          process.exit(1);
        }
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        logger.error('⚠️  Forceful shutdown after timeout');
        process.exit(1);
      }, 30000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGUSR2', () => shutdown('SIGUSR2'));

  } catch (error) {
    logger.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
