/**
 * Circuit Breaker Pattern - Fault Tolerance for External Services
 * 
 * States:
 * - CLOSED: Normal operation, requests pass through
 * - OPEN: Too many failures, reject requests immediately
 * - HALF_OPEN: Testing if service recovered, allow limited requests
 * 
 * Use for: Email service, external APIs, payment gateways
 */

const logger = require('./logger');

const STATES = {
  CLOSED: 'CLOSED',
  OPEN: 'OPEN',
  HALF_OPEN: 'HALF_OPEN'
};

class CircuitBreaker {
  constructor(options = {}) {
    this.state = STATES.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = null;

    // Configuration
    this.failureThreshold = options.failureThreshold || 5; // Open after 5 failures
    this.successThreshold = options.successThreshold || 2; // Close after 2 successes in half-open
    this.timeout = options.timeout || 60000; // Try half-open after 60s
    this.requestTimeout = options.requestTimeout || 10000; // 10s timeout per request
    
    // Optional callbacks
    this.onOpen = options.onOpen || (() => {});
    this.onClose = options.onClose || (() => {});
    this.onHalfOpen = options.onHalfOpen || (() => {});
  }

  /**
   * Execute function with circuit breaker protection
   */
  async execute(fn, fallback = null) {
    if (this.state === STATES.OPEN) {
      if (this.shouldAttemptReset()) {
        this.setState(STATES.HALF_OPEN);
      } else {
        // Circuit is open, reject immediately
        if (fallback) {
          return fallback();
        }
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      // Execute with timeout
      const result = await this.executeWithTimeout(fn);
      
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      
      if (fallback) {
        return fallback();
      }
      throw error;
    }
  }

  /**
   * Execute function with timeout
   */
  async executeWithTimeout(fn) {
    return Promise.race([
      fn(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), this.requestTimeout)
      )
    ]);
  }

  /**
   * Handle successful execution
   */
  onSuccess() {
    this.failureCount = 0;

    if (this.state === STATES.HALF_OPEN) {
      this.successCount++;

      if (this.successCount >= this.successThreshold) {
        this.setState(STATES.CLOSED);
      }
    }
  }

  /**
   * Handle failed execution
   */
  onFailure() {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.state === STATES.HALF_OPEN) {
      // Failed in half-open, reopen circuit
      this.setState(STATES.OPEN);
    } else if (this.failureCount >= this.failureThreshold) {
      this.setState(STATES.OPEN);
    }
  }

  /**
   * Check if should attempt reset from OPEN to HALF_OPEN
   */
  shouldAttemptReset() {
    return Date.now() - this.lastFailureTime >= this.timeout;
  }

  /**
   * Set circuit breaker state
   */
  setState(newState) {
    const previousState = this.state;
    this.state = newState;

    if (newState === STATES.OPEN) {
      this.onOpen();
    } else if (newState === STATES.CLOSED) {
      this.successCount = 0;
      this.onClose();
    } else if (newState === STATES.HALF_OPEN) {
      this.successCount = 0;
      this.onHalfOpen();
    }

    logger.info(`Circuit Breaker: ${previousState} -> ${newState}`);
  }

  /**
   * Get circuit breaker status
   */
  getStatus() {
    return {
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime
    };
  }

  /**
   * Manually reset circuit breaker
   */
  reset() {
    this.state = STATES.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = null;
  }
}

/**
 * Create circuit breaker for email service
 */
const emailCircuitBreaker = new CircuitBreaker({
  failureThreshold: 3,
  successThreshold: 2,
  timeout: 30000, // 30s
  requestTimeout: 5000, // 5s timeout per email
  onOpen: () => logger.warn('⚠️  Email circuit breaker OPEN'),
  onClose: () => logger.info('✅ Email circuit breaker CLOSED'),
  onHalfOpen: () => logger.info('🔄 Email circuit breaker HALF-OPEN')
});

/**
 * Create circuit breaker for external APIs
 */
const externalApiCircuitBreaker = new CircuitBreaker({
  failureThreshold: 5,
  successThreshold: 2,
  timeout: 60000, // 60s
  requestTimeout: 10000, // 10s timeout
  onOpen: () => logger.warn('⚠️  External API circuit breaker OPEN'),
  onClose: () => logger.info('✅ External API circuit breaker CLOSED'),
  onHalfOpen: () => logger.info('🔄 External API circuit breaker HALF-OPEN')
});

module.exports = {
  CircuitBreaker,
  emailCircuitBreaker,
  externalApiCircuitBreaker,
  STATES
};
