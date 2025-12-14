/**
 * Web Responsive Utilities
 * Provides helpers for responsive design on web platform
 */
import { Platform, Dimensions, useWindowDimensions } from 'react-native';
import { useState, useEffect } from 'react';

// Screen size breakpoints
const BREAKPOINTS = {
  xs: 0,
  sm: 600,
  md: 960,
  lg: 1280,
  xl: 1920
};

/**
 * Get current screen size based on width
 */
export const getScreenSize = (width) => {
  if (width < BREAKPOINTS.sm) return 'xs';
  if (width < BREAKPOINTS.md) return 'sm';
  if (width < BREAKPOINTS.lg) return 'md';
  if (width < BREAKPOINTS.xl) return 'lg';
  return 'xl';
};

/**
 * Hook to get current screen size and dimensions
 */
export const useScreenSize = () => {
  const { width, height } = useWindowDimensions();
  const [size, setSize] = useState(() => getScreenSize(width));

  useEffect(() => {
    setSize(getScreenSize(width));
  }, [width]);

  return {
    width,
    height,
    size,
    isMobile: size === 'xs' || size === 'sm',
    isTablet: size === 'md',
    isDesktop: size === 'lg' || size === 'xl'
  };
};

/**
 * Returns a value based on the current platform
 * 
 * @param {any} nativeValue - Value to use on native platforms
 * @param {any} webValue - Value to use on web platform
 */
export const platformValue = (nativeValue, webValue) => {
  return Platform.OS === 'web' ? webValue : nativeValue;
};

/**
 * Returns a value based on the current screen size
 * 
 * @param {Object} values - Object with keys representing screen sizes
 * @param {string} defaultSize - Default size to use if current size is not found
 */
export const responsiveValue = (values, defaultSize = 'md') => {
  if (!Platform.OS === 'web') {
    // On native, just return the md or default value
    return values[defaultSize] || values.md || Object.values(values)[0];
  }

  const { width } = Dimensions.get('window');
  const currentSize = getScreenSize(width);
  
  // Return the value for current size or fall back to smaller sizes
  if (values[currentSize]) return values[currentSize];
  
  const sizes = ['xl', 'lg', 'md', 'sm', 'xs'];
  const currentIndex = sizes.indexOf(currentSize);
  
  // Try smaller sizes
  for (let i = currentIndex + 1; i < sizes.length; i++) {
    if (values[sizes[i]]) return values[sizes[i]];
  }
  
  // Try larger sizes
  for (let i = currentIndex - 1; i >= 0; i--) {
    if (values[sizes[i]]) return values[sizes[i]];
  }
  
  // Return any available value
  return Object.values(values)[0];
};

/**
 * Returns styles specific to web platform
 * 
 * @param {Object} styles - Styles to apply only on web
 */
export const webStyles = (styles) => {
  return Platform.OS === 'web' ? styles : {};
};

/**
 * Returns styles specific to native platforms
 * 
 * @param {Object} styles - Styles to apply only on native platforms
 */
export const nativeStyles = (styles) => {
  return Platform.OS !== 'web' ? styles : {};
};

export default {
  useScreenSize,
  getScreenSize,
  platformValue,
  responsiveValue,
  webStyles,
  nativeStyles,
  BREAKPOINTS
};