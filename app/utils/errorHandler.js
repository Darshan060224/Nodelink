/**
 * errorHandler.js
 * Advanced error handling utilities with configurable error types and recovery strategies
 */

import { ERROR_MESSAGES, DEV_CONFIG, FEATURE_FLAGS } from '../constants/config';
import log from './logger';

/**
 * Error types for better categorization
 */
export const ERROR_TYPES = {
  NETWORK: 'NETWORK',
  AUTH: 'AUTH', 
  VALIDATION: 'VALIDATION',
  MEDIA: 'MEDIA',
  PERMISSION: 'PERMISSION',
  UNKNOWN: 'UNKNOWN'
};

/**
 * Error severity levels
 */
export const ERROR_SEVERITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL'
};

/**
 * Enhanced App Error class
 */
export class AppError extends Error {
  constructor(
    message, 
    type = ERROR_TYPES.UNKNOWN, 
    severity = ERROR_SEVERITY.MEDIUM,
    code = null,
    statusCode = null,
    context = {}
  ) {
    super(message);
    this.name = 'AppError';
    this.type = type;
    this.severity = severity;
    this.code = code;
    this.statusCode = statusCode;
    this.context = context;
    this.timestamp = new Date().toISOString();
    
    // Capture stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  /**
   * Convert to plain object for logging/reporting
   */
  toObject() {
    return {
      name: this.name,
      message: this.message,
      type: this.type,
      severity: this.severity,
      code: this.code,
      statusCode: this.statusCode,
      context: this.context,
      timestamp: this.timestamp,
      stack: this.stack
    };
  }

  /**
   * Get user-friendly error message
   */
  getUserMessage() {
    switch (this.type) {
      case ERROR_TYPES.NETWORK:
        if (this.statusCode === 404) return ERROR_MESSAGES.NETWORK.NOT_FOUND;
        if (this.statusCode >= 500) return ERROR_MESSAGES.NETWORK.SERVER_ERROR;
        if (this.code === 'TIMEOUT') return ERROR_MESSAGES.NETWORK.TIMEOUT;
        return ERROR_MESSAGES.NETWORK.OFFLINE;
        
      case ERROR_TYPES.AUTH:
        if (this.code === 'INVALID_CREDENTIALS') return ERROR_MESSAGES.AUTH.INVALID_CREDENTIALS;
        if (this.code === 'SESSION_EXPIRED') return ERROR_MESSAGES.AUTH.SESSION_EXPIRED;
        if (this.code === 'ACCESS_DENIED') return ERROR_MESSAGES.AUTH.ACCESS_DENIED;
        return this.message;
        
      case ERROR_TYPES.VALIDATION:
        return this.message || ERROR_MESSAGES.VALIDATION.REQUIRED_FIELD;
        
      case ERROR_TYPES.MEDIA:
        if (this.code === 'FILE_TOO_LARGE') return ERROR_MESSAGES.MEDIA.FILE_TOO_LARGE;
        if (this.code === 'INVALID_FORMAT') return ERROR_MESSAGES.MEDIA.INVALID_FORMAT;
        if (this.code === 'UPLOAD_FAILED') return ERROR_MESSAGES.MEDIA.UPLOAD_FAILED;
        return ERROR_MESSAGES.MEDIA.PERMISSION_DENIED;
        
      default:
        return this.message || 'An unexpected error occurred.';
    }
  }
}

/**
 * Error handler class with recovery strategies
 */
class ErrorHandler {
  constructor() {
    this.errorCounts = new Map();
    this.errorCallbacks = new Map();
    this.recoveryStrategies = new Map();
    
    this.setupDefaultRecoveryStrategies();
  }

  /**
   * Setup default recovery strategies
   */
  setupDefaultRecoveryStrategies() {
    // Network error recovery
    this.recoveryStrategies.set(ERROR_TYPES.NETWORK, {
      maxRetries: 3,
      retryDelay: 1000,
      exponentialBackoff: true,
      shouldRetry: (error, attempt) => {
        // Don't retry client errors (4xx)
        if (error.statusCode >= 400 && error.statusCode < 500) {
          return false;
        }
        return attempt < 3;
      }
    });

    // Auth error recovery  
    this.recoveryStrategies.set(ERROR_TYPES.AUTH, {
      maxRetries: 1,
      retryDelay: 0,
      shouldRetry: (error) => error.code === 'SESSION_EXPIRED'
    });

    // Media error recovery
    this.recoveryStrategies.set(ERROR_TYPES.MEDIA, {
      maxRetries: 2,
      retryDelay: 500,
      shouldRetry: (error) => error.code === 'UPLOAD_FAILED'
    });
  }

