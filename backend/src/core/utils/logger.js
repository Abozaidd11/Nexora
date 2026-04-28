/**
 * @fileoverview Production-Grade Logger
 * @module core/utils/logger
 * 
 * Centralized logging system to replace console.log
 * No external dependencies - production-ready
 */

const LogLevel = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

const LogColors = {
  ERROR: '\x1b[31m', // Red
  WARN: '\x1b[33m',  // Yellow
  INFO: '\x1b[32m',  // Green
  DEBUG: '\x1b[36m', // Cyan
  RESET: '\x1b[0m',
};

class Logger {
  constructor() {
    this.level = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG);
  }

  formatMessage(level, message, meta = {}) {
    const timestamp = new Date().toISOString();
    const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] ${level}: ${message}${metaStr}`;
  }

  log(level, levelName, color, message, meta = {}) {
    if (level <= this.level) {
      const formattedMessage = this.formatMessage(levelName, message, meta);
      
      if (process.env.NODE_ENV !== 'test') {
        if (level === LogLevel.ERROR) {
          console.error(`${color}${formattedMessage}${LogColors.RESET}`);
        } else {
          console.log(`${color}${formattedMessage}${LogColors.RESET}`);
        }
      }
    }
  }

  error(message, meta = {}) {
    this.log(LogLevel.ERROR, 'ERROR', LogColors.ERROR, message, meta);
  }

  warn(message, meta = {}) {
    this.log(LogLevel.WARN, 'WARN', LogColors.WARN, message, meta);
  }

  info(message, meta = {}) {
    this.log(LogLevel.INFO, 'INFO', LogColors.INFO, message, meta);
  }

  debug(message, meta = {}) {
    this.log(LogLevel.DEBUG, 'DEBUG', LogColors.DEBUG, message, meta);
  }
}

// Export singleton instance
const logger = new Logger();

module.exports = {
  error: (message, meta) => logger.error(message, meta),
  warn: (message, meta) => logger.warn(message, meta),
  info: (message, meta) => logger.info(message, meta),
  debug: (message, meta) => logger.debug(message, meta),
};
