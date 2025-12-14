import mongoose from 'mongoose';
import * as Sentry from '@sentry/node';
import { config } from '../utils/config-validator.js';

// Simple console logger since log module might not be available
const log = {
  info: (msg) => console.log(msg),
  warn: (msg) => console.warn(msg),
  error: (msg, err) => console.error(msg, err)
};

/**
 * MongoDB connection with automatic reconnection
 */
const connectDB = async () => {
  try {
    // Check if in-memory mode is enabled
    if (process.env.USE_MEMORY_DB === 'true') {
      console.log('✅ Using in-memory storage (MongoDB disabled)');
      return { connection: { host: 'in-memory' } };
    }

    mongoose.set('strictQuery', true);

    // Connection options with Stable API version (MongoDB Atlas recommended)
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 30000,
      serverSelectionTimeoutMS: 30000,
      serverApi: {
        version: '1',
        strict: true,
        deprecationErrors: true,
      }
    };

    // Connect to MongoDB
    const conn = await mongoose.connect(config.DB_URI, options);
    
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
      Sentry.captureException(err);
      
      // For transient errors, we don't want to crash the application
      if (err.name !== 'MongoServerSelectionError') {
        setTimeout(() => {
            log.warn('⏱ Attempting to reconnect to MongoDB...');
          mongoose.connect(config.DB_URI, options);
        }, 5000);
      }
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
      
      // Attempt to reconnect
      setTimeout(() => {
          log.warn('⏱ Attempting to reconnect to MongoDB...');
        mongoose.connect(config.DB_URI, options);
      }, 5000);
    });

    mongoose.connection.on('reconnected', () => {
        log.info('✅ MongoDB reconnected successfully');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
          log.info('🔒 MongoDB connection closed through app termination');
        process.exit(0);
      } catch (err) {
        console.error('❌ Error closing MongoDB connection:', err);
        process.exit(1);
      }
    });

  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    Sentry.captureException(error);
    
    // For initial connection failures, we might want to exit or retry
    if (process.env.NODE_ENV === 'production') {
      console.error('⚠️ Exiting application due to database connection failure');
      process.exit(1);
    } else {
      console.warn('⚠️ Will retry connection in development mode');
      setTimeout(() => connectDB(), 5000);
    }
  }
};

export default connectDB;
