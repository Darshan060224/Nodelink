// Optional Sentry import - gracefully handle if not installed
let Sentry: any = null;
try {
  Sentry = require('@sentry/react-native');
} catch (error) {
  console.warn('Sentry not available:', error);
}

import { Alert, Platform, ToastAndroid } from 'react-native';
import log from './logger';

/**
 * Standard application error with code, status, and optional original error
 */
export class AppError extends Error {
  constructor(
    public message: string,
    public code: ErrorCode,
    public statusCode?: number,
    public originalError?: any
  ) {
    super(message);
    this.name = 'AppError';

    // preserve proper stack trace in V8/JS engines
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  /**
   * Determines if error should be shown to user
   */
  get isUserVisible(): boolean {
    return this.code !== errorCodes.UNKNOWN_ERROR;
  }
}

export const errorCodes = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  AUTH_ERROR: 'AUTH_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  API_ERROR: 'API_ERROR',
  SOCKET_ERROR: 'SOCKET_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const;

// TypeScript type for error codes
export type ErrorCode = typeof errorCodes[keyof typeof errorCodes];

/**
 * Processes any error into a standardized AppError
 * @param error Any caught error
 * @returns Standardized AppError
 */
export function handleError(error: any): AppError {
  // Already handled
  if (error instanceof AppError) {
    return error;
  }

  // Network errors
  if (error?.message?.includes('Network request failed') || 
      error?.message?.includes('Failed to fetch') ||
      error?.code === 'ENOTFOUND' ||
      error?.code === 'ECONNREFUSED') {
    return new AppError(
      'Please check your internet connection',
      errorCodes.NETWORK_ERROR,
      0,
      error
    );
  }

  // Axios/fetch API errors with status code
  if (error?.response?.status || error?.status) {
    const status = error?.response?.status || error?.status;
    const data = error?.response?.data || error;
    const message = data?.error || data?.message || 'API request failed';
    const code = data?.code || errorCodes.API_ERROR;
    
    return new AppError(message, code, status, error);
  }

  // Socket.IO errors
  if (error?.message?.includes('socket') || error?.type === 'TransportError') {
    return new AppError(
      'Connection to chat service interrupted',
      errorCodes.SOCKET_ERROR,
      0,
      error
    );
  }

  // Unknown error → send to Sentry if available
  if (Sentry) {
    Sentry.captureException(error, {
      tags: { handledBy: 'error-handler', type: 'UNKNOWN_ERROR' },
    });
  }

  return new AppError(
    'Something went wrong',
    errorCodes.UNKNOWN_ERROR,
    0,
    error
  );
}

/**
 * Displays error message to user via Toast or Alert
 * @param error AppError to display
 */
export function showErrorMessage(error: AppError): void {
  if (!error.isUserVisible) {
    log.error(`[${error.code}] ${error.message}`, error);
    return;
  }
  
  const isAuthError = error.code === errorCodes.AUTH_ERROR;

  if (Platform.OS === 'web') {
    // Web fallback to logger
    log.error(`[${error.code}] ${error.message}`);
    return;
  }

  // Show toast for most errors
  if (!isAuthError) {
    if (Platform.OS === 'android') {
      ToastAndroid.showWithGravity(
        error.message,
        ToastAndroid.LONG,
        ToastAndroid.BOTTOM
      );
    } else {
      // For iOS, would use a custom component or third-party library
      log.error(`[${error.code}] ${error.message}`);
    }
    return;
  }
  
  // Show Alert for auth errors that might require action
  Alert.alert(
    'Authentication Error',
    error.message,
    [{ text: 'OK', style: 'default' }]
  );
}

/**
 * Wraps async operations with standardized error handling
 * @param operation Promise-returning function to execute
 * @param customErrorHandler Optional custom error handler
 * @returns Promise resolving to operation result
 */
export async function withErrorHandling<T>(
  operation: () => Promise<T>,
  customErrorHandler?: (error: AppError) => void
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    const appError = handleError(error);

    if (customErrorHandler) {
      customErrorHandler(appError);
    } else {
      showErrorMessage(appError);
    }

    throw appError;
  }
}
