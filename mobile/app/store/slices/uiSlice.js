/**
 * UI Slice
 * Manages UI state and user interface interactions
 */

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Navigation state
  activeTab: 'chats',
  modalStack: [],
  
  // Loading states
  isAppLoading: true,
  isRefreshing: false,
  
  // Keyboard state
  keyboardVisible: false,
  keyboardHeight: 0,
  
  // Network state
  isConnected: true,
  connectionType: 'wifi',
  
  // App state
  appState: 'active', // 'active', 'background', 'inactive'
  
  // UI elements
  toasts: [],
  alerts: [],
  
  // Chat UI state
  chatUI: {
    showEmojiPicker: false,
    showAttachmentMenu: false,
    recordingVoiceMessage: false,
    selectedMessages: [],
    replyingTo: null,
    editing: null,
  },
  
  // Search state
  search: {
    query: '',
    isActive: false,
    results: [],
    filters: [],
  },
  
  // Drawer state
  drawer: {
    isOpen: false,
    swipeEnabled: true,
  },
  
  // Bottom sheet state
  bottomSheet: {
    isOpen: false,
    content: null,
    height: 'auto',
  },
  
  // Orientation
  orientation: 'portrait',
  
  // Safe area
  safeArea: {
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  
  // Performance
  performance: {
    fps: 60,
    memoryUsage: 0,
    bundleSize: 0,
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    
    pushModal: (state, action) => {
      state.modalStack.push(action.payload);
    },
    
    popModal: (state) => {
      state.modalStack.pop();
    },
    
    clearModalStack: (state) => {
      state.modalStack = [];
    },
    
    setAppLoading: (state, action) => {
      state.isAppLoading = action.payload;
    },
    
    setRefreshing: (state, action) => {
      state.isRefreshing = action.payload;
    },
    
    setKeyboardState: (state, action) => {
      state.keyboardVisible = action.payload.visible;
      state.keyboardHeight = action.payload.height || 0;
    },
    
    setNetworkState: (state, action) => {
      state.isConnected = action.payload.isConnected;
      state.connectionType = action.payload.type;
    },
    
    setAppState: (state, action) => {
      state.appState = action.payload;
    },
    
    addToast: (state, action) => {
      const toast = {
        id: Date.now(),
        ...action.payload,
      };
      state.toasts.push(toast);
    },
    
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter(toast => toast.id !== action.payload);
    },
    
    clearToasts: (state) => {
      state.toasts = [];
    },
    
    addAlert: (state, action) => {
      const alert = {
        id: Date.now(),
        ...action.payload,
      };
      state.alerts.push(alert);
    },
    
    removeAlert: (state, action) => {
      state.alerts = state.alerts.filter(alert => alert.id !== action.payload);
    },
    
    clearAlerts: (state) => {
      state.alerts = [];
    },
    
    updateChatUI: (state, action) => {
      state.chatUI = { ...state.chatUI, ...action.payload };
    },
    
    toggleEmojiPicker: (state) => {
      state.chatUI.showEmojiPicker = !state.chatUI.showEmojiPicker;
      if (state.chatUI.showEmojiPicker) {
        state.chatUI.showAttachmentMenu = false;
      }
    },
    
    toggleAttachmentMenu: (state) => {
      state.chatUI.showAttachmentMenu = !state.chatUI.showAttachmentMenu;
      if (state.chatUI.showAttachmentMenu) {
        state.chatUI.showEmojiPicker = false;
      }
    },
    
    setVoiceRecording: (state, action) => {
      state.chatUI.recordingVoiceMessage = action.payload;
    },
    
    setSelectedMessages: (state, action) => {
      state.chatUI.selectedMessages = action.payload;
    },
    
    addSelectedMessage: (state, action) => {
      if (!state.chatUI.selectedMessages.includes(action.payload)) {
        state.chatUI.selectedMessages.push(action.payload);
      }
    },
    
    removeSelectedMessage: (state, action) => {
      state.chatUI.selectedMessages = state.chatUI.selectedMessages.filter(
        id => id !== action.payload
      );
    },
    
    clearSelectedMessages: (state) => {
      state.chatUI.selectedMessages = [];
    },
    
    setReplyingTo: (state, action) => {
      state.chatUI.replyingTo = action.payload;
    },
    
    setEditing: (state, action) => {
      state.chatUI.editing = action.payload;
    },
    
    updateSearch: (state, action) => {
      state.search = { ...state.search, ...action.payload };
    },
    
    setSearchActive: (state, action) => {
      state.search.isActive = action.payload;
      if (!action.payload) {
        state.search.query = '';
        state.search.results = [];
      }
    },
    
    setSearchQuery: (state, action) => {
      state.search.query = action.payload;
    },
    
    setSearchResults: (state, action) => {
      state.search.results = action.payload;
    },
    
    updateDrawer: (state, action) => {
      state.drawer = { ...state.drawer, ...action.payload };
    },
    
    toggleDrawer: (state) => {
      state.drawer.isOpen = !state.drawer.isOpen;
    },
    
    updateBottomSheet: (state, action) => {
      state.bottomSheet = { ...state.bottomSheet, ...action.payload };
    },
    
    openBottomSheet: (state, action) => {
      state.bottomSheet = {
        isOpen: true,
        content: action.payload.content,
        height: action.payload.height || 'auto',
      };
    },
    
    closeBottomSheet: (state) => {
      state.bottomSheet = {
        isOpen: false,
        content: null,
        height: 'auto',
      };
    },
    
    setOrientation: (state, action) => {
      state.orientation = action.payload;
    },
    
    setSafeArea: (state, action) => {
      state.safeArea = action.payload;
    },
    
    updatePerformance: (state, action) => {
      state.performance = { ...state.performance, ...action.payload };
    },
    
    resetChatUI: (state) => {
      state.chatUI = {
        showEmojiPicker: false,
        showAttachmentMenu: false,
        recordingVoiceMessage: false,
        selectedMessages: [],
        replyingTo: null,
        editing: null,
      };
    },
    
    resetUI: (state) => {
      return { ...initialState, safeArea: state.safeArea };
    },
  },
});

