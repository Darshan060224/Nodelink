/**
 * NodeLink Spacing and Layout System
 * Consistent spacing and layout utilities for a balanced UI
 */

import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Spacing system (in pixels)
const spacing = {
  0: 0,
  0.5: 2,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
  32: 128,
};

// Border radius system
const radius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
};

// Shadow presets
const createShadows = theme => {
  const shadowColor = theme?.shadow?.color || 'rgba(0, 0, 0, 0.15)';
  return {
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: shadowColor,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.18,
      shadowRadius: 1.0,
      elevation: 1,
    },
    md: {
      shadowColor: shadowColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.23,
      shadowRadius: 2.62,
      elevation: 4,
    },
    lg: {
      shadowColor: shadowColor,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 8,
    },
    xl: {
      shadowColor: shadowColor,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.37,
      shadowRadius: 7.49,
      elevation: 12,
    },
    '2xl': {
      shadowColor: shadowColor,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.44,
      shadowRadius: 10.32,
      elevation: 16,
    },
  };
};

// Responsive breakpoints
const breakpoints = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
};

// Helper function for responsive values
const responsive = (value, fallback) => {
  if (width < breakpoints.sm) {
    return value.xs || value.sm || value.md || value.lg || value.xl || fallback;
  } else if (width < breakpoints.md) {
    return value.sm || value.md || value.lg || value.xl || value.xs || fallback;
  } else if (width < breakpoints.lg) {
    return value.md || value.lg || value.xl || value.sm || value.xs || fallback;
  } else if (width < breakpoints.xl) {
    return value.lg || value.xl || value.md || value.sm || value.xs || fallback;
  } else {
    return value.xl || value.lg || value.md || value.sm || value.xs || fallback;
  }
};

// Screen dimensions helpers
const screen = {
  width,
  height,
  isSmall: width < 375,
  isMedium: width >= 375 && width < 414,
  isLarge: width >= 414,
  isExtraLarge: width >= 428,
};

export { spacing, radius, createShadows, breakpoints, responsive, screen };
