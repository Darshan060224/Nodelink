// mobile/app/theme/colors.ts
/**
 * NodeLink Global Theme
 * 
 * Centralized color system for consistent branding across the app.
 * Premium soft aesthetic with pastel gradients.
 */

export const theme = {
  // Primary gradient - used globally
  gradient: ['#E7F0FF', '#F7E5EF'],
  
  // Brand colors
  primary: '#3B82F6',      // Blue
  secondary: '#7B61FF',    // Purple
  accent: '#FF6AA3',       // Pink
  
  // Text colors
  text: {
    primary: '#1a1a1a',
    secondary: '#666',
    tertiary: '#999',
    inverse: '#FFFFFF',
  },
  
  // UI elements
  card: {
    background: 'rgba(255, 255, 255, 0.98)',
    border: 'rgba(255, 255, 255, 0.5)',
  },
  
  input: {
    background: '#F8F9FF',
    border: '#E8EAF6',
  },
  
  // Wire-drawing gradient colors
  wireGradient: ['#3B82F6', '#7B61FF', '#FF6AA3', '#FF9A3E', '#FFD44D'],
  
  // Shadow configuration
  shadow: {
    color: '#000000',
  },
  
  // Status colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
};

export default theme;
