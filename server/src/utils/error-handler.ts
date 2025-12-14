export type ErrorCode =
  | 'AUTH_ERROR'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'RATE_LIMIT'
  | 'DATABASE_ERROR'
  | 'NETWORK_ERROR'
  | 'CONFIG_ERROR'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  constructor(
    message: string,
    public code: ErrorCode,
    public statusCode: number = 500,
    public originalError?: any
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(process.env.NODE_ENV === 'development' && {
          stack: this.stack,
          originalError: this.originalError
        })
      }
    };
  }
}

export const errorHandler = (error: any) => {
  if (error instanceof AppError) {
    return error;
  }

  // Handle MongoDB errors
  if (error.name === 'MongoError' || error.name === 'MongoServerError') {
    if (error.code === 11000) {
      return new AppError(
        'Duplicate entry found',
        'VALIDATION_ERROR',
        400,
        error
      );
    }
    return new AppError(
      'Database operation failed',
      'DATABASE_ERROR',
      500,
      error
    );
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError') {
    return new AppError('Invalid token', 'AUTH_ERROR', 401, error);
  }

  if (error.name === 'TokenExpiredError') {
    return new AppError('Token expired', 'AUTH_ERROR', 401, error);
  }

  // Handle validation errors
  if (error.name === 'ValidationError') {
    return new AppError(error.message, 'VALIDATION_ERROR', 400, error);
  }

  // Handle network errors
  if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
    return new AppError(
      'Network connection failed',
      'NETWORK_ERROR',
      503,
      error
    );
  }

  // Default error
  return new AppError(
    'An unexpected error occurred',
    'INTERNAL_ERROR',
    500,
    error
  );
};

export const asyncHandler = (fn: Function) => {
  return async (req: any, res: any, next: any) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      next(errorHandler(error));
    }
  };
};