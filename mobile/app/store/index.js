/**
 * Redux Store Configuration
 * Centralized state management with Redux Toolkit
 */

import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authSlice from './slices/authSlice';
import chatSlice from './slices/chatSlice';
import settingsSlice from './slices/settingsSlice';
import uiSlice from './slices/uiSlice';
import contactsSlice from './slices/contactsSlice';
import { apiSlice } from './api/apiSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    chat: chatSlice,
    settings: settingsSlice,
    ui: uiSlice,
    contacts: contactsSlice,
    api: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        ignoredPaths: ['api.queries', 'api.mutations'],
      },
    }).concat(apiSlice.middleware),
  devTools: __DEV__,
});

// Enable listener behavior for RTK Query
setupListeners(store.dispatch);

export default store;