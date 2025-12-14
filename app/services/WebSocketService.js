/**
 * Real-time WebSocket Service
 * Handles all real-time communication for the chat app
 */
import io from 'socket.io-client';
import config, { WEBSOCKET_URL } from '../config';
import { EventEmitterCompat } from '../utils/compat/platform-compat';

// WebSocket events
export const EVENTS = {
  // Connection events
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  RECONNECT: 'reconnect',
  RECONNECT_ATTEMPT: 'reconnect_attempt',
  
  // Chat events
  MESSAGE: 'message',
  MESSAGE_SENT: 'message:sent',
  MESSAGE_DELIVERED: 'message:delivered',
  MESSAGE_READ: 'message:read',
  
  // Typing events
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',
  
  // Status events
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',
  USER_AWAY: 'user:away',
  USER_BUSY: 'user:busy',
  USER_STATUS: 'user:status',
  
  // Reaction events
  REACTION_ADD: 'reaction:add',
  REACTION_REMOVE: 'reaction:remove',
};

class WebSocketService extends EventEmitterCompat {
  constructor() {
    super();
    this.socket = null;
    this.connected = false;
    this.typingTimeouts = {};
  }

  // Connect to WebSocket server
  connect(token) {
    if (this.socket) {
      this.disconnect();
    }

    this.socket = io(WEBSOCKET_URL, {
      transports: ['websocket'],
      auth: {
        token,
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity,
    });

    this._setupEventListeners();
    
    return this;
  }

  // Disconnect from WebSocket server
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket.off();
      this.socket = null;
      this.connected = false;
    }
  }

  // Set up all WebSocket event listeners
  _setupEventListeners() {
    // Connection events
    this.socket.on(EVENTS.CONNECT, () => {
      this.connected = true;
      this.emit(EVENTS.CONNECT);
    });

    this.socket.on(EVENTS.DISCONNECT, () => {
      this.connected = false;
      this.emit(EVENTS.DISCONNECT);
    });

    this.socket.on(EVENTS.RECONNECT, (attempt) => {
      this.connected = true;
      this.emit(EVENTS.RECONNECT, attempt);
    });

    this.socket.on(EVENTS.RECONNECT_ATTEMPT, (attempt) => {
      this.emit(EVENTS.RECONNECT_ATTEMPT, attempt);
    });

    // Message events
    this.socket.on(EVENTS.MESSAGE, (message) => {
      this.emit(EVENTS.MESSAGE, message);
    });

    this.socket.on(EVENTS.MESSAGE_DELIVERED, (data) => {
      this.emit(EVENTS.MESSAGE_DELIVERED, data);
    });

    this.socket.on(EVENTS.MESSAGE_READ, (data) => {
      this.emit(EVENTS.MESSAGE_READ, data);
    });

    // Typing events
    this.socket.on(EVENTS.TYPING_START, (data) => {
      this.emit(EVENTS.TYPING_START, data);
    });

    this.socket.on(EVENTS.TYPING_STOP, (data) => {
      this.emit(EVENTS.TYPING_STOP, data);
    });

    // User status events
    this.socket.on(EVENTS.USER_ONLINE, (data) => {
      this.emit(EVENTS.USER_ONLINE, data);
    });

    this.socket.on(EVENTS.USER_OFFLINE, (data) => {
      this.emit(EVENTS.USER_OFFLINE, data);
    });

    this.socket.on(EVENTS.USER_STATUS, (data) => {
      this.emit(EVENTS.USER_STATUS, data);
    });

    // Reaction events
    this.socket.on(EVENTS.REACTION_ADD, (data) => {
      this.emit(EVENTS.REACTION_ADD, data);
    });

    this.socket.on(EVENTS.REACTION_REMOVE, (data) => {
      this.emit(EVENTS.REACTION_REMOVE, data);
    });
  }

  // Send a chat message
  sendMessage(chatId, message) {
    if (!this.connected) {
      return Promise.reject(new Error('Not connected to WebSocket server'));
    }

    return new Promise((resolve, reject) => {
      this.socket.emit(
        EVENTS.MESSAGE, 
        { chatId, message },
        (response) => {
          if (response.error) {
            reject(new Error(response.error));
          } else {
            resolve(response);
          }
        }
      );
    });
  }

  // Mark message as delivered
  markAsDelivered(messageId) {
    if (!this.connected) return;

    this.socket.emit(EVENTS.MESSAGE_DELIVERED, { messageId });
  }

  // Mark message as read
  markAsRead(messageId) {
    if (!this.connected) return;

    this.socket.emit(EVENTS.MESSAGE_READ, { messageId });
  }

  // Send typing indicator
  sendTypingStart(chatId, userId) {
    if (!this.connected) return;

    // Clear any existing timeout for this chat
    if (this.typingTimeouts[chatId]) {
      clearTimeout(this.typingTimeouts[chatId]);
    }

    this.socket.emit(EVENTS.TYPING_START, { chatId, userId });

    // Auto-stop typing after 5 seconds if not explicitly stopped
    this.typingTimeouts[chatId] = setTimeout(() => {
      this.sendTypingStop(chatId, userId);
    }, 5000);
  }

  // Stop typing indicator
  sendTypingStop(chatId, userId) {
    if (!this.connected) return;

    // Clear timeout
    if (this.typingTimeouts[chatId]) {
      clearTimeout(this.typingTimeouts[chatId]);
      delete this.typingTimeouts[chatId];
    }

    this.socket.emit(EVENTS.TYPING_STOP, { chatId, userId });
  }

  // Update user status
  updateStatus(status) {
    if (!this.connected) return;

    this.socket.emit(EVENTS.USER_STATUS, { status });
  }

  // Add reaction to message
  addReaction(messageId, reaction) {
    if (!this.connected) return;

    this.socket.emit(EVENTS.REACTION_ADD, { messageId, reaction });
  }

  // Remove reaction from message
  removeReaction(messageId, reactionId) {
    if (!this.connected) return;

    this.socket.emit(EVENTS.REACTION_REMOVE, { messageId, reactionId });
  }
}

// Create singleton instance
const webSocketService = new WebSocketService();

export default webSocketService;