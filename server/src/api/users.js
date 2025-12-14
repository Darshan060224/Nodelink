import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { registerForPushNotifications } from '../utils/notifications.js';

const router = express.Router();

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -refreshTokens');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user profile [web:50]
router.put('/profile', [
  body('displayName').trim().isLength({ min: 1, max: 50 }).escape(),
  body('status').optional().isLength({ max: 100 }).escape()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { displayName, status } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { displayName, status },
      { new: true }
    ).select('-password -refreshTokens');

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add contact with nickname [web:51]
router.post('/contacts', [
  body('username').trim().isLength({ min: 3, max: 30 }).escape(),
  body('nickname').optional().trim().isLength({ max: 50 }).escape()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, nickname } = req.body;
    
    // Find contact by username
    const contact = await User.findOne({ username }).select('_id username displayName avatar');
    if (!contact) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already in contacts
    const user = await User.findById(req.user._id);
    const existingContact = user.contacts.find(c => c.contactId.toString() === contact._id.toString());
    
    if (existingContact) {
      return res.status(400).json({ error: 'User already in contacts' });
    }

    // Add to contacts
    user.contacts.push({
      contactId: contact._id,
      nickname: nickname || contact.displayName
    });
    
    await user.save();

    res.json({ 
      message: 'Contact added successfully',
      contact: {
        ...contact.toObject(),
        nickname: nickname || contact.displayName
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update contact nickname
router.put('/contacts/:contactId/nickname', [
  body('nickname').trim().isLength({ min: 1, max: 50 }).escape()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { contactId } = req.params;
    const { nickname } = req.body;

    const user = await User.findById(req.user._id);
    const contact = user.contacts.find(c => c.contactId.toString() === contactId);
    
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    contact.nickname = nickname;
    await user.save();

    res.json({ message: 'Nickname updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get contacts list
router.get('/contacts', async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('contacts.contactId', 'username displayName avatar isOnline lastSeen');

    const contacts = user.contacts.map(contact => ({
      _id: contact.contactId._id,
      username: contact.contactId.username,
      displayName: contact.contactId.displayName,
      nickname: contact.nickname,
      avatar: contact.contactId.avatar,
      isOnline: contact.contactId.isOnline,
      lastSeen: contact.contactId.lastSeen,
      addedAt: contact.addedAt
    }));

    res.json({ contacts });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Register push notification token
router.post('/push-token', [
  body('token').notEmpty().escape()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { token } = req.body;
    
    await User.findByIdAndUpdate(req.user._id, { expoPushToken: token });
    
    res.json({ message: 'Push token registered successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
