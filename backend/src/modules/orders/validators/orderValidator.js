const { ValidationError } = require('../../../core/errors');

/**
 * Order Validators
 */

/**
 * Validate status update
 */
exports.validateStatusUpdate = (req, res, next) => {
  const rawStatus = req.body.status;

  if (!rawStatus) {
    throw new ValidationError('Status is required');
  }

  const status = rawStatus.toUpperCase();
  const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  if (!validStatuses.includes(status)) {
    throw new ValidationError(
      `Invalid status. Must be one of: ${validStatuses.join(', ')}`
    );
  }

  // Normalise to uppercase so downstream always gets consistent value
  req.body.status = status;

  next();
};

/**
 * Validate cancellation request
 */
exports.validateCancellation = (req, res, next) => {
  const { reason } = req.body;

  if (reason && typeof reason !== 'string') {
    throw new ValidationError('Reason must be a string');
  }

  if (reason && reason.length > 500) {
    throw new ValidationError('Reason must be less than 500 characters');
  }

  next();
};
