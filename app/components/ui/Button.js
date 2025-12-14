/**
 * Animated Button Component
 * Button with press animation effects
 */
import React, { useState } from 'react';
import { 
  TouchableWithoutFeedback, 
  StyleSheet, 
  Animated,
  ActivityIndicator
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import Text from './Text';
import View from './View';

/**
 * Animated button with press effects
 * @param {object} props - Component props
 * @param {string} props.variant - Button variant (primary, secondary, outline, ghost)
 * @param {string} props.size - Button size (sm, md, lg)
 * @param {function} props.onPress - Press handler
 * @param {string} props.label - Button text
 * @param {node} props.leftIcon - Optional left icon
 * @param {node} props.rightIcon - Optional right icon
 * @param {boolean} props.disabled - Whether button is disabled
 * @param {boolean} props.loading - Whether to show loading indicator
 * @param {boolean} props.fullWidth - Whether button takes full width
 * @param {object} props.style - Additional container styles
 */
const Button = ({
  variant = 'primary',
  size = 'md',
  onPress,
  label,
  leftIcon,
  rightIcon,
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  ...props
}) => {
  const { theme } = useTheme();
  const [scaleAnim] = useState(new Animated.Value(1));
  
  // Get button styles based on variant
  const getButtonStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: disabled 
            ? theme.palette.gray[400] 
            : theme.accent.primary,
          borderWidth: 0,
        };
      case 'secondary':
        return {
          backgroundColor: disabled 
            ? theme.palette.gray[300] 
            : theme.accent.secondary,
          borderWidth: 0,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: disabled 
            ? theme.palette.gray[400] 
            : theme.accent.primary,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderWidth: 0,
        };
      default:
        return {
          backgroundColor: theme.accent.primary,
          borderWidth: 0,
        };
    }
  };
  
  // Get text color based on variant
  const getTextColor = () => {
    if (disabled) {
      return variant === 'ghost' || variant === 'outline' 
        ? theme.text.disabled 
        : theme.text.primary;
    }
    
    switch (variant) {
      case 'primary':
      case 'secondary':
        return '#FFFFFF';
      case 'outline':
        return theme.accent.primary;
      case 'ghost':
        return theme.accent.primary;
      default:
        return '#FFFFFF';
    }
  };
  
  // Get padding based on size
  const getPadding = () => {
    switch (size) {
      case 'sm': return { paddingVertical: 6, paddingHorizontal: 12 };
      case 'lg': return { paddingVertical: 14, paddingHorizontal: 24 };
      default: return { paddingVertical: 10, paddingHorizontal: 18 };
    }
  };
  
  // Animation handlers
  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      friction: 5,
      tension: 300,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 300,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableWithoutFeedback
      onPress={disabled || loading ? null : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...props}
    >
      <Animated.View
        style={[
          styles.button,
          getButtonStyles(),
          getPadding(),
          {
            transform: [{ scale: scaleAnim }],
            opacity: disabled ? 0.7 : 1,
            borderRadius: theme.radius.md,
            width: fullWidth ? '100%' : undefined,
          },
          style,
        ]}
      >
        {leftIcon && !loading && (
          <View style={styles.leftIcon}>{leftIcon}</View>
        )}
        
        {loading ? (
          <ActivityIndicator
            color={getTextColor()}
            size={size === 'sm' ? 'small' : 'small'}
            style={styles.loader}
          />
        ) : (
          <Text
            variant="button"
            style={{
              color: getTextColor(),
              fontSize: size === 'sm' ? 14 : size === 'lg' ? 18 : 16,
            }}
          >
            {label}
          </Text>
        )}
        
        {rightIcon && !loading && (
          <View style={styles.rightIcon}>{rightIcon}</View>
        )}
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  leftIcon: {
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
  loader: {
    marginHorizontal: 8,
  },
});

export default Button;