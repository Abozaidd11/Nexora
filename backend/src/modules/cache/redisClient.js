const Redis = require('ioredis');
const logger = require('../../core/utils/logger');
const config = require('../../config');

/**
 * Redis Client - Singleton Connection
 * 
 * Production-optimized Redis client with:
 * - Connection pooling
 * - Auto-reconnect
 * - Error handling
 * - Health monitoring
 */

let redisClient = null;

const isRedisDisabled = () => {
  const flag = String(process.env.DISABLE_REDIS || '').toLowerCase();
  return flag === '1' || flag === 'true' || flag === 'yes';
};

const createRedisClient = () => {
  if (isRedisDisabled()) {
    return null;
  }

  if (redisClient) {
    return redisClient;
  }

  const redisConfig = {
    host: config.redis?.host || 'localhost',
    port: config.redis?.port || 6379,
    password: config.redis?.password || undefined,
    db: config.redis?.db || 0,
    retryStrategy(times) {
      if (times > 3) return null; // stop retrying after 3 attempts
      const delay = Math.min(times * 500, 2000);
      return delay;
    },
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    lazyConnect: false
  };

  redisClient = new Redis(redisConfig);

  // Connection events
  redisClient.on('connect', () => {
    logger.info('Redis client connected');
  });

  redisClient.on('ready', () => {
    logger.info('Redis client ready');
  });

  redisClient.on('error', (err) => {
    logger.error('Redis client error', { error: err.message });
  });

  redisClient.on('close', () => {
    logger.warn('Redis client connection closed');
  });

  redisClient.on('reconnecting', () => {
    logger.info('Redis client reconnecting');
  });

  return redisClient;
};

/**
 * Get Redis client instance
 */
const getRedisClient = () => {
  if (isRedisDisabled()) {
    return null;
  }

  if (!redisClient) {
    return createRedisClient();
  }
  return redisClient;
};

/**
 * Close Redis connection
 */
const closeRedis = async () => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    logger.info('Redis connection closed gracefully');
  }
};

/**
 * Check Redis health
 */
const checkRedisHealth = async () => {
  try {
    if (isRedisDisabled()) {
      return {
        status: 'disabled',
        message: 'Redis disabled by configuration',
        connected: false
      };
    }

    if (!redisClient) {
      return { status: 'disconnected', message: 'Redis client not initialized' };
    }

    const pong = await redisClient.ping();
    
    if (pong === 'PONG') {
      const info = await redisClient.info('server');
      const uptimeMatch = info.match(/uptime_in_seconds:(\d+)/);
      const uptime = uptimeMatch ? parseInt(uptimeMatch[1]) : 0;

      return {
        status: 'healthy',
        message: 'Redis is responding',
        uptime: `${uptime}s`,
        connected: true
      };
    }

    return { status: 'unhealthy', message: 'Redis ping failed' };
  } catch (error) {
    return {
      status: 'error',
      message: error.message,
      connected: false
    };
  }
};

module.exports = {
  createRedisClient,
  getRedisClient,
  closeRedis,
  checkRedisHealth,
  connectRedis: async () => {
    if (isRedisDisabled()) {
      logger.info('Redis disabled by DISABLE_REDIS flag');
      return { ok: false, reason: 'disabled' };
    }

    try {
      const client = createRedisClient();
      if (!client) {
        return { ok: false, reason: 'disabled' };
      }
      await client.ping();
      logger.info('Redis connection verified');
      return { ok: true, reason: 'connected' };
    } catch (err) {
      logger.warn(`Redis not available: ${err.message} — continuing without cache`);
      return { ok: false, reason: 'unavailable', message: err.message };
    }
  },
};
