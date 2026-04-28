const HealthService = require('../HealthService');
const asyncHandler = require('../../../core/middleware/asyncHandler');
const { sendSuccess } = require('../../../core/utils/response');

/**
 * Health Controller - Health Check Endpoints
 */

/**
 * @route   GET /api/health
 * @desc    Overall system health check
 * @access  Public
 */
exports.getHealth = asyncHandler(async (req, res) => {
  const health = await HealthService.checkHealth();

  const statusCode = health.status === 'healthy' ? 200 : 503;

  res.status(statusCode).json({
    success: health.status === 'healthy',
    ...health
  });
});

/**
 * @route   GET /api/health/db
 * @desc    Database health check
 * @access  Public
 */
exports.getDatabaseHealth = asyncHandler(async (req, res) => {
  const dbHealth = await HealthService.checkDatabase();

  const statusCode = dbHealth.status === 'healthy' ? 200 : 503;

  res.status(statusCode).json({
    success: dbHealth.status === 'healthy',
    service: 'database',
    ...dbHealth
  });
});

/**
 * @route   GET /api/health/redis
 * @desc    Redis health check
 * @access  Public
 */
exports.getRedisHealth = asyncHandler(async (req, res) => {
  const redisHealth = await HealthService.checkRedis();

  const statusCode = redisHealth.status === 'healthy' ? 200 : 503;

  res.status(statusCode).json({
    success: redisHealth.status === 'healthy',
    service: 'redis',
    ...redisHealth
  });
});

/**
 * @route   GET /api/health/queue
 * @desc    Queue health check
 * @access  Public
 */
exports.getQueueHealth = asyncHandler(async (req, res) => {
  const queueHealth = await HealthService.checkQueue();

  const statusCode = queueHealth.status === 'healthy' || queueHealth.status === 'warning' ? 200 : 503;

  res.status(statusCode).json({
    success: queueHealth.status === 'healthy' || queueHealth.status === 'warning',
    service: 'queue',
    ...queueHealth
  });
});

/**
 * @route   GET /api/health/metrics
 * @desc    Detailed system metrics
 * @access  Private (Admin)
 */
exports.getMetrics = asyncHandler(async (req, res) => {
  const metrics = await HealthService.getDetailedMetrics();

  successResponse(res, {
    message: 'System metrics retrieved successfully',
    data: metrics
  });
});
