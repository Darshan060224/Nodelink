import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  conversationId: {
    type: String,
    required: true,
    index: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 1000
  },
  messageType: {
    type: String,
    enum: ['text', 'emoji', 'image', 'file'],
    default: 'text'
  },
  status: {
    type: String,
    enum: ['sent', 'delivered', 'seen'],
    default: 'sent'
  },
  tempId: {
    type: String,
    sparse: true // Index only documents with this field
  },
  seenAt: {
    type: Date,
    default: null
  },
  editedAt: {
    type: Date,
    default: null
  },
  mediaUrl: {
    type: String,
    sparse: true // Only for media messages
  },
  mediaSize: {
    type: Number,
    max: 5 * 1024 * 1024 // 5MB limit
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create conversation ID from two user IDs
messageSchema.statics.createConversationId = function(userId1, userId2) {
  return [userId1, userId2].sort().join('_');
};

// Instance methods for message operations
messageSchema.methods.markDelivered = function() {
  this.status = 'delivered';
  return this.save();
};

messageSchema.methods.markSeen = function() {
  this.status = 'seen';
  this.seenAt = new Date();
  return this.save();
};

// Index for efficient queries
messageSchema.index({ conversationId: 1, createdAt: -1 }); // For message history queries
messageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 }); // For user-specific queries
messageSchema.index({ status: 1 }); // For status-based queries
messageSchema.index({ tempId: 1 }, { sparse: true }); // For message acknowledgment

export default mongoose.model('Message', messageSchema);
