/**
 * Settings Slice
 * Manages app settings and preferences
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import hapticFeedback from '../../utils/haptic-feedback';

// Async thunks for settings
export const loadSettings = createAsyncThunk(
  'settings/loadSettings',
  async (_, { rejectWithValue }) => {
    try {
      const settings = await AsyncStorage.getItem('userSettings');
      return settings ? JSON.parse(settings) : null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const saveSettings = createAsyncThunk(
  'settings/saveSettings',
  async (settings, { rejectWithValue }) => {
    try {
      await hapticFeedback.onSettingsChange();
      await AsyncStorage.setItem('userSettings', JSON.stringify(settings));
      return settings;
    } catch (error) {
      await hapticFeedback.error();
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  // Theme settings
  theme: 'system', // 'light', 'dark', 'system'
  accentColor: '#007AFF',
  
  // Notification settings
  notifications: {
    enabled: true,
    sound: true,
    vibration: true,
    badge: true,
    preview: true,
    inAppSounds: true,
    customSounds: {},
  },
  
  // Privacy settings
  privacy: {
    readReceipts: true,
    lastSeen: true,
    profilePhoto: 'everyone', // 'everyone', 'contacts', 'nobody'
    status: 'everyone',
    groups: 'everyone',
    calls: 'everyone',
  },
  
  // Chat settings
  chat: {
    fontSize: 'medium', // 'small', 'medium', 'large'
    bubbleStyle: 'rounded', // 'rounded', 'square'
    wallpaper: null,
    enterToSend: false,
    typing: true,
    mediaAutoDownload: {
      photos: 'wifi',
      videos: 'never',
      documents: 'never',
    },
  },
  
  // Language and region
  language: 'en',
  region: 'US',
  
  // Accessibility
  accessibility: {
    reduceMotion: false,
    highContrast: false,
    largeText: false,
    hapticFeedback: true,
  },
  
  // Security
  security: {
    biometric: false,
    twoFactor: false,
    autoLock: 'never', // 'immediate', '1min', '5min', '15min', 'never'
    screenSecurity: false, // Prevent screenshots
  },
  
  // Storage
  storage: {
    cacheSize: '100MB',
    autoDeleteMedia: 'never',
    backupEnabled: false,
    backupFrequency: 'daily',
  },
  
  // Developer settings (only in dev mode)
  developer: {
    debugMode: __DEV__,
    showPerformanceStats: false,
    mockData: false,
  },
  
  isLoading: false,
  error: null,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updateTheme: (state, action) => {
      state.theme = action.payload;
    },
    
    updateAccentColor: (state, action) => {
      state.accentColor = action.payload;
    },
    
    updateNotificationSettings: (state, action) => {
      state.notifications = { ...state.notifications, ...action.payload };
    },
    
    updatePrivacySettings: (state, action) => {
      state.privacy = { ...state.privacy, ...action.payload };
    },
    
    updateChatSettings: (state, action) => {
      state.chat = { ...state.chat, ...action.payload };
    },
    
    updateLanguage: (state, action) => {
      state.language = action.payload;
    },
    
    updateRegion: (state, action) => {
      state.region = action.payload;
    },
    
    updateAccessibilitySettings: (state, action) => {
      state.accessibility = { ...state.accessibility, ...action.payload };
    },
    
    updateSecuritySettings: (state, action) => {
      state.security = { ...state.security, ...action.payload };
    },
    
    updateStorageSettings: (state, action) => {
      state.storage = { ...state.storage, ...action.payload };
    },
    
    updateDeveloperSettings: (state, action) => {
      if (__DEV__) {
        state.developer = { ...state.developer, ...action.payload };
      }
    },
    
    toggleNotifications: (state) => {
      state.notifications.enabled = !state.notifications.enabled;
    },
    
    toggleHapticFeedback: (state) => {
      state.accessibility.hapticFeedback = !state.accessibility.hapticFeedback;
      hapticFeedback.setEnabled(state.accessibility.hapticFeedback);
    },
    
    toggleBiometric: (state) => {
      state.security.biometric = !state.security.biometric;
    },
    
    resetSettings: (state) => {
      return { ...initialState };
    },
    
    clearError: (state) => {
      state.error = null;
    },
  },
  
  extraReducers: (builder) => {
    builder
      .addCase(loadSettings.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          // Merge with current state to handle new settings
          Object.keys(action.payload).forEach(key => {
            if (state[key] && typeof state[key] === 'object' && !Array.isArray(state[key])) {
              state[key] = { ...state[key], ...action.payload[key] };
            } else {
              state[key] = action.payload[key];
            }
          });
        }
      })
      .addCase(loadSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      .addCase(saveSettings.fulfilled, (state, action) => {
        // Settings already updated through reducers
      })
      .addCase(saveSettings.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  updateTheme,
  updateAccentColor,
  updateNotificationSettings,
  updatePrivacySettings,
  updateChatSettings,
  updateLanguage,
  updateRegion,
  updateAccessibilitySettings,
  updateSecuritySettings,
  updateStorageSettings,
  updateDeveloperSettings,
  toggleNotifications,
  toggleHapticFeedback,
  toggleBiometric,
  resetSettings,
  clearError,
} = settingsSlice.actions;

// Selectors
export const selectTheme = (state) => state.settings.theme;
export const selectAccentColor = (state) => state.settings.accentColor;
export const selectNotificationSettings = (state) => state.settings.notifications;
export const selectPrivacySettings = (state) => state.settings.privacy;
export const selectChatSettings = (state) => state.settings.chat;
export const selectLanguage = (state) => state.settings.language;
export const selectRegion = (state) => state.settings.region;
export const selectAccessibilitySettings = (state) => state.settings.accessibility;
export const selectSecuritySettings = (state) => state.settings.security;
export const selectStorageSettings = (state) => state.settings.storage;
export const selectDeveloperSettings = (state) => state.settings.developer;
export const selectSettingsLoading = (state) => state.settings.isLoading;
export const selectSettingsError = (state) => state.settings.error;

export default settingsSlice.reducer;