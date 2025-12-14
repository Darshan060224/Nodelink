/**
 * NodeLink Theme Provider
 * Central theme context provider with theme switching functionality
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme, palette } from './colors';
import { createShadows, spacing, radius, screen, responsive } from './layout';
import { createTypography } from './typography';

// Create a theme context
const ThemeContext = createContext({
  theme: {},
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

  // Create the complete theme object
  const baseTheme = isDarkMode ? darkTheme : lightTheme;
  const typography = createTypography(baseTheme);
  const shadows = createShadows(baseTheme);

  // Complete theme with all properties
  const theme = {
    ...baseTheme,
    typography,
    palette,
    colors: baseTheme, // Add colors alias for compatibility
    shadows,
    spacing,
    radius,
    screen,
    responsive,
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
    <ThemeContext.Provider value={{ theme, isDarkMode, toggleTheme, setTheme }}>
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
