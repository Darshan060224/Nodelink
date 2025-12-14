/**
 * Enhanced Button Component with Haptic Feedback
 * Provides tactile feedback for all button interactions
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import hapticFeedback from '../utils/haptic-feedback';

const HapticButton = ({
  title,
  onPress,
  onLongPress,
  style,
  textStyle,
  disabled = false,
  loading = false,
  hapticType = 'light', // 'light', 'medium', 'heavy', 'selection'
  hapticOnLongPress = 'medium',
  variant = 'primary', // 'primary', 'secondary', 'danger', 'success'
  size = 'medium', // 'small', 'medium', 'large'
  children,
  ...props
}) => {
  const handlePress = async () => {
    if (disabled || loading) return;
    
    // Trigger haptic feedback
    switch (hapticType) {
      case 'light':
        await hapticFeedback.light();
        break;
      case 'medium':
        await hapticFeedback.medium();
        break;
      case 'heavy':
        await hapticFeedback.heavy();
        break;
      case 'selection':
        await hapticFeedback.selection();
        break;
      case 'success':
        await hapticFeedback.success();
        break;
      case 'warning':
        await hapticFeedback.warning();
        break;
      case 'error':
        await hapticFeedback.error();
        break;
      default:
        await hapticFeedback.light();
    }
    
    if (onPress) {
      onPress();
    }
  };

  const handleLongPress = async () => {
    if (disabled || loading) return;
    
    // Trigger long press haptic feedback
    switch (hapticOnLongPress) {
      case 'light':
        await hapticFeedback.light();
        break;
      case 'medium':
        await hapticFeedback.medium();
        break;
      case 'heavy':
        await hapticFeedback.heavy();
        break;
      case 'pattern':
        await hapticFeedback.longPressPattern();
        break;
      default:
        await hapticFeedback.medium();
    }
    
    if (onLongPress) {
      onLongPress();
    }
  };

  const getButtonStyle = () => {
    const baseStyle = [styles.button, styles[size]];
    
    switch (variant) {
      case 'primary':
        baseStyle.push(styles.primary);
        break;
      case 'secondary':
        baseStyle.push(styles.secondary);
        break;
      case 'danger':
        baseStyle.push(styles.danger);
        break;
      case 'success':
        baseStyle.push(styles.success);
        break;
      default:
        baseStyle.push(styles.primary);
    }
    
    if (disabled) {
      baseStyle.push(styles.disabled);
    }
    
    return [...baseStyle, style];
  };

  const getTextStyle = () => {
    const baseStyle = [styles.text, styles[`${size}Text`]];
    
    switch (variant) {
      case 'primary':
        baseStyle.push(styles.primaryText);
        break;
      case 'secondary':
        baseStyle.push(styles.secondaryText);
        break;
      case 'danger':
        baseStyle.push(styles.dangerText);
        break;
      case 'success':
        baseStyle.push(styles.successText);
        break;
    }
    
    if (disabled) {
      baseStyle.push(styles.disabledText);
    }
    
    return [...baseStyle, textStyle];
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={handlePress}
      onLongPress={onLongPress ? handleLongPress : undefined}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'secondary' ? '#007AFF' : '#FFFFFF'} 
          size="small" 
        />
      ) : (
        <>
          {children || <Text style={getTextStyle()}>{title}</Text>}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  
  // Sizes
  small: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    minHeight: 36,
  },
  medium: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    minHeight: 44,
  },
  large: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    minHeight: 52,
  },
  
  // Variants
  primary: {
    backgroundColor: '#007AFF',
  },
  secondary: {
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#C7C7CC',
  },
  danger: {
    backgroundColor: '#FF3B30',
  },
  success: {
    backgroundColor: '#34C759',
  },
  
  // Disabled state
  disabled: {
    backgroundColor: '#C7C7CC',
    opacity: 0.6,
  },
  
  // Text styles
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  smallText: {
    fontSize: 14,
  },
  mediumText: {
    fontSize: 16,
  },
  largeText: {
    fontSize: 18,
  },
  
  // Text variants
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#007AFF',
  },
  dangerText: {
    color: '#FFFFFF',
  },
  successText: {
    color: '#FFFFFF',
  },
  disabledText: {
    color: '#8E8E93',
  },
});

export default HapticButton;