  /**
   * Handle error with recovery strategies
   * @param {Error|AppError} error - Error to handle
   * @param {Object} context - Additional context
   * @param {Function} retryCallback - Function to retry the operation
   */
  async handle(error, context = {}, retryCallback = null) {
    const appError = this.normalizeError(error, context);
    
    // Log error
    this.logError(appError);
    
    // Track error frequency
    this.trackError(appError);
    
    // Send to crash reporting if enabled
    if (FEATURE_FLAGS.ENABLE_CRASH_REPORTING && appError.severity === ERROR_SEVERITY.CRITICAL) {
      this.reportError(appError);
    }
    
    // Execute error callbacks
    this.executeErrorCallbacks(appError);
    
    // Try recovery if retry callback is provided
    if (retryCallback && this.shouldAttemptRecovery(appError)) {
      return await this.attemptRecovery(appError, retryCallback, context);
    }
    
    return appError;
  }

  /**
   * Normalize error to AppError instance
   * @param {Error|AppError} error - Error to normalize
   * @param {Object} context - Additional context
   */
  normalizeError(error, context = {}) {
    if (error instanceof AppError) {
      error.context = { ...error.context, ...context };
      return error;
    }

    // Network/Fetch errors
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      return new AppError(
        error.message,
        ERROR_TYPES.NETWORK,
        ERROR_SEVERITY.MEDIUM,
        'NETWORK_ERROR',
        null,
        context
      );
    }

    // Timeout errors
    if (error.name === 'AbortError' || error.message.includes('timeout')) {
      return new AppError(
        'Request timed out',
        ERROR_TYPES.NETWORK,
        ERROR_SEVERITY.MEDIUM,
        'TIMEOUT',
        null,
        context
      );
    }

    // Default unknown error
    return new AppError(
      error.message || 'Unknown error occurred',
      ERROR_TYPES.UNKNOWN,
      ERROR_SEVERITY.MEDIUM,
      null,
      null,
      context
    );
  }

