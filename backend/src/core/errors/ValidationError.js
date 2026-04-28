/**
 * @fileoverview Validation Error Class
 * @module core/errors/ValidationError
 */

const BaseError = require('./BaseError');

class ValidationError extends BaseError {
  constructor(message = 'Validation failed', details = null) {
    super(message, 400, 'VALIDATION_ERROR', true);
    this.details = details;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      ...(this.details && { details: this.details })
    };
  }
}

module.exports = ValidationError;
