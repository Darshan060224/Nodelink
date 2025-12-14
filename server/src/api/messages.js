import express from 'express';
import { body, query, validationResult } from 'express-validator';
import Message from '../models/Message.js';
import User from '../models/User.js';

const router = express.Router();

// Get conversation messages [web:51]
router.get('/conversation/:userId', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const conversationId = Message.createConversationId(req.user._id, userId);

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('senderId', 'username displayName avatar')
      .populate('receiverId', 'username displayName avatar');

    // Get nickname for the other user
    const currentUser = await User.findById(req.user._id);
    const contact = currentUser.contacts.find(c => c.contactId.toString() === userId);
    const nickname = contact?.nickname;

    const messagesWithNickname = messages.map(msg => ({
      ...msg.toObject(),
      senderNickname: msg.senderId._id.toString() === userId ? nickname : null
    }));

    res.json({ 
      messages: messagesWithNickname.reverse(), 
      hasMore: messages.length === limit,
      page,
      totalPages: Math.ceil(await Message.countDocuments({ conversationId }) / limit)
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's conversations
router.get('/conversations', async (req, res) => {
  try {
    const userId = req.user._id.toString();
    
    // Get latest message from each conversation
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { senderId: req.user._id },
            { receiverId: req.user._id }
          ]
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: '$conversationId',
          latestMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$receiverId', req.user._id] },
                    { $ne: ['$status', 'seen'] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $sort: { 'latestMessage.createdAt': -1 }
      }
    ]);

    // Populate user details and get nicknames
    const conversationsWithDetails = await Promise.all(
      conversations.map(async (conv) => {
        const message = conv.latestMessage;
        const otherUserId = message.senderId.toString() === userId 
          ? message.receiverId 
          : message.senderId;

        const otherUser = await User.findById(otherUserId).select('username displayName avatar isOnline lastSeen');
        
        // Get nickname
        const currentUser = await User.findById(req.user._id);
        const contact = currentUser.contacts.find(c => c.contactId.toString() === otherUserId.toString());
        
        return {
          conversationId: conv._id,
          otherUser: {
            ...otherUser.toObject(),
            nickname: contact?.nickname
          },
          latestMessage: message,
          unreadCount: conv.unreadCount
        };
      })
    );

    res.json({ conversations: conversationsWithDetails });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Mark messages as seen
router.put('/conversations/:userId/seen', async (req, res) => {
  try {
    const { userId } = req.params;
    const conversationId = Message.createConversationId(req.user._id, userId);

    await Message.updateMany(
      {
        conversationId,
        receiverId: req.user._id,
        status: { $ne: 'seen' }
      },
      { status: 'seen' }
    );

    res.json({ message: 'Messages marked as seen' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
