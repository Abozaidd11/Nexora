const { Queue, Worker } = require('bullmq');
const { getRedisClient } = require('../cache/redisClient');
const logger = require('../../core/utils/logger');

/**
 * Queue Service - Async Job Processing
 * 
 * Production-grade queue system using BullMQ:
 * - Reliable job processing
 * - Retry with exp backoff
 * - Job prioritization
 * - Dead letter queue
 */

class QueueService {
  constructor() {
    this.queues = new Map();
    this.workers = new Map();
    this.connection = null;
    this.enabled = false;
  }

  /**
   * Initialize queue system
   */
  async initialize() {
    try {
      this.connection = getRedisClient();
      if (!this.connection) {
        this.enabled = false;
        logger.info('Queue system disabled (Redis unavailable or disabled)');
        return false;
      }

      this.enabled = true;
      logger.info('✅ Queue system initialized');
      return true;
    } catch (error) {
      this.enabled = false;
      logger.error('❌ Queue initialization failed:', error.message);
      return false;
    }
  }

  /**
   * Create or get queue
   */
  getQueue(name) {
    if (!this.enabled || !this.connection) {
      return null;
    }

    if (this.queues.has(name)) {
      return this.queues.get(name);
    }

    const queue = new Queue(name, {
      connection: this.connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000
        },
        removeOnComplete: {
          age: 24 * 3600, // Keep completed jobs for 24 hours
          count: 1000
        },
        removeOnFail: {
          age: 7 * 24 * 3600 // Keep failed jobs for 7 days
        }
      }
    });

    this.queues.set(name, queue);
    return queue;
  }

  /**
   * Add job to queue
   */
  async addJob(queueName, jobName, data, options = {}) {
    try {
      const queue = this.getQueue(queueName);
      if (!queue) {
        logger.warn(`Queue ${queueName} unavailable, skipping job ${jobName}`);
        return null;
      }
      
      const job = await queue.add(jobName, data, {
        priority: options.priority || 0,
        delay: options.delay || 0,
        ...options
      });

      logger.info(`✅ Job ${jobName} added to queue ${queueName} (ID: ${job.id})`);
      return job;
    } catch (error) {
      logger.error(`❌ Failed to add job ${jobName} to queue ${queueName}:`, error.message);
      return null;
    }
  }

  /**
   * Register worker for queue
   */
  registerWorker(queueName, processor, options = {}) {
    if (!this.enabled || !this.connection) {
      logger.warn(`Queue unavailable, worker ${queueName} not registered`);
      return null;
    }

    if (this.workers.has(queueName)) {
      logger.warn(`Worker for queue ${queueName} already registered`);
      return;
    }

    const worker = new Worker(queueName, processor, {
      connection: this.connection,
      concurrency: options.concurrency || 5,
      ...options
    });

    // Worker events
    worker.on('completed', (job) => {
      logger.info(`✅ Job ${job.id} completed in ${queueName}`);
    });

    worker.on('failed', (job, err) => {
      logger.error(`❌ Job ${job.id} failed in ${queueName}:`, err.message);
    });

    worker.on('error', (err) => {
      logger.error(`❌ Worker error in ${queueName}:`, err.message);
    });

    this.workers.set(queueName, worker);
    logger.info(`✅ Worker registered for queue: ${queueName}`);

    return worker;
  }

  /**
   * Get queue statistics
   */
  async getQueueStats(queueName) {
    try {
      if (!this.enabled || !this.connection) {
        return {
          queueName,
          waiting: 0,
          active: 0,
          completed: 0,
          failed: 0,
          delayed: 0,
          total: 0,
          disabled: true
        };
      }

      const queue = this.getQueue(queueName);
      if (!queue) {
        return {
          queueName,
          waiting: 0,
          active: 0,
          completed: 0,
          failed: 0,
          delayed: 0,
          total: 0,
          disabled: true
        };
      }
      
      const [waiting, active, completed, failed, delayed] = await Promise.all([
        queue.getWaitingCount(),
        queue.getActiveCount(),
        queue.getCompletedCount(),
        queue.getFailedCount(),
        queue.getDelayedCount()
      ]);

      return {
        queueName,
        waiting,
        active,
        completed,
        failed,
        delayed,
        total: waiting + active + delayed
      };
    } catch (error) {
      logger.error(`Error getting stats for queue ${queueName}:`, error.message);
      return null;
    }
  }

  /**
   * Get all queue statistics
   */
  async getAllQueueStats() {
    if (!this.enabled || !this.connection) {
      return [];
    }

    const stats = [];
    
    for (const [name] of this.queues) {
      const queueStats = await this.getQueueStats(name);
      if (queueStats) {
        stats.push(queueStats);
      }
    }

    return stats;
  }

  /**
   * Pause queue
   */
  async pauseQueue(queueName) {
    try {
      const queue = this.getQueue(queueName);
      await queue.pause();
      logger.info(`⏸️  Queue ${queueName} paused`);
      return true;
    } catch (error) {
      logger.error(`Error pausing queue ${queueName}:`, error.message);
      return false;
    }
  }

  /**
   * Resume queue
   */
  async resumeQueue(queueName) {
    try {
      const queue = this.getQueue(queueName);
      await queue.resume();
      logger.info(`▶️  Queue ${queueName} resumed`);
      return true;
    } catch (error) {
      logger.error(`Error resuming queue ${queueName}:`, error.message);
      return false;
    }
  }

  /**
   * Clean queue (remove old jobs)
   */
  async cleanQueue(queueName, grace = 1000, status = 'completed') {
    try {
      const queue = this.getQueue(queueName);
      await queue.clean(grace, 1000, status);
      logger.info(`🧹 Queue ${queueName} cleaned (${status})`);
      return true;
    } catch (error) {
      logger.error(`Error cleaning queue ${queueName}:`, error.message);
      return false;
    }
  }

  /**
   * Graceful shutdown
   */
  async shutdown() {
    if (!this.enabled) {
      return;
    }

    logger.info('🛑 Shutting down queue system...');

    // Close all workers
    for (const [name, worker] of this.workers) {
      await worker.close();
      logger.info(`✅ Worker ${name} closed`);
    }

    // Close all queues
    for (const [name, queue] of this.queues) {
      await queue.close();
      logger.info(`✅ Queue ${name} closed`);
    }

    logger.info('✅ Queue system shutdown complete');
  }
}

module.exports = new QueueService();
