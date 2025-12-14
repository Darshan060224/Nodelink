/**
 * SettingsContext.js
 * Central settings management for the NodeLink app
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useState, useContext, useEffect } from 'react';

import { useAuth } from './AuthContext';
import { api } from '../services/api';
import log from '../utils/logger';

// Define storage keys for settings
const STORAGE_KEYS = {
  USERNAME: 'username', // Reusing existing key from AuthContext
  NOTIFICATIONS: '@settings_notifications',
  APP_LAYOUT: '@settings_app_layout',
  THEME_TYPE: '@settings_theme_type',
  THEME_OPTIONS: '@settings_theme_options',
};

// Create the context
const SettingsContext = createContext({});

// Settings provider component
export const SettingsProvider = ({ children }) => {
  const { username, signIn } = useAuth();
  
  // Settings state
  const [notifications, setNotifications] = useState(true);
  const [appLayout, setAppLayout] = useState('list'); // list, grid, or compact
  
  // Theme settings
  const [themeType, setThemeType] = useState('default');
  const [themeOptions, setThemeOptions] = useState({
    bubbles: {
      intensity: 5, // 1-10 scale for number of bubbles
      enabled: false,
    },
    hearts: {
      color: '#FF5757', // Default heart color
      multiColor: false, // Single or multiple colors
      enabled: false,
    },
    alphabet: {
      useHearts: false, // Whether to use heart floating effect
      enabled: false,
    },
  });

  // Loading state
  const [isLoading, setIsLoading] = useState(true);

  // Load settings from storage on component mount
  useEffect(() => {
    loadSettings();
  }, []);

  // Load all settings from AsyncStorage
  const loadSettings = async () => {
    try {
      setIsLoading(true);
      
      // Load notifications setting
      const storedNotifications = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      if (storedNotifications !== null) {
        setNotifications(JSON.parse(storedNotifications));
      }
      
      // Load app layout setting
      const storedLayout = await AsyncStorage.getItem(STORAGE_KEYS.APP_LAYOUT);
      if (storedLayout !== null) {
        setAppLayout(storedLayout);
      }
      
      // Load theme settings
      const storedThemeType = await AsyncStorage.getItem(STORAGE_KEYS.THEME_TYPE);
      if (storedThemeType !== null) {
        setThemeType(storedThemeType);
      }
      
      const storedThemeOptions = await AsyncStorage.getItem(STORAGE_KEYS.THEME_OPTIONS);
      if (storedThemeOptions !== null) {
        setThemeOptions(JSON.parse(storedThemeOptions));
      }

      log.info('Settings loaded successfully');
    } catch (error) {
      log.error('Error loading settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Update username (both in AsyncStorage and on server)
  const updateUsername = async (newUsername) => {
    try {
      if (!newUsername || newUsername.trim() === '') {
        throw new Error('Username cannot be empty');
      }

      // Update locally via AuthContext
      const result = await signIn(newUsername);
      
      // If successful, try to update on server
      if (result.success) {
        try {
          await api.request('/users/profile', {
            method: 'PATCH',
            body: JSON.stringify({ username: newUsername }),
          });
          log.info('Username updated on server');
        } catch (serverError) {
          // Continue even if server update fails
          log.warn('Failed to update username on server:', serverError);
        }
        
        return { success: true };
      }
      
      return { success: false, error: 'Failed to update username locally' };
    } catch (error) {
      log.error('Error updating username:', error);
      return { success: false, error: error.message };
    }
  };

  // Toggle notifications setting
  const toggleNotifications = async (value) => {
    try {
      const newValue = value !== undefined ? Boolean(value) : !notifications;
      setNotifications(newValue);
      await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(newValue));
      return true;
    } catch (error) {
      log.error('Error toggling notifications:', error);
      return false;
    }
  };

  // Change app layout
  const changeAppLayout = async (layout) => {
    try {
      if (!['list', 'grid', 'compact'].includes(layout)) {
        throw new Error('Invalid layout type');
      }
      
      setAppLayout(layout);
      await AsyncStorage.setItem(STORAGE_KEYS.APP_LAYOUT, layout);
      return true;
    } catch (error) {
      log.error('Error changing app layout:', error);
      return false;
    }
  };

  // Change theme type
  const changeThemeType = async (type) => {
    try {
      if (!['default', 'bubble', 'heart', 'alphabet'].includes(type)) {
        throw new Error('Invalid theme type');
      }
      
      // Update theme options based on type selection
      const updatedThemeOptions = {...themeOptions};
      
      // Disable all themes first
      updatedThemeOptions.bubbles.enabled = false;
      updatedThemeOptions.hearts.enabled = false;
      updatedThemeOptions.alphabet.enabled = false;
      
      // Enable the selected theme
      if (type === 'bubble') updatedThemeOptions.bubbles.enabled = true;
      if (type === 'heart') updatedThemeOptions.hearts.enabled = true;
      if (type === 'alphabet') updatedThemeOptions.alphabet.enabled = true;
      
      // Save the new theme type and options
      setThemeType(type);
      setThemeOptions(updatedThemeOptions);
      
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_TYPE, type);
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_OPTIONS, JSON.stringify(updatedThemeOptions));
      
      return true;
    } catch (error) {
      log.error('Error changing theme type:', error);
      return false;
    }
  };

  // Update specific theme options
  const updateThemeOptions = async (options) => {
    try {
      const updatedOptions = { ...themeOptions, ...options };
      setThemeOptions(updatedOptions);
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_OPTIONS, JSON.stringify(updatedOptions));
      return true;
    } catch (error) {
      log.error('Error updating theme options:', error);
      return false;
    }
  };

  // Create the context value with all settings and functions
  const settingsContext = {
    // User settings
    username,
    updateUsername,
    
    // App settings
    notifications,
    toggleNotifications,
    
    // Layout settings
    appLayout,
    changeAppLayout,
    
    // Theme settings
    themeType,
    themeOptions,
    changeThemeType,
    updateThemeOptions,
    
    // State
    isLoading,
    
    // Helper function to reset all settings
    resetSettings: async () => {
      try {
        await AsyncStorage.multiRemove([
          STORAGE_KEYS.NOTIFICATIONS,
          STORAGE_KEYS.APP_LAYOUT,
          STORAGE_KEYS.THEME_TYPE,
          STORAGE_KEYS.THEME_OPTIONS
        ]);
        
        // Reset to defaults
        setNotifications(true);
        setAppLayout('list');
        setThemeType('default');
        setThemeOptions({
          bubbles: { intensity: 5, enabled: false },
          hearts: { color: '#FF5757', multiColor: false, enabled: false },
          alphabet: { useHearts: false, enabled: false },
        });
        
        return true;
      } catch (error) {
        log.error('Error resetting settings:', error);
        return false;
      }
    }
  };

  // Return the provider with context value
  return (
    <SettingsContext.Provider value={settingsContext}>
      {children}
    </SettingsContext.Provider>
  );
};

// Custom hook to use the settings context
export const useSettings = () => {
  const context = useContext(SettingsContext);
  
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  
  return context;
};

export default SettingsContext;