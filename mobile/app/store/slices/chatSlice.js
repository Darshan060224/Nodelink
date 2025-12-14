/**
 * Chat Slice
 * Manages chat state including messages, typing indicators, and chat rooms
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import hapticFeedback from '../../utils/haptic-feedback';

// Async thunks for chat operations
export const fetchChats = createAsyncThunk(
  'chat/fetchChats',
  async (_, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();
      
      const response = await fetch('/api/chats', {
        headers: {
          'Authorization': `Bearer ${auth.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch chats');
      }

      const data = await response.json();
      return data.chats;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async ({ chatId, page = 1, limit = 50 }, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();
      
      const response = await fetch(`/api/chats/${chatId}/messages?page=${page}&limit=${limit}`, {
        headers: {
          'Authorization': `Bearer ${auth.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }

      const data = await response.json();
      return { chatId, messages: data.messages, hasMore: data.hasMore };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ chatId, message }, { rejectWithValue, getState }) => {
    try {
      await hapticFeedback.onMessageSent();
      
      const { auth } = getState();
      
      const response = await fetch(`/api/chats/${chatId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${auth.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });

      if (!response.ok) {
        await hapticFeedback.onMessageFailed();
        throw new Error('Failed to send message');
      }

      const data = await response.json();
      return { chatId, message: data.message };
    } catch (error) {
      await hapticFeedback.onMessageFailed();
      return rejectWithValue(error.message);
    }
  }
);

export const createChat = createAsyncThunk(
  'chat/createChat',
  async (chatData, { rejectWithValue, getState }) => {
    try {
      await hapticFeedback.light();
      
      const { auth } = getState();
      
      const response = await fetch('/api/chats', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${auth.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(chatData),
      });

      if (!response.ok) {
        throw new Error('Failed to create chat');
      }

      const data = await response.json();
      await hapticFeedback.success();
      return data.chat;
    } catch (error) {
      await hapticFeedback.error();
      return rejectWithValue(error.message);
    }
  }
);

export const deleteMessage = createAsyncThunk(
  'chat/deleteMessage',
  async ({ chatId, messageId }, { rejectWithValue, getState }) => {
    try {
      await hapticFeedback.onDeleteAction();
      
      const { auth } = getState();
      
      const response = await fetch(`/api/chats/${chatId}/messages/${messageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${auth.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete message');
      }

      await hapticFeedback.success();
      return { chatId, messageId };
    } catch (error) {
      await hapticFeedback.error();
      return rejectWithValue(error.message);
    }
  }
);

export const editMessage = createAsyncThunk(
  'chat/editMessage',
  async ({ chatId, messageId, newText }, { rejectWithValue, getState }) => {
    try {
      await hapticFeedback.light();
      
      const { auth } = getState();
      
      const response = await fetch(`/api/chats/${chatId}/messages/${messageId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${auth.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: newText }),
      });

      if (!response.ok) {
        throw new Error('Failed to edit message');
      }

      const data = await response.json();
      await hapticFeedback.success();
      return { chatId, message: data.message };
    } catch (error) {
      await hapticFeedback.error();
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  chats: [],
  messages: {}, // { chatId: { messages: [], hasMore: boolean, loading: boolean } }
  currentChatId: null,
  isLoading: false,
  error: null,
  typingUsers: {}, // { chatId: [userId1, userId2] }
  onlineUsers: new Set(),
  messageReactions: {}, // { messageId: { emoji: count } }
  draftMessages: {}, // { chatId: draftText }
  searchResults: {
    messages: [],
    isSearching: false,
    query: '',
  },
  filters: {
    unreadOnly: false,
    favoriteOnly: false,
  },
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setCurrentChat: (state, action) => {
      state.currentChatId = action.payload;
    },
    
    addMessage: (state, action) => {
      const { chatId, message } = action.payload;
      
      if (!state.messages[chatId]) {
        state.messages[chatId] = { messages: [], hasMore: true, loading: false };
      }
      
      state.messages[chatId].messages.push(message);
      
      // Update chat's last message
      const chat = state.chats.find(c => c.id === chatId);
      if (chat) {
        chat.lastMessage = message;
        chat.lastMessageTime = message.timestamp;
        if (message.senderId !== state.currentUserId) {
          chat.unreadCount = (chat.unreadCount || 0) + 1;
        }
      }
    },
    
    updateMessage: (state, action) => {
      const { chatId, message } = action.payload;
      
      if (state.messages[chatId]) {
        const index = state.messages[chatId].messages.findIndex(m => m.id === message.id);
        if (index !== -1) {
          state.messages[chatId].messages[index] = message;
        }
      }
    },
    
    removeMessage: (state, action) => {
      const { chatId, messageId } = action.payload;
      
      if (state.messages[chatId]) {
        state.messages[chatId].messages = state.messages[chatId].messages.filter(
          m => m.id !== messageId
        );
      }
    },
    
    setTypingUsers: (state, action) => {
      const { chatId, users } = action.payload;
      state.typingUsers[chatId] = users;
    },
    
    addTypingUser: (state, action) => {
      const { chatId, userId } = action.payload;
      
      if (!state.typingUsers[chatId]) {
        state.typingUsers[chatId] = [];
      }
      
      if (!state.typingUsers[chatId].includes(userId)) {
        state.typingUsers[chatId].push(userId);
      }
    },
    
    removeTypingUser: (state, action) => {
      const { chatId, userId } = action.payload;
      
      if (state.typingUsers[chatId]) {
        state.typingUsers[chatId] = state.typingUsers[chatId].filter(id => id !== userId);
      }
    },
    
    setOnlineUsers: (state, action) => {
      state.onlineUsers = new Set(action.payload);
    },
    
    addOnlineUser: (state, action) => {
      state.onlineUsers.add(action.payload);
    },
    
    removeOnlineUser: (state, action) => {
      state.onlineUsers.delete(action.payload);
    },
    
    addReaction: (state, action) => {
      const { messageId, emoji, userId } = action.payload;
      
      if (!state.messageReactions[messageId]) {
        state.messageReactions[messageId] = {};
      }
      
      if (!state.messageReactions[messageId][emoji]) {
        state.messageReactions[messageId][emoji] = { count: 0, users: [] };
      }
      
      if (!state.messageReactions[messageId][emoji].users.includes(userId)) {
        state.messageReactions[messageId][emoji].count++;
        state.messageReactions[messageId][emoji].users.push(userId);
      }
    },
    
    removeReaction: (state, action) => {
      const { messageId, emoji, userId } = action.payload;
      
      if (state.messageReactions[messageId]?.[emoji]) {
        const reaction = state.messageReactions[messageId][emoji];
        const userIndex = reaction.users.indexOf(userId);
        
        if (userIndex !== -1) {
          reaction.count--;
          reaction.users.splice(userIndex, 1);
          
          if (reaction.count === 0) {
            delete state.messageReactions[messageId][emoji];
          }
        }
      }
    },
    
    setDraftMessage: (state, action) => {
      const { chatId, text } = action.payload;
      
      if (text) {
        state.draftMessages[chatId] = text;
      } else {
        delete state.draftMessages[chatId];
      }
    },
    
    markChatAsRead: (state, action) => {
      const chatId = action.payload;
      const chat = state.chats.find(c => c.id === chatId);
      
      if (chat) {
        chat.unreadCount = 0;
      }
    },
    
    setSearchResults: (state, action) => {
      state.searchResults = { ...state.searchResults, ...action.payload };
    },
    
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    resetChat: (state) => {
      return { ...initialState };
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Fetch chats
      .addCase(fetchChats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.chats = action.payload;
      })
      .addCase(fetchChats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Fetch messages
      .addCase(fetchMessages.pending, (state, action) => {
        const chatId = action.meta.arg.chatId;
        
        if (!state.messages[chatId]) {
          state.messages[chatId] = { messages: [], hasMore: true, loading: false };
        }
        
        state.messages[chatId].loading = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        const { chatId, messages, hasMore } = action.payload;
        const page = action.meta.arg.page;
        
        if (!state.messages[chatId]) {
          state.messages[chatId] = { messages: [], hasMore: true, loading: false };
        }
        
        if (page === 1) {
          state.messages[chatId].messages = messages;
        } else {
          state.messages[chatId].messages = [...messages, ...state.messages[chatId].messages];
        }
        
        state.messages[chatId].hasMore = hasMore;
        state.messages[chatId].loading = false;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        const chatId = action.meta.arg.chatId;
        
        if (state.messages[chatId]) {
          state.messages[chatId].loading = false;
        }
        
        state.error = action.payload;
      })
      
      // Send message
      .addCase(sendMessage.fulfilled, (state, action) => {
        // Message will be added via WebSocket events
      })
      
      // Create chat
      .addCase(createChat.fulfilled, (state, action) => {
        state.chats.unshift(action.payload);
      })
      
      // Delete message
      .addCase(deleteMessage.fulfilled, (state, action) => {
        const { chatId, messageId } = action.payload;
        
        if (state.messages[chatId]) {
          state.messages[chatId].messages = state.messages[chatId].messages.filter(
            m => m.id !== messageId
          );
        }
      })
      
      // Edit message
      .addCase(editMessage.fulfilled, (state, action) => {
        const { chatId, message } = action.payload;
        
        if (state.messages[chatId]) {
          const index = state.messages[chatId].messages.findIndex(m => m.id === message.id);
          if (index !== -1) {
            state.messages[chatId].messages[index] = message;
          }
        }
      });
  },
});

export const {
  setCurrentChat,
  addMessage,
  updateMessage,
  removeMessage,
  setTypingUsers,
  addTypingUser,
  removeTypingUser,
  setOnlineUsers,
  addOnlineUser,
  removeOnlineUser,
  addReaction,
  removeReaction,
  setDraftMessage,
  markChatAsRead,
  setSearchResults,
  setFilters,
  clearError,
  resetChat,
} = chatSlice.actions;

// Selectors
export const selectChats = (state) => state.chat.chats;
export const selectCurrentChatId = (state) => state.chat.currentChatId;
export const selectMessages = (chatId) => (state) => state.chat.messages[chatId]?.messages || [];
export const selectChatLoading = (chatId) => (state) => state.chat.messages[chatId]?.loading || false;
export const selectHasMoreMessages = (chatId) => (state) => state.chat.messages[chatId]?.hasMore || false;
export const selectTypingUsers = (chatId) => (state) => state.chat.typingUsers[chatId] || [];
export const selectOnlineUsers = (state) => state.chat.onlineUsers;
export const selectMessageReactions = (messageId) => (state) => state.chat.messageReactions[messageId] || {};
export const selectDraftMessage = (chatId) => (state) => state.chat.draftMessages[chatId] || '';
export const selectChatError = (state) => state.chat.error;
export const selectSearchResults = (state) => state.chat.searchResults;
export const selectFilters = (state) => state.chat.filters;

export default chatSlice.reducer;