import AsyncStorage from '@react-native-async-storage/async-storage';
import { io } from 'socket.io-client';

import config from '../config';
import log from '../utils/logger';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      const username = await AsyncStorage.getItem('username');
      const serverUrl =
        config.API_BASE.replace(/\/api$/, '') ||
        (__DEV__ ? 'http://localhost:4000' : 'https://api.nodelink.app');

      // For simple auth, use username if no token
      const authData = token ? { token } : { username: username || 'Guest' };
      
      console.log('🔌 Connecting to:', serverUrl, 'with auth:', authData);

      if (this.socket) {
        this.socket.disconnect();
      }

      this.socket = io(serverUrl, {
        auth: authData,
        transports: ['websocket'],
        timeout: 20000,
        forceNew: true,
      });

      this.socket.on('connect', () => {
        log.info('✅ Socket connected');
        this.isConnected = true;
      });

      this.socket.on('disconnect', reason => {
        log.warn('❌ Socket disconnected:', reason);
        this.isConnected = false;
      });

      this.socket.on('connect_error', error => {
        log.error('Socket connection error:', error.message || error);
        this.isConnected = false;
        // Don't throw error, just log it - socket is optional for login
      });

      return this.socket;
    } catch (error) {
      log.error('Failed to connect socket:', error);
      throw error;
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Message methods
  sendMessage(receiverId, content, messageType = 'text', tempId) {
    if (!this.socket || !this.isConnected) {
      throw new Error('Socket not connected');
    }

    this.socket.emit('message:send', {
      receiverId,
      content,
      messageType,
      tempId,
    });
  }

  markMessageAsSeen(messageId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('message:seen', messageId);
    }
  }

  // Typing indicators
  startTyping(receiverId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing:start', { receiverId });
    }
  }

  stopTyping(receiverId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing:stop', { receiverId });
    }
  }

  // Event listeners
  onMessageReceive(callback) {
    if (this.socket) {
      this.socket.on('message:receive', callback);
    }
  }

  onMessageStatus(callback) {
    if (this.socket) {
      this.socket.on('message:status', callback);
    }
  }

  onUserStatus(callback) {
    if (this.socket) {
      this.socket.on('user:status', callback);
    }
  }

  onTyping(callback) {
    if (this.socket) {
      this.socket.on('typing:start', callback);
      this.socket.on('typing:stop', callback);
    }
  }

  // Cleanup
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }
}

export default new SocketService();
