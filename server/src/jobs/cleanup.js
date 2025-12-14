const cron = require('node-cron');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const logger = require('../utils/logger');

// Cleanup job configuration
const config = {
  // Run token cleanup daily at midnight
  tokenCleanupSchedule: '0 0 * * *',
  
  // Run message cleanup weekly on Sunday at 2 AM
  messageCleanupSchedule: '0 2 * * 0',
  
  // Keep messages for 30 days
  messageRetentionDays: 30,
  
  // Delete read messages older than this
  readMessageRetentionDays: 7,
  
  // Maximum tokens per user
  maxTokensPerUser: 5
};

/**
 * Clean up expired refresh tokens
 */
async function cleanupExpiredTokens() {
  try {
    logger.info('Starting expired token cleanup...');
    
    // Find users with refresh tokens
    const users = await User.find({ 
      'refreshTokens.0': { $exists: true } 
    });

    let totalCleaned = 0;
    
    for (const user of users) {
      const originalCount = user.refreshTokens.length;
      
      // Filter out expired tokens
      user.refreshTokens = user.refreshTokens.filter(token => {
        try {
          jwt.verify(token, process.env.JWT_SECRET);
          return true;
        } catch {
          return false;
        }
      });

      // Limit number of valid tokens per user
      if (user.refreshTokens.length > config.maxTokensPerUser) {
        user.refreshTokens = user.refreshTokens.slice(-config.maxTokensPerUser);
      }

      // Save if tokens were removed
      if (user.refreshTokens.length !== originalCount) {
        await user.save();
        totalCleaned += (originalCount - user.refreshTokens.length);
      }
    }

    logger.info(`Token cleanup completed. Removed ${totalCleaned} expired tokens`);
  } catch (error) {
    logger.error('Error in token cleanup:', error);
    throw error;
  }
}

/**
 * Clean up old messages based on status and age
 */
async function cleanupOldMessages() {
  try {
    logger.info('Starting old message cleanup...');
    
    const now = new Date();
    
    // Delete read messages older than readMessageRetentionDays
    const readCutoff = new Date(now);
    readCutoff.setDate(readCutoff.getDate() - config.readMessageRetentionDays);
    
    const { deletedCount: readDeleted } = await Message.deleteMany({
      status: 'read',
      updatedAt: { $lt: readCutoff }
    });

    // Delete all messages older than messageRetentionDays
    const messageCutoff = new Date(now);
    messageCutoff.setDate(messageCutoff.getDate() - config.messageRetentionDays);
    
    const { deletedCount: oldDeleted } = await Message.deleteMany({
      createdAt: { $lt: messageCutoff }
    });

    logger.info(`Message cleanup completed. Removed ${readDeleted} read messages and ${oldDeleted} old messages`);
  } catch (error) {
    logger.error('Error in message cleanup:', error);
    throw error;
  }
}

/**
 * Clean up inactive users
 */
async function cleanupInactiveUsers() {
  try {
    logger.info('Starting inactive user cleanup...');
    
    const inactiveCutoff = new Date();
    inactiveCutoff.setMonth(inactiveCutoff.getMonth() - 6); // 6 months inactive
    
    const { deletedCount } = await User.deleteMany({
      lastActive: { $lt: inactiveCutoff },
      isAdmin: { $ne: true } // Don't delete admin accounts
    });

    logger.info(`Inactive user cleanup completed. Removed ${deletedCount} inactive users`);
  } catch (error) {
    logger.error('Error in user cleanup:', error);
    throw error;
  }
}

// Schedule cleanup jobs
function scheduleCleanupJobs() {
  // Token cleanup - daily at midnight
  cron.schedule(config.tokenCleanupSchedule, async () => {
    try {
      await cleanupExpiredTokens();
    } catch (error) {
      logger.error('Token cleanup job failed:', error);
    }
  });

  // Message cleanup - weekly on Sunday at 2 AM
  cron.schedule(config.messageCleanupSchedule, async () => {
    try {
      await cleanupOldMessages();
    } catch (error) {
      logger.error('Message cleanup job failed:', error);
    }
  });

  // Inactive user cleanup - monthly on the 1st at 3 AM
  cron.schedule('0 3 1 * *', async () => {
    try {
      await cleanupInactiveUsers();
    } catch (error) {
      logger.error('User cleanup job failed:', error);
    }
  });

  logger.info('Cleanup jobs scheduled successfully');
}

module.exports = {
  scheduleCleanupJobs,
  cleanupExpiredTokens,
  cleanupOldMessages,
  cleanupInactiveUsers,
  config
};