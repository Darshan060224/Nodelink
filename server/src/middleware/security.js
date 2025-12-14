import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import cors from 'cors';
import { AppError } from '../utils/error-handler.js';
import express from 'express';

/**
 * Basic input sanitization function
 * @param {string} input - Input to sanitize
 * @returns {string} Sanitized input
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  // Basic XSS prevention - remove script tags and dangerous attributes
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
};

/**
 * File validation function
 * @param {Object} file - File object to validate
 * @returns {boolean} Whether file is valid
 */
export const validateFile = (file) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB
  
  if (!file || !file.mimetype || !file.size) {
    return false;
  }
  
  if (!allowedTypes.includes(file.mimetype)) {
    return false;
  }
  
  if (file.size > maxSize) {
    return false;
  }
  
  return true;
};

// Enhanced security middleware configuration
export const securityConfig = {
  // CORS configuration
  cors: {
    development: {
      origin: ['http://localhost:8081', 'http://localhost:3000'],
      credentials: true,
      optionsSuccessStatus: 204
    },
    production: {
      origin: ['https://nodelink.app'],
      credentials: true,
      optionsSuccessStatus: 204
    }
  },

  // Helmet security headers
  helmet: {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "wss:", "https:"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"]
      }
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    dnsPrefetchControl: { allow: false },
    frameguard: { action: 'deny' },
    hidePoweredBy: true,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    },
    ieNoOpen: true,
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    xssFilter: true
  },

  // Rate limiting
  rateLimit: {
    standard: {
      windowMs: 60 * 1000, // 1 minute
      max: 100, // limit each IP to 100 requests per windowMs
      message: { error: 'Too many requests, please try again later' },
      standardHeaders: true,
      legacyHeaders: false
    },
    auth: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 5, // limit each IP to 5 failed login attempts per 15 minutes
      message: { error: 'Too many login attempts, please try again later' }
    }
  },

  // Request size limits
  requestLimits: {
    json: '10mb',
    urlencoded: '10mb',
    file: 5 * 1024 * 1024 // 5MB
  }
};

// Create middleware configuration based on environment
export const createSecurityMiddleware = (app) => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  // 1. CORS
  app.use(cors(isProduction ? securityConfig.cors.production : securityConfig.cors.development));
  
  // 2. Helmet security headers
  app.use(helmet(securityConfig.helmet));
  
  // 3. Request size limits
  app.use(express.json({ limit: securityConfig.requestLimits.json }));
  app.use(express.urlencoded({ 
    extended: true, 
    limit: securityConfig.requestLimits.urlencoded 
  }));
  
  // 4. Rate limiting
  app.use('/api/', rateLimit(securityConfig.rateLimit.standard));
  app.use('/api/auth/', rateLimit(securityConfig.rateLimit.auth));

  // 5. Global security middleware
  app.use((req, res, next) => {
    // Add security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    // Sanitize input
    if (req.body) {
      Object.keys(req.body).forEach(key => {
        if (typeof req.body[key] === 'string') {
          req.body[key] = sanitizeInput(req.body[key]);
        }
      });
    }
    
    next();
  });

  // 6. Error handling
  app.use((err, req, res, next) => {
    console.error(err);
    
    if (err instanceof AppError) {
      return res.status(err.statusCode).json(err.toJSON());
    }
    
    const statusCode = err.status || 500;
    const message = isProduction 
      ? 'Internal Server Error'
      : err.message || 'Something went wrong';
      
    res.status(statusCode).json({
      error: {
        code: err.code || 'INTERNAL_ERROR',
        message,
        ...((!isProduction && err.stack) && { stack: err.stack })
      }
    });
  });
};

// File upload validator middleware
export const fileUploadMiddleware = (req, res, next) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      throw new AppError('No files were uploaded', 'VALIDATION_ERROR', 400);
    }

    Object.values(req.files).forEach(file => {
      if (!validateFile(file)) {
        throw new AppError('Invalid file', 'VALIDATION_ERROR', 400);
      }
    });

    next();
  } catch (error) {
    next(error);
  }
};