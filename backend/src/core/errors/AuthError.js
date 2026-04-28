/**
 * @fileoverview Authentication Error Class
 * @module core/errors/AuthError
 */

const BaseError = require('./BaseError');

class AuthError extends BaseError {
  constructor(message = 'Authentication failed', code = 'AUTH_ERROR') {
    const statusCode = code === 'FORBIDDEN' ? 403 : 401;
    super(message, statusCode, code, true);
  }
}

module.exports = AuthError;
