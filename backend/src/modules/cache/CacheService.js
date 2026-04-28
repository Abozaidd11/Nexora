const { getRedisClient } = require('./redisClient');
const logger = require('../../core/utils/logger');

/**
 * Cache Service - Redis Abstraction Layer
 * 
 * Production-grade caching with:
 * - Graceful fallback (Redis failure → no cache)
 * - TTL support
 * - JSON serialization
 * - Cache invalidation
 * - Batch operations
 */

class CacheService {
  constructor() {
    this.defaultTTL = 300; // 5 minutes default
    this.isRedisAvailable = true;
  }

  /**
   * Get Redis client with error handling
   */
  getClient() {
    try {
      return getRedisClient();
    } catch (error) {
      logger.error('Redis client unavailable:', error.message);
      this.isRedisAvailable = false;
      return null;
    }
  }

  /**
   * Set cache with TTL
   */
  async set(key, value, ttl = this.defaultTTL) {
    const client = this.getClient();
    if (!client) return false;

    try {
      const serialized = JSON.stringify(value);
      
      if (ttl) {
        await client.setex(key, ttl, serialized);
      } else {
        await client.set(key, serialized);
      }
      
      return true;
    } catch (error) {
      logger.error(`Cache SET error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Get from cache
   */
  async get(key) {
    const client = this.getClient();
    if (!client) return null;

    try {
      const data = await client.get(key);
      
      if (!data) return null;
      
      return JSON.parse(data);
    } catch (error) {
      logger.error(`Cache GET error for key ${key}:`, error.message);
      return null;
    }
  }

  /**
   * Delete from cache
   */
  async del(key) {
    const client = this.getClient();
    if (!client) return false;

    try {
      await client.del(key);
      return true;
    } catch (error) {
      logger.error(`Cache DEL error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Delete multiple keys (pattern)
   */
  async delPattern(pattern) {
    const client = this.getClient();
    if (!client) return false;

    try {
      const keys = await client.keys(pattern);
      
      if (keys.length === 0) return true;
      
      await client.del(...keys);
      return true;
    } catch (error) {
      logger.error(`Cache DEL pattern error for ${pattern}:`, error.message);
      return false;
    }
  }

  /**
   * Check if key exists
   */
  async exists(key) {
    const client = this.getClient();
    if (!client) return false;

    try {
      const result = await client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error(`Cache EXISTS error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Get TTL of key
   */
  async ttl(key) {
    const client = this.getClient();
    if (!client) return -1;

    try {
      return await client.ttl(key);
    } catch (error) {
      logger.error(`Cache TTL error for key ${key}:`, error.message);
      return -1;
    }
  }

  /**
   * Increment counter
   */
  async incr(key, by = 1) {
    const client = this.getClient();
    if (!client) return null;

    try {
      if (by === 1) {
        return await client.incr(key);
      }
      return await client.incrby(key, by);
    } catch (error) {
      logger.error(`Cache INCR error for key ${key}:`, error.message);
      return null;
    }
  }

  /**
   * Decrement counter
   */
  async decr(key, by = 1) {
    const client = this.getClient();
    if (!client) return null;

    try {
      if (by === 1) {
        return await client.decr(key);
      }
      return await client.decrby(key, by);
    } catch (error) {
      logger.error(`Cache DECR error for key ${key}:`, error.message);
      return null;
    }
  }

  /**
   * Set with expiry at specific time
   */
  async expire(key, seconds) {
    const client = this.getClient();
    if (!client) return false;

    try {
      await client.expire(key, seconds);
      return true;
    } catch (error) {
      logger.error(`Cache EXPIRE error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Get or compute (cache-aside pattern)
   */
  async getOrSet(key, computeFn, ttl = this.defaultTTL) {
    // Try to get from cache
    const cached = await this.get(key);
    
    if (cached !== null) {
      return cached;
    }

    // Compute value
    const value = await computeFn();
    
    // Set cache
    await this.set(key, value, ttl);
    
    return value;
  }

  /**
   * Flush all cache (use with caution)
   */
  async flushAll() {
    const client = this.getClient();
    if (!client) return false;

    try {
      await client.flushdb();
      return true;
    } catch (error) {
      logger.error('Cache FLUSHALL error:', error.message);
      return false;
    }
  }

  /**
   * Get cache statistics
   */
  async getStats() {
    const client = this.getClient();
    if (!client) {
      return { available: false };
    }

    try {
      const info = await client.info('stats');
      const dbSize = await client.dbsize();
      
      return {
        available: true,
        dbSize,
        info: info.split('\r\n').reduce((acc, line) => {
          const [key, value] = line.split(':');
          if (key && value) acc[key] = value;
          return acc;
        }, {})
      };
    } catch (error) {
      logger.error('Cache STATS error:', error.message);
      return { available: false, error: error.message };
    }
  }
}

module.exports = new CacheService();
