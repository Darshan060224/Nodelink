// Security configuration and utilities
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

// Security configuration
export const securityConfig = {
  rateLimit: {
    windowMs: 60 * 1000,    // 1 minute window
    max: 100,               // Max requests per window
    skipSuccessfulRequests: true
  },
  jwt: {
    accessExpiry: '15m',    // Short-lived access tokens
    refreshExpiry: '7d',    // Refresh token rotation
    issuer: 'nodelink-auth'
  },
  validation: {
    maxMessageLength: 1000,
    allowedFileTypes: ['jpg', 'png', 'gif'],
    maxFileSize: 5 * 1024 * 1024 // 5MB
  }
};

// Input sanitization
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  // Basic XSS prevention
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
};

// Message sanitization specifically for chat messages
export const sanitizeMessage = (message) => {
  if (typeof message !== 'string') return '';
  
  // Allow basic formatting but remove dangerous content
  return message
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .substring(0, securityConfig.validation.maxMessageLength)
    .trim();
};

// File validation
export const validateFile = (file) => {
  const { maxFileSize, allowedFileTypes } = securityConfig.validation;
  
  if (file.size > maxFileSize) {
    throw new Error('File size exceeds limit');
  }
  
  const fileType = file.name.split('.').pop().toLowerCase();
  if (!allowedFileTypes.includes(fileType)) {
    throw new Error('File type not allowed');
  }
  
  return true;
};

// Rate limiter middleware
export const createRateLimiter = (options = {}) => {
  return rateLimit({
    ...securityConfig.rateLimit,
    ...options
  });
};

// Security middleware
export const securityMiddleware = [
  helmet(),
  createRateLimiter()
];