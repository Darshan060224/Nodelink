/**
 * NodeLink Typography System
 * Based on modern, clean sans-serif fonts like Inter or Poppins
 * Uses responsive sizing and clear hierarchy
 */

import { Platform } from 'react-native';

const fontFamily = {
  // Primary font family
  primary: {
    light: Platform.OS === 'ios' ? 'System' : 'sans-serif-light',
    regular: Platform.OS === 'ios' ? 'System' : 'sans-serif',
    medium: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
    semibold: Platform.OS === 'ios' ? 'System-SemiBold' : 'sans-serif-medium',
    bold: Platform.OS === 'ios' ? 'System-Bold' : 'sans-serif-bold',
  },
  // Can be updated later with custom fonts like Inter or Poppins
  // through expo-font or react-native-vector-icons
};

const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
};

const lineHeight = {
  xs: 1.25,
  sm: 1.375,
  md: 1.5,
  lg: 1.625,
  xl: 2,
};

const letterSpacing = {
  tighter: -0.8,
  tight: -0.4,
  normal: 0,
  wide: 0.4,
  wider: 0.8,
  widest: 1.6,
};

// Typography variants for different use cases
const createTypography = theme => {
  // Safe fallback for theme properties
  const textPrimary = theme?.text?.primary || '#000000';
  const textSecondary = theme?.text?.secondary || '#666666';
  
  return {
    h1: {
      fontFamily: fontFamily.primary.bold,
      fontSize: fontSize['4xl'],
      lineHeight: fontSize['4xl'] * lineHeight.xs,
      color: textPrimary,
      letterSpacing: letterSpacing.tight,
    },
    h2: {
      fontFamily: fontFamily.primary.bold,
      fontSize: fontSize['3xl'],
      lineHeight: fontSize['3xl'] * lineHeight.xs,
      color: textPrimary,
      letterSpacing: letterSpacing.tight,
    },
    h3: {
      fontFamily: fontFamily.primary.semibold,
      fontSize: fontSize['2xl'],
      lineHeight: fontSize['2xl'] * lineHeight.sm,
      color: textPrimary,
    },
    h4: {
      fontFamily: fontFamily.primary.semibold,
      fontSize: fontSize.xl,
      lineHeight: fontSize.xl * lineHeight.sm,
      color: textPrimary,
    },
    h5: {
      fontFamily: fontFamily.primary.medium,
      fontSize: fontSize.lg,
      lineHeight: fontSize.lg * lineHeight.md,
      color: textPrimary,
    },
    h6: {
      fontFamily: fontFamily.primary.medium,
      fontSize: fontSize.md,
      lineHeight: fontSize.md * lineHeight.md,
      color: textPrimary,
    },
    body1: {
      fontFamily: fontFamily.primary.regular,
      fontSize: fontSize.md,
      lineHeight: fontSize.md * lineHeight.md,
      color: textPrimary,
    },
    body2: {
      fontFamily: fontFamily.primary.regular,
      fontSize: fontSize.sm,
      lineHeight: fontSize.sm * lineHeight.md,
      color: textSecondary,
    },
    caption: {
      fontFamily: fontFamily.primary.regular,
      fontSize: fontSize.xs,
      lineHeight: fontSize.xs * lineHeight.md,
      color: textSecondary,
    },
    button: {
      fontFamily: fontFamily.primary.medium,
      fontSize: fontSize.md,
      lineHeight: fontSize.md * lineHeight.sm,
      letterSpacing: letterSpacing.wide,
      textTransform: 'uppercase',
    },
    subtitle: {
      fontFamily: fontFamily.primary.medium,
      fontSize: fontSize.md,
      lineHeight: fontSize.md * lineHeight.md,
      color: textSecondary,
    },
    overline: {
      fontFamily: fontFamily.primary.regular,
      fontSize: fontSize.xs,
      lineHeight: fontSize.xs * lineHeight.md,
      letterSpacing: letterSpacing.wider,
      textTransform: 'uppercase',
      color: textSecondary,
    },
    chatMessage: {
      fontFamily: fontFamily.primary.regular,
      fontSize: fontSize.md,
      lineHeight: fontSize.md * lineHeight.lg,
    },
    chatTime: {
      fontFamily: fontFamily.primary.light,
      fontSize: fontSize.xs,
      lineHeight: fontSize.xs * lineHeight.md,
      color: textSecondary,
    },
    userName: {
      fontFamily: fontFamily.primary.medium,
      fontSize: fontSize.md,
      lineHeight: fontSize.md * lineHeight.md,
      color: textPrimary,
    },
    userStatus: {
      fontFamily: fontFamily.primary.regular,
      fontSize: fontSize.xs,
      lineHeight: fontSize.xs * lineHeight.md,
      color: textSecondary,
    },
  };
};

export { fontFamily, fontSize, lineHeight, letterSpacing, createTypography };