  /**
   * Log error with appropriate level
   * @param {AppError} error - Error to log
   */
  logError(error) {
    if (!DEV_CONFIG.ENABLE_LOGGING) return;

    const logData = {
      ...error.toObject(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
      url: typeof window !== 'undefined' ? window.location?.href : 'unknown'
    };

    switch (error.severity) {
      case ERROR_SEVERITY.CRITICAL:
        log.error('CRITICAL ERROR:', logData);
        break;
      case ERROR_SEVERITY.HIGH:
        log.error('HIGH SEVERITY ERROR:', logData);
        break;
      case ERROR_SEVERITY.MEDIUM:
        log.warn('MEDIUM SEVERITY ERROR:', logData);
        break;
      case ERROR_SEVERITY.LOW:
        log.info('LOW SEVERITY ERROR:', logData);
        break;
      default:
        log.error('ERROR:', logData);
    }
  }

  /**
   * Track error frequency for analysis
   * @param {AppError} error - Error to track
   */
  trackError(error) {
    const key = `${error.type}:${error.code || 'unknown'}`;
    const count = this.errorCounts.get(key) || 0;
    this.errorCounts.set(key, count + 1);

    // Alert if error frequency is high
    if (count > 10) {
      log.warn(`High frequency error detected: ${key} (${count + 1} occurrences)`);
    }
  }

  /**
   * Report error to external service (Sentry, etc.)
   * @param {AppError} error - Error to report
   */
  reportError(error) {
    if (!FEATURE_FLAGS.ENABLE_CRASH_REPORTING) return;

    // This would integrate with Sentry or other crash reporting service
    try {
      // Implementation would depend on the chosen service
      log.info('Error reported to crash reporting service:', error.toObject());
    } catch (reportingError) {
      log.error('Failed to report error:', reportingError);
    }
  }

  /**
   * Execute registered error callbacks
   * @param {AppError} error - Error that occurred
   */
  executeErrorCallbacks(error) {
    const callbacks = this.errorCallbacks.get(error.type) || [];
    callbacks.forEach(callback => {
      try {
        callback(error);
      } catch (callbackError) {
        log.error('Error in error callback:', callbackError);
      }
    });
  }

  /**
   * Check if recovery should be attempted
   * @param {AppError} error - Error to check
   */
  shouldAttemptRecovery(error) {
    const strategy = this.recoveryStrategies.get(error.type);
    return strategy && strategy.shouldRetry;
  }

  /**
   * Attempt error recovery with retry logic
   * @param {AppError} error - Error to recover from
   * @param {Function} retryCallback - Function to retry
   * @param {Object} context - Context for retry
   */
  async attemptRecovery(error, retryCallback, context = {}) {
    const strategy = this.recoveryStrategies.get(error.type);
    if (!strategy) return error;

    let attempt = context.attempt || 0;
    
    while (attempt < strategy.maxRetries) {
      attempt++;
      
      if (!strategy.shouldRetry(error, attempt)) {
        break;
      }

      // Calculate delay with exponential backoff if enabled
      let delay = strategy.retryDelay;
      if (strategy.exponentialBackoff) {
        delay = delay * Math.pow(2, attempt - 1);
      }

      log.info(`Attempting recovery for ${error.type} error (attempt ${attempt}/${strategy.maxRetries})`);
      
      // Wait before retry
      if (delay > 0) {
        await this.delay(delay);
      }

      try {
        const result = await retryCallback({ ...context, attempt });
        log.info(`Recovery successful for ${error.type} error after ${attempt} attempts`);
        return result;
      } catch (retryError) {
        const normalizedRetryError = this.normalizeError(retryError);
        
        // If it's a different type of error, don't continue retrying
        if (normalizedRetryError.type !== error.type) {
          return normalizedRetryError;
        }
        
        error = normalizedRetryError;
      }
    }

    log.warn(`Recovery failed for ${error.type} error after ${attempt} attempts`);
    return error;
  }

  /**
   * Utility function to create delay
   * @param {number} ms - Milliseconds to delay
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Register error callback for specific error type
   * @param {string} errorType - Error type to listen for
   * @param {Function} callback - Callback function
   */
  onError(errorType, callback) {
    if (!this.errorCallbacks.has(errorType)) {
      this.errorCallbacks.set(errorType, []);
    }
    this.errorCallbacks.get(errorType).push(callback);
  }

  /**
   * Set custom recovery strategy for error type
   * @param {string} errorType - Error type
   * @param {Object} strategy - Recovery strategy configuration
   */
  setRecoveryStrategy(errorType, strategy) {
    this.recoveryStrategies.set(errorType, strategy);
  }

  /**
   * Get error statistics
   */
  getErrorStats() {
    return {
      totalErrors: Array.from(this.errorCounts.values()).reduce((sum, count) => sum + count, 0),
      errorsByType: Object.fromEntries(this.errorCounts)
    };
  }

  /**
   * Clear error statistics
   */
  clearStats() {
    this.errorCounts.clear();
  }
}

// Create singleton instance
const errorHandler = new ErrorHandler();

/**
 * Convenience function to handle errors
 * @param {Error} error - Error to handle
 * @param {Object} context - Additional context
 * @param {Function} retryCallback - Retry function
 */
export const handleError = (error, context, retryCallback) => {
  return errorHandler.handle(error, context, retryCallback);
};

/**
 * Create network error
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @param {string} code - Error code
 */
export const createNetworkError = (message, statusCode, code) => {
  return new AppError(message, ERROR_TYPES.NETWORK, ERROR_SEVERITY.MEDIUM, code, statusCode);
};

/**
 * Create auth error
 * @param {string} message - Error message
 * @param {string} code - Error code
 */
export const createAuthError = (message, code) => {
  return new AppError(message, ERROR_TYPES.AUTH, ERROR_SEVERITY.HIGH, code);
};

/**
 * Create validation error
 * @param {string} message - Error message
 */
export const createValidationError = (message) => {
  return new AppError(message, ERROR_TYPES.VALIDATION, ERROR_SEVERITY.LOW, 'VALIDATION_ERROR');
};

/**
 * Create media error
 * @param {string} message - Error message
 * @param {string} code - Error code
 */
export const createMediaError = (message, code) => {
  return new AppError(message, ERROR_TYPES.MEDIA, ERROR_SEVERITY.MEDIUM, code);
};

export default errorHandler;