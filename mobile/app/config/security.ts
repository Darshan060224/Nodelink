/**
 * Security Configuration
 * Centralized security settings and utilities for the NodeLink app
 */

import { Platform } from 'react-native';
import { SecureStoreCompat as SecureStore } from '../utils/platform-compat';

// Security constants
export const SECURITY_CONFIG = {
  // Token storage keys
  STORAGE_KEYS: {
    ACCESS_TOKEN: 'nodelink_access_token',
    REFRESH_TOKEN: 'nodelink_refresh_token',
    USER_ID: 'nodelink_user_id',
    BIOMETRIC_ENABLED: 'nodelink_biometric_enabled',
  },

  // API Security
  API: {
    TIMEOUT: 30000, // 30 seconds
    MAX_RETRIES: 3,
    RATE_LIMIT_REQUESTS: 100,
    RATE_LIMIT_WINDOW: 900000, // 15 minutes
  },

  // Input validation
  VALIDATION: {
    MAX_MESSAGE_LENGTH: 4096,
    MAX_USERNAME_LENGTH: 50,
    MIN_USERNAME_LENGTH: 3,
    ALLOWED_FILE_TYPES: [
      'image/jpeg',
      'image/png',
      'image/gif',
      'audio/mpeg',
      'audio/wav',
    ],
    MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
  },

  // Security headers for API requests
  HEADERS: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  },
};

/**
 * Secure storage utilities with encryption
 */
export class SecureStorage {
  /**
   * Store sensitive data securely
   * @param {string} key - Storage key
   * @param {string} value - Value to store
   * @returns {Promise<void>}
   */
  static async setItem(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value, {
        requireAuthentication: false, // Set to true for biometric protection
        authenticationPrompt: 'Authenticate to access your data',
      });
    } catch (error) {
      console.error('Failed to store secure item:', error);
      throw new Error('Secure storage failed');
    }
  }

  /**
   * Retrieve securely stored data
   * @param {string} key - Storage key
   * @returns {Promise<string|null>}
   */
  static async getItem(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error('Failed to retrieve secure item:', error);
      return null;
    }
  }

  /**
   * Remove securely stored data
   * @param {string} key - Storage key
   * @returns {Promise<void>}
   */
  static async removeItem(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error('Failed to remove secure item:', error);
    }
  }
}

/**
 * Input sanitization and validation utilities
 */
export class InputValidator {
  /**
   * Sanitize user input to prevent XSS
   * @param {string} input - Raw user input
   * @returns {string} Sanitized input
   */
  static sanitizeInput(input: string): string {
    if (typeof input !== 'string') return '';

    return input
      .replace(/[<>\"']/g, '') // Remove potentially dangerous characters
      .trim()
      .slice(0, SECURITY_CONFIG.VALIDATION.MAX_MESSAGE_LENGTH);
  }

  /**
   * Validate username format
   * @param {string} username - Username to validate
   * @returns {boolean} Whether username is valid
   */
  static isValidUsername(username: string): boolean {
    if (!username || typeof username !== 'string') return false;

    const { MIN_USERNAME_LENGTH, MAX_USERNAME_LENGTH } =
      SECURITY_CONFIG.VALIDATION;

    return (
      username.length >= MIN_USERNAME_LENGTH &&
      username.length <= MAX_USERNAME_LENGTH &&
      /^[a-zA-Z0-9_-]+$/.test(username) // Only alphanumeric, underscore, and dash
    );
  }

  /**
   * Validate file upload
   * @param {Object} file - File object
   * @returns {boolean} Whether file is safe to upload
   */
  static isValidFile(file: { type: string; size: number }): boolean {
    const { ALLOWED_FILE_TYPES, MAX_FILE_SIZE } = SECURITY_CONFIG.VALIDATION;

    return ALLOWED_FILE_TYPES.includes(file.type) && file.size <= MAX_FILE_SIZE;
  }
}

/**
 * API request security wrapper
 */
export class SecureAPIClient {
  /**
   * Make a secure API request with timeout and retry logic
   * @param {string} url - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise<Response>}
   */
  static async request(
    url: string,
    options: RequestInit = {}
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      SECURITY_CONFIG.API.TIMEOUT
    );

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          ...SECURITY_CONFIG.HEADERS,
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
}

/**
 * Rate limiting utility
 */
export class RateLimiter {
  private static requests: Map<string, number[]> = new Map();

  /**
   * Check if request is within rate limit
   * @param {string} identifier - Unique identifier (user ID, IP, etc.)
   * @returns {boolean} Whether request is allowed
   */
  static isAllowed(identifier: string): boolean {
    const now = Date.now();
    const windowStart = now - SECURITY_CONFIG.API.RATE_LIMIT_WINDOW;

    if (!this.requests.has(identifier)) {
      this.requests.set(identifier, []);
    }

    const userRequests = this.requests.get(identifier)!;

    // Remove old requests outside the window
    const recentRequests = userRequests.filter(time => time > windowStart);

    if (recentRequests.length >= SECURITY_CONFIG.API.RATE_LIMIT_REQUESTS) {
      return false;
    }

    // Add current request
    recentRequests.push(now);
    this.requests.set(identifier, recentRequests);

    return true;
  }
}
