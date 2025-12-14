/**
 * Themed View Component
 * View component that works with the theme system
 */
import React from 'react';
import { View as RNView, StyleSheet } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';

/**
 * View component with theme integration
 * @param {object} props - Component props
 * @param {string} props.variant - Background variant (primary, secondary, card, elevated)
 * @param {string} props.elevation - Shadow elevation (none, sm, md, lg, xl, 2xl)
 * @param {string} props.radius - Border radius size (none, sm, md, lg, xl, 2xl, 3xl, full)
 * @param {boolean} props.border - Whether to add a border
 * @param {string} props.borderColor - Border color strength (light, medium, strong)
 * @param {object} props.style - Additional styles
 * @param {any} props.children - Child content
 */
const View = ({
  variant = 'primary',
  elevation = 'none',
  radius = 'none',
  border = false,
  borderColor = 'light',
  style,
  children,
  ...props
}) => {
  const { theme } = useTheme();

  const backgroundColor = theme?.background?.[variant] || theme?.background?.primary || '#FFFFFF';
  const shadowStyle = theme?.shadows?.[elevation] || theme?.shadows?.none || {};
  const borderRadius = theme?.radius?.[radius] || 0;

  return (
    <RNView
      style={[
        { backgroundColor },
        shadowStyle,
        { borderRadius },
        border && {
          borderWidth: 1,
          borderColor: theme.border[borderColor] || theme.border.light,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </RNView>
  );
};

export default View;
