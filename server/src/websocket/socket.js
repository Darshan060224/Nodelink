import { socketAuthMiddleware } from '../auth/jwt.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { sendPushNotification } from '../services/push.js';
import { sanitizeMessage } from '../utils/security.js';
import log from '../utils/logger.js';

// Simple in-memory rate limiter for socket connections
const rateLimitMap = new Map();

const checkRateLimit = (socket, next) => {
  const clientId = socket.handshake.address;
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = parseInt(process.env.SOCKET_RATE_LIMIT_MAX) || 30;
  
  if (!rateLimitMap.has(clientId)) {
    rateLimitMap.set(clientId, { count: 1, resetTime: now + windowMs });
    return next();
  }
  
  const limit = rateLimitMap.get(clientId);
  
  if (now > limit.resetTime) {
    // Reset the window
    limit.count = 1;
    limit.resetTime = now + windowMs;
    return next();
  }
  
  if (limit.count >= maxRequests) {
    return next(new Error('Rate limit exceeded'));
  }
  
  limit.count++;
  next();
};

export const setupSocketHandlers = (io) => {
  // Authentication middleware
  io.use(socketAuthMiddleware);
  io.use(checkRateLimit);

  io.on('connection', async (socket) => {
    log.info(`🔌 User ${socket.user.username} connected`);
    
    // Join user to their personal room
    socket.join(`user:${socket.userId}`);
    
    // Update user online status
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: true,
      lastSeen: new Date()
    });

    // Notify contacts about online status
    const user = await User.findById(socket.userId).populate('contacts.contactId', 'username');
    user.contacts.forEach(contact => {
      socket.to(`user:${contact.contactId._id}`).emit('user:status', {
        userId: socket.userId,
        username: socket.user.username,
        isOnline: true
      });
    });

    // Handle sending messages with ACK
    socket.on('message:send', async (data, callback) => {
      try {
        const { receiverId, content, messageType = 'text', tempId } = data;
        
        // Validate input
        if (!receiverId || !content || content.length > 1000) {
          if (callback) callback({ status: 'error', error: 'Invalid message data', tempId });
          return;
        }

        // Sanitize content
        const sanitizedContent = sanitizeMessage(content);
        
        // Create conversation ID
        const conversationId = Message.createConversationId(socket.userId, receiverId);
        
        // Save message to database
        const message = new Message({
          senderId: socket.userId,
          receiverId,
          conversationId,
          content: sanitizedContent,
          messageType,
          status: 'sent',
          tempId // Store temporary ID for client-side message reconciliation
        });
        
        await message.save();
        await message.populate(['senderId', 'receiverId'], 'username displayName avatar');

        // Check if receiver is online
        const receiverSocket = Array.from(io.sockets.sockets.values())
          .find(s => s.userId === receiverId);

        if (receiverSocket) {
          // Deliver message immediately
          receiverSocket.emit('message:receive', {
            ...message.toObject(),
            senderNickname: await getNicknameForUser(receiverId, socket.userId)
          });
          
          // Update status to delivered
          message.status = 'delivered';
          await message.save();
          
          socket.emit('message:status', {
            messageId: message._id,
            tempId: message.tempId,
            status: 'delivered'
          });
        } else {
          // Send push notification
          const receiver = await User.findById(receiverId);
          if (receiver?.expoPushToken) {
            const senderNickname = await getNicknameForUser(receiverId, socket.userId);
            await sendPushNotification(
              receiver.expoPushToken,
              senderNickname || socket.user.displayName,
              sanitizedContent,
              { messageId: message._id, senderId: socket.userId, tempId: message.tempId }
            );
          }
        }

        // Acknowledge message with callback if provided, otherwise emit
        if (callback) {
          callback({
            status: 'ok',
            tempId: data.tempId,
            messageId: message._id,
            createdAt: message.createdAt
          });
        } else {
          socket.emit('message:sent', {
            tempId: data.tempId,
            messageId: message._id,
            status: message.status,
            createdAt: message.createdAt
          });
        }

      } catch (error) {
        log.error('Message send error:', error);
        
        // Send error via callback if available, otherwise emit
        if (callback) {
          callback({
            status: 'error',
            error: 'Failed to send message',
            tempId: data?.tempId
          });
        } else {
          socket.emit('error', { message: 'Failed to send message' });
        }
      }
    });

    // Handle message seen status [web:2]
    socket.on('message:seen', async (messageId) => {
      try {
        const message = await Message.findById(messageId);
        if (!message || message.receiverId.toString() !== socket.userId) {
          return;
        }

        message.status = 'seen';
        await message.save();

        // Notify sender
        socket.to(`user:${message.senderId}`).emit('message:status', {
          messageId: message._id,
          status: 'seen'
        });

      } catch (error) {
        log.error('Message seen error:', error);
      }
    });

    // Handle typing indicators
    socket.on('typing:start', (data) => {
      socket.to(`user:${data.receiverId}`).emit('typing:start', {
        userId: socket.userId,
        username: socket.user.username
      });
    });

    socket.on('typing:stop', (data) => {
      socket.to(`user:${data.receiverId}`).emit('typing:stop', {
        userId: socket.userId
      });
    });

    // Handle user disconnect
    socket.on('disconnect', async () => {
      log.info(`🔌 User ${socket.user.username} disconnected`);
      
      // Update offline status
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        lastSeen: new Date()
      });

      // Notify contacts about offline status
      const user = await User.findById(socket.userId).populate('contacts.contactId', 'username');
      user.contacts.forEach(contact => {
        socket.to(`user:${contact.contactId._id}`).emit('user:status', {
          userId: socket.userId,
          username: socket.user.username,
          isOnline: false,
          lastSeen: new Date()
        });
      });
    });
  });
};

// Helper function to get nickname
async function getNicknameForUser(userId, contactId) {
  const user = await User.findById(userId);
  const contact = user.contacts.find(c => c.contactId.toString() === contactId);
  return contact?.nickname || null;
}
