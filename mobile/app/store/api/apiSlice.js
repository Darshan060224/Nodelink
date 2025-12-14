/**
 * API Slice with RTK Query
 * Provides data fetching and caching capabilities
 */

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import config from '../../config';

const baseQuery = fetchBaseQuery({
  baseUrl: config.API_BASE,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.accessToken;
    
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    
    headers.set('content-type', 'application/json');
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);
  
  if (result.error && result.error.status === 401) {
    // Try to refresh token
    const refreshResult = await baseQuery(
      {
        url: '/auth/refresh',
        method: 'POST',
        body: {
          refreshToken: api.getState().auth.refreshToken,
        },
      },
      api,
      extraOptions
    );
    
    if (refreshResult.data) {
      // Update token in store
      api.dispatch(authSlice.actions.updateTokens(refreshResult.data));
      
      // Retry original request
      result = await baseQuery(args, api, extraOptions);
    } else {
      // Refresh failed, logout user
      api.dispatch(authSlice.actions.logout());
    }
  }
  
  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'User',
    'Chat',
    'Message',
    'Contact',
    'Notification',
    'Settings',
  ],
  endpoints: (builder) => ({
    // Auth endpoints
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['User'],
    }),
    
    register: builder.mutation({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
    }),
    
    refreshToken: builder.mutation({
      query: (refreshToken) => ({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken },
      }),
    }),
    
    logout: builder.mutation({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['User', 'Chat', 'Message'],
    }),
    
    // User endpoints
    getProfile: builder.query({
      query: () => '/users/profile',
      providesTags: ['User'],
    }),
    
    updateProfile: builder.mutation({
      query: (updates) => ({
        url: '/users/profile',
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: ['User'],
    }),
    
    uploadAvatar: builder.mutation({
      query: (formData) => ({
        url: '/users/avatar',
        method: 'POST',
        body: formData,
        formData: true,
      }),
      invalidatesTags: ['User'],
    }),
    
    searchUsers: builder.query({
      query: (query) => `/users/search?q=${encodeURIComponent(query)}`,
      providesTags: ['User'],
    }),
    
    // Chat endpoints
    getChats: builder.query({
      query: () => '/chats',
      providesTags: ['Chat'],
    }),
    
    getChat: builder.query({
      query: (chatId) => `/chats/${chatId}`,
      providesTags: (result, error, chatId) => [{ type: 'Chat', id: chatId }],
    }),
    
    createChat: builder.mutation({
      query: (chatData) => ({
        url: '/chats',
        method: 'POST',
        body: chatData,
      }),
      invalidatesTags: ['Chat'],
    }),
    
    updateChat: builder.mutation({
      query: ({ chatId, ...updates }) => ({
        url: `/chats/${chatId}`,
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: (result, error, { chatId }) => [
        { type: 'Chat', id: chatId },
        'Chat',
      ],
    }),
    
    deleteChat: builder.mutation({
      query: (chatId) => ({
        url: `/chats/${chatId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Chat'],
    }),
    
    // Message endpoints
    getMessages: builder.query({
      query: ({ chatId, page = 1, limit = 50 }) =>
        `/chats/${chatId}/messages?page=${page}&limit=${limit}`,
      providesTags: (result, error, { chatId }) => [
        { type: 'Message', id: `${chatId}-LIST` },
      ],
    }),
    
    sendMessage: builder.mutation({
      query: ({ chatId, ...message }) => ({
        url: `/chats/${chatId}/messages`,
        method: 'POST',
        body: message,
      }),
      invalidatesTags: (result, error, { chatId }) => [
        { type: 'Message', id: `${chatId}-LIST` },
        { type: 'Chat', id: chatId },
      ],
    }),
    
    editMessage: builder.mutation({
      query: ({ chatId, messageId, ...updates }) => ({
        url: `/chats/${chatId}/messages/${messageId}`,
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: (result, error, { chatId, messageId }) => [
        { type: 'Message', id: messageId },
        { type: 'Message', id: `${chatId}-LIST` },
      ],
    }),
    
    deleteMessage: builder.mutation({
      query: ({ chatId, messageId }) => ({
        url: `/chats/${chatId}/messages/${messageId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { chatId }) => [
        { type: 'Message', id: `${chatId}-LIST` },
      ],
    }),
    
    reactToMessage: builder.mutation({
      query: ({ chatId, messageId, emoji }) => ({
        url: `/chats/${chatId}/messages/${messageId}/reactions`,
        method: 'POST',
        body: { emoji },
      }),
      invalidatesTags: (result, error, { messageId }) => [
        { type: 'Message', id: messageId },
      ],
    }),
    
    // File upload endpoints
    uploadFile: builder.mutation({
      query: (formData) => ({
        url: '/files/upload',
        method: 'POST',
        body: formData,
        formData: true,
      }),
    }),
    
    uploadImage: builder.mutation({
      query: (formData) => ({
        url: '/files/upload/image',
        method: 'POST',
        body: formData,
        formData: true,
      }),
    }),
    
    uploadVideo: builder.mutation({
      query: (formData) => ({
        url: '/files/upload/video',
        method: 'POST',
        body: formData,
        formData: true,
      }),
    }),
    
    uploadAudio: builder.mutation({
      query: (formData) => ({
        url: '/files/upload/audio',
        method: 'POST',
        body: formData,
        formData: true,
      }),
    }),
    
    // Contact endpoints
    uploadContacts: builder.mutation({
      query: (contacts) => ({
        url: '/contacts/upload',
        method: 'POST',
        body: { contacts },
      }),
      providesTags: ['Contact'],
    }),
    
    getFriendSuggestions: builder.query({
      query: () => '/contacts/suggestions',
      providesTags: ['Contact'],
    }),
    
    sendFriendRequest: builder.mutation({
      query: (userId) => ({
        url: `/contacts/friend-request/${userId}`,
        method: 'POST',
      }),
      invalidatesTags: ['Contact'],
    }),
    
    acceptFriendRequest: builder.mutation({
      query: (requestId) => ({
        url: `/contacts/friend-request/${requestId}/accept`,
        method: 'POST',
      }),
      invalidatesTags: ['Contact', 'Chat'],
    }),
    
    rejectFriendRequest: builder.mutation({
      query: (requestId) => ({
        url: `/contacts/friend-request/${requestId}/reject`,
        method: 'POST',
      }),
      invalidatesTags: ['Contact'],
    }),
    
    // Notification endpoints
    getNotifications: builder.query({
      query: () => '/notifications',
      providesTags: ['Notification'],
    }),
    
    markNotificationAsRead: builder.mutation({
      query: (notificationId) => ({
        url: `/notifications/${notificationId}/read`,
        method: 'POST',
      }),
      invalidatesTags: ['Notification'],
    }),
    
    updateNotificationSettings: builder.mutation({
      query: (settings) => ({
        url: '/notifications/settings',
        method: 'PUT',
        body: settings,
      }),
      invalidatesTags: ['Settings'],
    }),
    
    // Settings endpoints
    getSettings: builder.query({
      query: () => '/settings',
      providesTags: ['Settings'],
    }),
    
    updateSettings: builder.mutation({
      query: (settings) => ({
        url: '/settings',
        method: 'PUT',
        body: settings,
      }),
      invalidatesTags: ['Settings'],
    }),
    
    // Analytics endpoints
    trackEvent: builder.mutation({
      query: (event) => ({
        url: '/analytics/track',
        method: 'POST',
        body: event,
      }),
    }),
    
    // Health check
    healthCheck: builder.query({
      query: () => '/health',
    }),
  }),
});

// Export hooks for usage in functional components
export const {
  // Auth hooks
  useLoginMutation,
  useRegisterMutation,
  useRefreshTokenMutation,
  useLogoutMutation,
  
  // User hooks
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUploadAvatarMutation,
  useSearchUsersQuery,
  
  // Chat hooks
  useGetChatsQuery,
  useGetChatQuery,
  useCreateChatMutation,
  useUpdateChatMutation,
  useDeleteChatMutation,
  
  // Message hooks
  useGetMessagesQuery,
  useSendMessageMutation,
  useEditMessageMutation,
  useDeleteMessageMutation,
  useReactToMessageMutation,
  
  // File upload hooks
  useUploadFileMutation,
  useUploadImageMutation,
  useUploadVideoMutation,
  useUploadAudioMutation,
  
  // Contact hooks
  useUploadContactsMutation,
  useGetFriendSuggestionsQuery,
  useSendFriendRequestMutation,
  useAcceptFriendRequestMutation,
  useRejectFriendRequestMutation,
  
  // Notification hooks
  useGetNotificationsQuery,
  useMarkNotificationAsReadMutation,
  useUpdateNotificationSettingsMutation,
  
  // Settings hooks
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  
  // Analytics hooks
  useTrackEventMutation,
  
  // Health check
  useHealthCheckQuery,
} = apiSlice;

export default apiSlice.reducer;