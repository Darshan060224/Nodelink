import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, errorCodes, handleError } from '../utils/error-handler.js';
import * as Sentry from '@sentry/node';
import { config } from '../utils/config-validator.js';

// Use configuration values with fallbacks
const JWT_ACCESS_SECRET = config.JWT_ACCESS_SECRET;
const JWT_REFRESH_SECRET = config.JWT_REFRESH_SECRET;
const JWT_ACCESS_EXPIRES = parseInt(config.JWT_ACCESS_EXPIRES) || 900; // 15 minutes in seconds
const JWT_REFRESH_EXPIRES = parseInt(config.JWT_REFRESH_EXPIRES) || 1209600; // 14 days in seconds

// Keep track of invalidated tokens (this would be better in Redis for production)
const tokenBlacklist = new Set();

/**
 * Generate access and refresh tokens for a user
 * @param {string} userId - User ID to include in token
 * @returns {{accessToken: string, refreshToken: string}} Token pair
 */
export const generateTokens = (userId) => {
  // Generate a unique jti (JWT ID) for token tracking
  const jti = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  const timestamp = Date.now();
  
  const accessToken = jwt.sign(
    { 
      userId, 
      type: 'access', 
      jti,
      iat: Math.floor(timestamp / 1000)
    },
    JWT_ACCESS_SECRET,
    { 
      expiresIn: JWT_ACCESS_EXPIRES, 
      issuer: 'nodelink-auth',
      notBefore: 0 // Valid immediately
    }
  );
  
  const refreshToken = jwt.sign(
    { 
      userId, 
      type: 'refresh',
      jti: `${jti}-refresh`,
      iat: Math.floor(timestamp / 1000)
    },
    JWT_REFRESH_SECRET,
    { 
      expiresIn: JWT_REFRESH_EXPIRES, 
      issuer: 'nodelink-auth',
      notBefore: 0 // Valid immediately
    }
  );
  
  return { accessToken, refreshToken };
};

/**
 * Verify access token and check blacklist
 * @param {string} token - JWT token to verify
 * @returns {object} Decoded token payload
 * @throws {AppError} If token is invalid or blacklisted
 */
export const verifyAccessToken = (token) => {
  try {
    // Check if token is blacklisted
    if (tokenBlacklist.has(token)) {
      throw new AppError('Token has been revoked', 'AUTH_ERROR', 401);
    }
    
    return jwt.verify(token, JWT_ACCESS_SECRET, {
      issuer: 'nodelink-auth',
      algorithms: ['HS256'] // Be explicit about algorithms
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Access token expired', 'AUTH_ERROR', 401);
    }
    
    throw new AppError('Invalid access token', 'AUTH_ERROR', 401);
  }
};

/**
 * Verify refresh token and check blacklist
 * @param {string} token - JWT refresh token to verify
 * @returns {object} Decoded token payload
 * @throws {AppError} If token is invalid or blacklisted
 */
export const verifyRefreshToken = (token) => {
  try {
    // Check if token is blacklisted
    if (tokenBlacklist.has(token)) {
      throw new AppError('Token has been revoked', 'AUTH_ERROR', 401);
    }
    
    return jwt.verify(token, JWT_REFRESH_SECRET, {
      issuer: 'nodelink-auth',
      algorithms: ['HS256'] // Be explicit about algorithms
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Refresh token expired', 'AUTH_ERROR', 401);
    }
    
    throw new AppError('Invalid refresh token', 'AUTH_ERROR', 401);
  }
};

/**
 * Add a token to the blacklist
 * @param {string} token - Token to blacklist
 */
export const blacklistToken = (token) => {
  tokenBlacklist.add(token);
  
  // In a production environment, we would use Redis with TTL
  // For this implementation, we'll clean up the Set periodically
  setTimeout(() => {
    tokenBlacklist.delete(token);
  }, JWT_ACCESS_EXPIRES * 1000);
};

/**
 * Express middleware for protecting routes
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const username = req.headers['x-username']; // Dev mode: username in header
    
    // DEVELOPMENT MODE: Allow username-only auth (no JWT required)
    if (!token && username) {
      // Find or create user by username
      let user = await User.findOne({ username }).select('-password -refreshTokens');
      
      if (!user) {
        // Auto-create user for development
        user = new User({
          username,
          email: `${username}@temp.local`,
          password: 'TempPass123!', // Will be hashed
          displayName: username
        });
        await user.save();
      }
      
      // Add user to request object
      req.token = null;
      req.user = user;
      req.jti = 'dev-session';
      return next();
    }
    
    // PRODUCTION MODE: Require JWT token
    if (!token) {
      throw new AppError('No token provided', errorCodes.AUTH_ERROR, 401);
    }
    
    const decoded = verifyAccessToken(token);
    
    // Check token type for added security
    if (decoded.type !== 'access') {
      throw new AppError('Invalid token type', errorCodes.AUTH_ERROR, 401);
    }
    
    const user = await User.findById(decoded.userId).select('-password -refreshTokens');
    
    if (!user) {
      throw new AppError('User not found', errorCodes.AUTH_ERROR, 401);
    }
    
    // Add token and user to request object
    req.token = token;
    req.user = user;
    req.jti = decoded.jti;
    next();
  } catch (error) {
    const appError = handleError(error);
    return res.status(appError.statusCode).json(appError.toJSON());
  }
};

/**
 * Socket.IO authentication middleware
 * @param {Object} socket - Socket.io socket object
 * @param {Function} next - Socket.io next function
 */
export const socketAuthMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    const username = socket.handshake.auth?.username;
    
    // DEVELOPMENT MODE: Allow username-only auth (no JWT required)
    if (!token && username) {
      // Find or create user by username
      let user = await User.findOne({ username }).select('-password -refreshTokens');
      
      if (!user) {
        // Auto-create user for development
        user = new User({
          username,
          email: `${username}@temp.local`,
          password: 'TempPass123!', // Will be hashed
          displayName: username
        });
        await user.save();
      }
      
      // Add user data to socket
      socket.userId = user._id.toString();
      socket.user = user;
      socket.jti = 'dev-session';
      socket.token = null;
      return next();
    }
    
    // PRODUCTION MODE: Require JWT token
    if (!token) {
      return next(new AppError('Authentication required', errorCodes.AUTH_ERROR, 401));
    }
    
    const decoded = verifyAccessToken(token);
    
    // Check token type
    if (decoded.type !== 'access') {
      return next(new AppError('Invalid token type', errorCodes.AUTH_ERROR, 401));
    }
    
    const user = await User.findById(decoded.userId).select('-password -refreshTokens');
    
    if (!user) {
      return next(new AppError('User not found', errorCodes.AUTH_ERROR, 401));
    }
    
    // Add user data to socket
    socket.userId = user._id.toString();
    socket.user = user;
    socket.jti = decoded.jti;
    socket.token = token;
    next();
  } catch (error) {
    const appError = handleError(error);
    return next(appError);
  }
};
