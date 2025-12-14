/**
 * Real-time Context
 * Context for managing real-time features like typing indicators, online status, and read receipts
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import webSocketService, { EVENTS } from '../services/WebSocketService';
import { useAuth } from './AuthContext';

// Initial state
const initialState = {
  typingUsers: {}, // Format: { chatId: { userId: { name: 'User Name', timestamp: Date } } }
  onlineUsers: {}, // Format: { userId: { status: 'online', lastSeen: Date } }
  deliveredMessages: {}, // Format: { messageId: { userId: Date } }
  readMessages: {}, // Format: { messageId: { userId: Date } }
};

// Create context
const RealTimeContext = createContext({
  ...initialState,
  sendTypingIndicator: () => {},
  stopTypingIndicator: () => {},
  updateUserStatus: () => {},
  markMessageAsRead: () => {},
  isUserTyping: () => false,
  getUserStatus: () => 'offline',
  getMessageReadStatus: () => null,
});

/**
 * Real-time context provider
 * @param {object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 */
export const RealTimeProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  
  // State for real-time features
  const [typingUsers, setTypingUsers] = useState(initialState.typingUsers);
  const [onlineUsers, setOnlineUsers] = useState(initialState.onlineUsers);
  const [deliveredMessages, setDeliveredMessages] = useState(initialState.deliveredMessages);
  const [readMessages, setReadMessages] = useState(initialState.readMessages);
  
  // Connect to WebSocket when authenticated
  useEffect(() => {
    if (isAuthenticated && user?.token) {
      webSocketService.connect(user.token);
      
      return () => {
        webSocketService.disconnect();
      };
    }
  }, [isAuthenticated, user]);
  
  // Set up event listeners
  useEffect(() => {
    if (!isAuthenticated) return;
    
    // Handle typing indicators
    webSocketService.on(EVENTS.TYPING_START, (data) => {
      const { chatId, userId, name } = data;
      
      setTypingUsers((prev) => {
        const chatTypers = prev[chatId] || {};
        
        return {
          ...prev,
          [chatId]: {
            ...chatTypers,
            [userId]: {
              name,
              timestamp: new Date(),
            },
          },
        };
      });
    });
    
    webSocketService.on(EVENTS.TYPING_STOP, (data) => {
      const { chatId, userId } = data;
      
      setTypingUsers((prev) => {
        const chatTypers = { ...prev[chatId] };
        
        if (chatTypers && chatTypers[userId]) {
          delete chatTypers[userId];
        }
        
        return {
          ...prev,
          [chatId]: chatTypers,
        };
      });
    });
    
    // Handle user status updates
    webSocketService.on(EVENTS.USER_ONLINE, (data) => {
      const { userId } = data;
      
      setOnlineUsers((prev) => ({
        ...prev,
        [userId]: {
          status: 'online',
          lastSeen: new Date(),
        },
      }));
    });
    
    webSocketService.on(EVENTS.USER_OFFLINE, (data) => {
      const { userId } = data;
      
      setOnlineUsers((prev) => ({
        ...prev,
        [userId]: {
          status: 'offline',
          lastSeen: new Date(),
        },
      }));
    });
    
    webSocketService.on(EVENTS.USER_STATUS, (data) => {
      const { userId, status } = data;
      
      setOnlineUsers((prev) => ({
        ...prev,
        [userId]: {
          status,
          lastSeen: new Date(),
        },
      }));
    });
    
    // Handle message delivery and read receipts
    webSocketService.on(EVENTS.MESSAGE_DELIVERED, (data) => {
      const { messageId, userId, timestamp } = data;
      
      setDeliveredMessages((prev) => {
        const messageDeliveries = prev[messageId] || {};
        
        return {
          ...prev,
          [messageId]: {
            ...messageDeliveries,
            [userId]: new Date(timestamp),
          },
        };
      });
    });
    
    webSocketService.on(EVENTS.MESSAGE_READ, (data) => {
      const { messageId, userId, timestamp } = data;
      
      setReadMessages((prev) => {
        const messageReads = prev[messageId] || {};
        
        return {
          ...prev,
          [messageId]: {
            ...messageReads,
            [userId]: new Date(timestamp),
          },
        };
      });
    });
    
    // Cleanup on unmount
    return () => {
      webSocketService.removeAllListeners();
    };
  }, [isAuthenticated]);
  
  // Clean up typing indicators older than 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      
      setTypingUsers((prev) => {
        let updated = false;
        const newTypingUsers = { ...prev };
        
        Object.keys(newTypingUsers).forEach((chatId) => {
          const chatTypers = newTypingUsers[chatId];
          
          Object.keys(chatTypers).forEach((userId) => {
            const typer = chatTypers[userId];
            const typingTime = now - new Date(typer.timestamp);
            
            // Remove if typing indicator is older than 10 seconds
            if (typingTime > 10000) {
              updated = true;
              delete chatTypers[userId];
            }
          });
          
          // If no one is typing in this chat, remove the chat entry
          if (Object.keys(chatTypers).length === 0) {
            delete newTypingUsers[chatId];
          }
        });
        
        return updated ? newTypingUsers : prev;
      });
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Send typing indicator
  const sendTypingIndicator = useCallback((chatId) => {
    if (!isAuthenticated || !user?.id) return;
    
    webSocketService.sendTypingStart(chatId, user.id);
  }, [isAuthenticated, user]);
  
  // Stop typing indicator
  const stopTypingIndicator = useCallback((chatId) => {
    if (!isAuthenticated || !user?.id) return;
    
    webSocketService.sendTypingStop(chatId, user.id);
  }, [isAuthenticated, user]);
  
  // Update user status
  const updateUserStatus = useCallback((status) => {
    if (!isAuthenticated) return;
    
    webSocketService.updateStatus(status);
  }, [isAuthenticated]);
  
  // Mark message as read
  const markMessageAsRead = useCallback((messageId) => {
    if (!isAuthenticated) return;
    
    webSocketService.markAsRead(messageId);
  }, [isAuthenticated]);
  
  // Check if user is typing in a chat
  const isUserTyping = useCallback((chatId) => {
    const chatTypers = typingUsers[chatId];
    
    if (!chatTypers || Object.keys(chatTypers).length === 0) {
      return false;
    }
    
    // Return array of users who are typing
    return Object.values(chatTypers).map((typer) => typer.name);
  }, [typingUsers]);
  
  // Get user status
  const getUserStatus = useCallback((userId) => {
    const userStatus = onlineUsers[userId];
    
    if (!userStatus) {
      return {
        status: 'offline',
        lastSeen: null,
      };
    }
    
    return userStatus;
  }, [onlineUsers]);
  
  // Get message read status
  const getMessageReadStatus = useCallback((messageId, userId) => {
    // Check if message is read
    const messageReads = readMessages[messageId];
    if (messageReads && messageReads[userId]) {
      return {
        status: 'read',
        timestamp: messageReads[userId],
      };
    }
    
    // Check if message is delivered
    const messageDeliveries = deliveredMessages[messageId];
    if (messageDeliveries && messageDeliveries[userId]) {
      return {
        status: 'delivered',
        timestamp: messageDeliveries[userId],
      };
    }
    
    // Message is sent but not delivered or read
    return {
      status: 'sent',
      timestamp: null,
    };
  }, [readMessages, deliveredMessages]);
  
  // Context value
  const contextValue = {
    typingUsers,
    onlineUsers,
    deliveredMessages,
    readMessages,
    sendTypingIndicator,
    stopTypingIndicator,
    updateUserStatus,
    markMessageAsRead,
    isUserTyping,
    getUserStatus,
    getMessageReadStatus,
  };
  
  return (
    <RealTimeContext.Provider value={contextValue}>
      {children}
    </RealTimeContext.Provider>
  );
};

/**
 * Custom hook to use real-time context
 * @returns {object} Real-time context value
 */
export const useRealTime = () => {
  const context = useContext(RealTimeContext);
  
  if (!context) {
    throw new Error('useRealTime must be used within a RealTimeProvider');
  }
  
  return context;
};

export default RealTimeContext;