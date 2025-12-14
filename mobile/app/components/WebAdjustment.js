/**
 * WebAdjustment.js
 * Component for making web-specific layout adjustments
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';

import { useScreenSize } from '../utils/web-responsive';

/**
 * Component that wraps content and applies web-specific layout adjustments
 * @param {Object} props - Component props
 * @param {ReactNode} props.children - Child components to render
 * @param {Boolean} props.centerContent - Whether to center content horizontally on desktop
 * @param {Object} props.style - Additional styles to apply
 * @param {Number} props.maxWidth - Maximum width for content on desktop (defaults to 800)
 * @returns {ReactNode} Adjusted layout component
 */
const WebAdjustment = ({ 
  children, 
  centerContent = true, 
  style = {}, 
  maxWidth = 800,
}) => {
  const { isDesktopBrowser, width } = useScreenSize();
  
  // Only apply special layout on desktop browsers
  if (!isDesktopBrowser) {
    return <View style={style}>{children}</View>;
  }
  
  // For desktop browsers, center content and constrain width
  return (
    <View style={styles.container}>
      <View 
        style={[
          styles.content, 
          centerContent && styles.centered,
          { maxWidth },
          style
        ]}
      >
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  content: {
    flex: 1,
    width: '100%',
  },
  centered: {
    alignSelf: 'center',
  },
});

export default WebAdjustment;