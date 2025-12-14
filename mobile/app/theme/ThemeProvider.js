/**
 * NodeLink Theme Provider
 * Central theme context provider with theme switching functionality
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { lightTheme, darkTheme } from './colors';
import { createShadows, spacing, radius, screen, responsive } from './layout';
import { createTypography } from './typography';

// Create a theme context with safe defaults
const ThemeContext = createContext({
  theme: {
    colors: {},
    background: '#FFFFFF',
    text: { primary: '#000000', secondary: '#666666' },
    primary: '#007AFF',
  },
  isDarkMode: false,
  toggleTheme: () => {},
  setTheme: () => {},
});

// Theme Provider component
export const ThemeProvider = ({ children }) => {
  // Get device color scheme
  const colorScheme = useColorScheme();

  // State to track the current theme
  const [activeTheme, setActiveTheme] = useState('system');

  // Determine if dark mode is active
  const isDarkMode =
    activeTheme === 'system' ? colorScheme === 'dark' : activeTheme === 'dark';

  // Get the correct theme based on mode
  const currentTheme = isDarkMode ? darkTheme : lightTheme;

  // Create the complete theme object with safe fallbacks
  const baseTheme = currentTheme || lightTheme;
  const typography = createTypography(baseTheme);
  const shadows = createShadows(baseTheme);

  // Complete theme with all properties and safe defaults
  const completeTheme = {
    // Spread all base theme properties
    ...baseTheme,
    // Add computed properties
    typography: typography || {},
    shadows: shadows || {},
    spacing: spacing || {},
    radius: radius || {},
    screen: screen || {},
    responsive: responsive || {},
    // Ensure background is always defined
    background: baseTheme.background || {
      primary: '#FFFFFF',
      secondary: '#F8F9FF',
      card: 'rgba(255, 255, 255, 0.98)',
      elevated: '#FFFFFF',
      input: '#F5F5F5',
    },
    // Ensure shadow is always defined
    shadow: baseTheme.shadow || {
      color: isDarkMode ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.15)',
    },
    // Ensure text is always defined
    text: baseTheme.text || {
      primary: isDarkMode ? '#FFFFFF' : '#212121',
      secondary: isDarkMode ? '#B0B0B0' : '#757575',
      disabled: isDarkMode ? '#6E6E6E' : '#BDBDBD',
      hint: '#9E9E9E',
      link: isDarkMode ? '#80DEDB' : '#009693',
    },
    // Ensure accent is always defined
    accent: baseTheme.accent || {
      primary: '#00BCB7',
      secondary: '#E91E63',
    },
    // Ensure border is always defined
    border: baseTheme.border || {
      light: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
      medium: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
      strong: isDarkMode ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.2)',
    },
    // Ensure status is always defined
    status: baseTheme.status || {
      online: '#4CAF50',
      away: '#FF9800',
      busy: '#F44336',
      offline: '#9E9E9E',
    },
  };

  // Load the theme preference from storage on mount
  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('@theme_preference');
        if (savedTheme) {
          setActiveTheme(savedTheme);
        }
      } catch (error) {
        console.error('Failed to load theme preference:', error);
      }
    };

    loadThemePreference();
  }, []);

  // Toggle between light and dark themes
  const toggleTheme = async () => {
    try {
      const newTheme = isDarkMode ? 'light' : 'dark';
      setActiveTheme(newTheme);
      await AsyncStorage.setItem('@theme_preference', newTheme);
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  };

  // Set a specific theme
  const setTheme = async themeName => {
    try {
      if (
        themeName === 'system' ||
        themeName === 'light' ||
        themeName === 'dark'
      ) {
        setActiveTheme(themeName);
        await AsyncStorage.setItem('@theme_preference', themeName);
      }
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme: completeTheme, isDarkMode, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use the theme
export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
};

export default ThemeContext;
