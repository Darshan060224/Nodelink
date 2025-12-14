/**
 * @fileoverview Server-side error handler that matches mobile app implementation
 */
import * as Sentry from '@sentry/node';

/**
 * Standard application error with code, status, and optional original error
 */
export class AppError extends Error {
  /**
   * Create a new AppError
   * @param {string} message - User-friendly error message
   * @param {string} code - Error code from errorCodes
   * @param {number} statusCode - HTTP status code
   * @param {Error|any} originalError - Original error if available
   */
  constructor(message, code, statusCode = 500, originalError = null) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.originalError = originalError;

    // preserve proper stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  /**
   * Converts error to JSON response format
   * @returns {Object} Formatted error for API response
   */
  toJSON() {
    return {
      error: this.message,
      code: this.code,
      status: this.statusCode
    };
  }
}

/**
 * Standard error codes used throughout the application
 */
export const errorCodes = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  AUTH_ERROR: 'AUTH_ERROR', 
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  API_ERROR: 'API_ERROR',
  SOCKET_ERROR: 'SOCKET_ERROR',
  DB_ERROR: 'DB_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};

/**
 * Processes any error into a standardized AppError
 * @param {any} error - Any caught error
 * @returns {AppError} Standardized AppError
 */
export function handleError(error) {
  // Already handled
  if (error instanceof AppError) {
    return error;
  }

  // MongoDB errors
  if (error.name === 'MongoServerError' || error.name === 'MongoError') {
    if (error.code === 11000) {
      // Duplicate key error
      return new AppError(
        'A record with this information already exists',
        errorCodes.VALIDATION_ERROR,
        409,
        error
      );
    }

    return new AppError(
      'Database operation failed',
      errorCodes.DB_ERROR,
      500,
      error
    );
  }

  // Mongoose validation errors
  if (error.name === 'ValidationError') {
    // Extract field-specific errors when available
    const messages = Object.values(error.errors || {})
      .map(err => err.message)
      .filter(Boolean);
    
    const message = messages.length 
      ? messages.join('. ') 
      : 'Invalid input data';
      
    return new AppError(
      message,
      errorCodes.VALIDATION_ERROR,
      400,
      error
    );
  }

  // JWT token errors
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return new AppError(
      error.name === 'TokenExpiredError' ? 'Token has expired' : 'Invalid token',
      errorCodes.AUTH_ERROR,
      401,
      error
    );
  }

  // Network errors
  if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
    return new AppError(
      'Network connection error',
      errorCodes.NETWORK_ERROR,
      503,
      error
    );
  }

  // Unknown error → send to Sentry
  Sentry.captureException(error, {
    tags: { handledBy: 'server-error-handler', type: 'UNKNOWN_ERROR' }
  });

  // Default error
  return new AppError(
    'Internal server error',
    errorCodes.SERVER_ERROR,
    500,
    error
  );
}

/**
 * Express error handler middleware
 * @param {Error} error - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object 
 * @param {Function} next - Express next function
 */
export function errorMiddleware(error, req, res, next) {
  const appError = handleError(error);
  
  // Log server errors
  if (appError.statusCode >= 500) {
    console.error(`[${appError.code}] ${appError.message}`, {
      path: req.path,
      method: req.method,
      originalError: appError.originalError
    });
  }

  res.status(appError.statusCode).json(appError.toJSON());
}

/**
 * Wraps async route handlers with try/catch
 * @param {Function} routeHandler - Express route handler function
 * @returns {Function} Wrapped handler with error catching
 */
export function asyncHandler(routeHandler) {
  return async (req, res, next) => {
    try {
      await routeHandler(req, res, next);
    } catch (error) {
      next(error);
    }
  };
}