export const {
  setActiveTab,
  pushModal,
  popModal,
  clearModalStack,
  setAppLoading,
  setRefreshing,
  setKeyboardState,
  setNetworkState,
  setAppState,
  addToast,
  removeToast,
  clearToasts,
  addAlert,
  removeAlert,
  clearAlerts,
  updateChatUI,
  toggleEmojiPicker,
  toggleAttachmentMenu,
  setVoiceRecording,
  setSelectedMessages,
  addSelectedMessage,
  removeSelectedMessage,
  clearSelectedMessages,
  setReplyingTo,
  setEditing,
  updateSearch,
  setSearchActive,
  setSearchQuery,
  setSearchResults,
  updateDrawer,
  toggleDrawer,
  updateBottomSheet,
  openBottomSheet,
  closeBottomSheet,
  setOrientation,
  setSafeArea,
  updatePerformance,
  resetChatUI,
  resetUI,
} = uiSlice.actions;

// Selectors
export const selectActiveTab = (state) => state.ui.activeTab;
export const selectModalStack = (state) => state.ui.modalStack;
export const selectIsAppLoading = (state) => state.ui.isAppLoading;
export const selectIsRefreshing = (state) => state.ui.isRefreshing;
export const selectKeyboardState = (state) => ({
  visible: state.ui.keyboardVisible,
  height: state.ui.keyboardHeight,
});
export const selectNetworkState = (state) => ({
  isConnected: state.ui.isConnected,
  type: state.ui.connectionType,
});
export const selectAppState = (state) => state.ui.appState;
export const selectToasts = (state) => state.ui.toasts;
export const selectAlerts = (state) => state.ui.alerts;
export const selectChatUI = (state) => state.ui.chatUI;
export const selectSearch = (state) => state.ui.search;
export const selectDrawer = (state) => state.ui.drawer;
export const selectBottomSheet = (state) => state.ui.bottomSheet;
export const selectOrientation = (state) => state.ui.orientation;
export const selectSafeArea = (state) => state.ui.safeArea;
export const selectPerformance = (state) => state.ui.performance;

export default uiSlice.reducer;