/**
 * web-responsive.js
 * Helper utilities for web-specific responsive design
 */
import { Platform, Dimensions } from 'react-native';
import { useMemo } from 'react';

// Define breakpoints for responsive design
const breakpoints = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
};

/**
 * Hook to get current screen size category and dimensions
 * @returns {Object} Screen information
 */
export const useScreenSize = () => {
  const window = Dimensions.get('window');
  
  return useMemo(() => {
    const { width, height } = window;
    
    // Determine screen size category
    let size = 'xs';
    if (width >= breakpoints.xl) size = 'xl';
    else if (width >= breakpoints.lg) size = 'lg';
    else if (width >= breakpoints.md) size = 'md';
    else if (width >= breakpoints.sm) size = 'sm';
    
    // Calculate if this is likely a desktop device
    const isDesktopBrowser = Platform.OS === 'web' && width > breakpoints.lg;
    
    // Calculate if this is likely a mobile browser
    const isMobileBrowser = Platform.OS === 'web' && width <= breakpoints.md;
    
    // Calculate orientation
    const isLandscape = width > height;
    
    return {
      width,
      height,
      size,
      isDesktopBrowser,
      isMobileBrowser,
      isLandscape,
      isPortrait: !isLandscape,
    };
  }, [window.width, window.height]);
};

/**
 * Get responsive style values based on platform and screen size
 * @param {Object} options - Responsive style options
 * @param {any} options.base - Base style value for all platforms
 * @param {any} options.web - Override for web platform
 * @param {Object} options.responsive - Size-specific overrides
 * @returns {any} The appropriate style value
 */
export const responsiveValue = (options) => {
  const { base, web, responsive = {} } = options;
  const window = Dimensions.get('window');
  const { width } = window;
  
  // Start with the base value
  let value = base;
  
  // Apply web override if on web
  if (Platform.OS === 'web' && web !== undefined) {
    value = web;
  }
  
  // Apply size-specific override if it exists
  let appliedSize = null;
  
  // Check each breakpoint from largest to smallest
  if (width >= breakpoints.xl && responsive.xl !== undefined) {
    value = responsive.xl;
    appliedSize = 'xl';
  } else if (width >= breakpoints.lg && responsive.lg !== undefined) {
    value = responsive.lg;
    appliedSize = 'lg';
  } else if (width >= breakpoints.md && responsive.md !== undefined) {
    value = responsive.md;
    appliedSize = 'md';
  } else if (width >= breakpoints.sm && responsive.sm !== undefined) {
    value = responsive.sm;
    appliedSize = 'sm';
  } else if (responsive.xs !== undefined) {
    value = responsive.xs;
    appliedSize = 'xs';
  }
  
  return value;
};

/**
 * Creates responsive styles based on platform and screen size
 * @param {Object} styleCreator - Function or object to create styles
 * @returns {Object} The computed styles
 */
export const createResponsiveStyles = (styleCreator) => {
  const screenSize = useScreenSize();
  
  // If styleCreator is a function, call it with screen info
  if (typeof styleCreator === 'function') {
    return styleCreator(screenSize);
  }
  
  // Otherwise, assume it's an object and apply responsiveValue to each property
  const result = {};
  
  Object.entries(styleCreator).forEach(([key, value]) => {
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      result[key] = responsiveValue(value);
    } else {
      result[key] = value;
    }
  });
  
  return result;
};

/**
 * Helper for web-specific styles
 * Only applies styles when running on web platform
 * @param {Object} styles - Styles to apply on web
 * @returns {Object} Styles object or empty object if not on web
 */
export const webOnly = (styles) => {
  return Platform.OS === 'web' ? styles : {};
};

/**
 * Helper for native-specific styles
 * Only applies styles when running on native platforms
 * @param {Object} styles - Styles to apply on native platforms
 * @returns {Object} Styles object or empty object if on web
 */
export const nativeOnly = (styles) => {
  return Platform.OS !== 'web' ? styles : {};
};

export default {
  useScreenSize,
  responsiveValue,
  createResponsiveStyles,
  webOnly,
  nativeOnly,
  breakpoints,
};