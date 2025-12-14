/**
 * Themed Text Component
 * Text component that automatically applies theme typography styles
 */
import React from 'react';
import { Text as RNText, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * Text component that uses theme typography styles
 * @param {object} props - Component props
 * @param {string} props.variant - Typography variant (h1-h6, body1, body2, button, etc.)
 * @param {string} props.color - Optional color override
 * @param {object} props.style - Additional styles
 * @param {boolean} props.center - Center align text
 * @param {any} props.children - Child content
 */
const Text = ({
  variant = 'body1',
  color,
  style,
  center = false,
  children,
  ...props
}) => {
  const { theme } = useTheme();
  
  // Get the typography style for this variant
  const variantStyle = theme.typography[variant] || theme.typography.body1;
  
  return (
    <RNText
      style={[
        variantStyle,
        center && styles.center,
        color && { color: color },
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
};

const styles = StyleSheet.create({
  center: {
    textAlign: 'center',
  },
});

export default Text;