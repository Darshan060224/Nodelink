/**
 * Redux Hooks
 * Typed hooks for Redux store usage
 */

import { useDispatch, useSelector } from 'react-redux';

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;

// Custom hooks for common state selections
export const useAuth = () => {
  return useAppSelector((state) => ({
    user: state.auth.user,
    isAuthenticated: state.auth.isAuthenticated,
    isLoading: state.auth.isLoading,
    error: state.auth.error,
    accessToken: state.auth.accessToken,
  }));
};

export const useCurrentUser = () => {
  return useAppSelector((state) => state.auth.user);
};

export const useIsAuthenticated = () => {
  return useAppSelector((state) => state.auth.isAuthenticated);
};

export const useChats = () => {
  return useAppSelector((state) => ({
    chats: state.chat.chats,
    currentChatId: state.chat.currentChatId,
    isLoading: state.chat.isLoading,
    error: state.chat.error,
  }));
};

export const useCurrentChat = () => {
  const currentChatId = useAppSelector((state) => state.chat.currentChatId);
  return useAppSelector((state) => 
    state.chat.chats.find(chat => chat.id === currentChatId)
  );
};

export const useMessages = (chatId) => {
  return useAppSelector((state) => ({
    messages: state.chat.messages[chatId]?.messages || [],
    loading: state.chat.messages[chatId]?.loading || false,
    hasMore: state.chat.messages[chatId]?.hasMore || false,
  }));
};

export const useTypingUsers = (chatId) => {
  return useAppSelector((state) => state.chat.typingUsers[chatId] || []);
};

export const useOnlineUsers = () => {
  return useAppSelector((state) => state.chat.onlineUsers);
};

export const useSettings = () => {
  return useAppSelector((state) => ({
    theme: state.settings.theme,
    accentColor: state.settings.accentColor,
    notifications: state.settings.notifications,
    privacy: state.settings.privacy,
    chat: state.settings.chat,
    accessibility: state.settings.accessibility,
    security: state.settings.security,
    isLoading: state.settings.isLoading,
    error: state.settings.error,
  }));
};

export const useTheme = () => {
  return useAppSelector((state) => ({
    theme: state.settings.theme,
    accentColor: state.settings.accentColor,
  }));
};

export const useNotificationSettings = () => {
  return useAppSelector((state) => state.settings.notifications);
};

export const usePrivacySettings = () => {
  return useAppSelector((state) => state.settings.privacy);
};

export const useAccessibilitySettings = () => {
  return useAppSelector((state) => state.settings.accessibility);
};

export const useUI = () => {
  return useAppSelector((state) => ({
    activeTab: state.ui.activeTab,
    isAppLoading: state.ui.isAppLoading,
    isRefreshing: state.ui.isRefreshing,
    keyboardVisible: state.ui.keyboardVisible,
    keyboardHeight: state.ui.keyboardHeight,
    isConnected: state.ui.isConnected,
    connectionType: state.ui.connectionType,
    appState: state.ui.appState,
    toasts: state.ui.toasts,
    alerts: state.ui.alerts,
  }));
};

export const useChatUI = () => {
  return useAppSelector((state) => state.ui.chatUI);
};

export const useSearch = () => {
  return useAppSelector((state) => state.ui.search);
};

export const useKeyboard = () => {
  return useAppSelector((state) => ({
    visible: state.ui.keyboardVisible,
    height: state.ui.keyboardHeight,
  }));
};

export const useNetworkState = () => {
  return useAppSelector((state) => ({
    isConnected: state.ui.isConnected,
    type: state.ui.connectionType,
  }));
};

export const useContacts = () => {
  return useAppSelector((state) => ({
    contacts: state.contacts.contacts,
    friendSuggestions: state.contacts.friendSuggestions,
    searchResults: state.contacts.searchResults,
    searchQuery: state.contacts.searchQuery,
    isLoading: state.contacts.isLoading,
    isSearching: state.contacts.isSearching,
    isSyncing: state.contacts.isSyncing,
    error: state.contacts.error,
    permissionGranted: state.contacts.permissionGranted,
    filters: state.contacts.filters,
  }));
};

export const useFriendSuggestions = () => {
  return useAppSelector((state) => state.contacts.friendSuggestions);
};

export const useContactsPermission = () => {
  return useAppSelector((state) => state.contacts.permissionGranted);
};

// Performance hooks
export const usePerformance = () => {
  return useAppSelector((state) => state.ui.performance);
};

// Modal and navigation hooks
export const useModalStack = () => {
  return useAppSelector((state) => state.ui.modalStack);
};

export const useDrawer = () => {
  return useAppSelector((state) => state.ui.drawer);
};

export const useBottomSheet = () => {
  return useAppSelector((state) => state.ui.bottomSheet);
};

// Computed selectors hooks
export const useUnreadChatsCount = () => {
  return useAppSelector((state) => 
    state.chat.chats.reduce((count, chat) => count + (chat.unreadCount || 0), 0)
  );
};

export const useFilteredChats = () => {
  const { chats, filters } = useAppSelector((state) => ({
    chats: state.chat.chats,
    filters: state.chat.filters,
  }));

  return chats.filter(chat => {
    if (filters.unreadOnly && !chat.unreadCount) return false;
    if (filters.favoriteOnly && !chat.isFavorite) return false;
    return true;
  });
};

export const useIsUserOnline = (userId) => {
  const onlineUsers = useAppSelector((state) => state.chat.onlineUsers);
  return onlineUsers.has(userId);
};

export const useMessageReactions = (messageId) => {
  return useAppSelector((state) => state.chat.messageReactions[messageId] || {});
};

export const useDraftMessage = (chatId) => {
  return useAppSelector((state) => state.chat.draftMessages[chatId] || '');
};

// Error selectors
export const useErrors = () => {
  return useAppSelector((state) => ({
    authError: state.auth.error,
    chatError: state.chat.error,
    settingsError: state.settings.error,
    contactsError: state.contacts.error,
  }));
};

// Loading states
export const useLoadingStates = () => {
  return useAppSelector((state) => ({
    authLoading: state.auth.isLoading,
    chatLoading: state.chat.isLoading,
    settingsLoading: state.settings.isLoading,
    contactsLoading: state.contacts.isLoading,
    appLoading: state.ui.isAppLoading,
    refreshing: state.ui.isRefreshing,
  }));
};

export default {
  useAppDispatch,
  useAppSelector,
  useAuth,
  useCurrentUser,
  useIsAuthenticated,
  useChats,
  useCurrentChat,
  useMessages,
  useTypingUsers,
  useOnlineUsers,
  useSettings,
  useTheme,
  useNotificationSettings,
  usePrivacySettings,
  useAccessibilitySettings,
  useUI,
  useChatUI,
  useSearch,
  useKeyboard,
  useNetworkState,
  useContacts,
  useFriendSuggestions,
  useContactsPermission,
  usePerformance,
  useModalStack,
  useDrawer,
  useBottomSheet,
  useUnreadChatsCount,
  useFilteredChats,
  useIsUserOnline,
  useMessageReactions,
  useDraftMessage,
  useErrors,
  useLoadingStates,
};