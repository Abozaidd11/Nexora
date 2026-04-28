/**
 * @fileoverview Not Found Error Class
 * @module core/errors/NotFoundError
 */

const BaseError = require('./BaseError');

class NotFoundError extends BaseError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND', true);
  }
}

module.exports = NotFoundError;
