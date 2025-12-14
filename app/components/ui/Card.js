/**
 * Card Component
 * Styled card with animation and shadow effects
 */
import React from 'react';
import { StyleSheet, Pressable, Animated } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import View from './View';

/**
 * Card component with optional press animations
 * @param {object} props - Component props
 * @param {function} props.onPress - Optional press handler
 * @param {boolean} props.animated - Whether to animate on press
 * @param {string} props.elevation - Shadow elevation (none, sm, md, lg, xl, 2xl)
 * @param {string} props.radius - Border radius (none, sm, md, lg, xl, 2xl, 3xl, full)
 * @param {boolean} props.border - Whether to show border
 * @param {string} props.borderColor - Border color strength (light, medium, strong)
 * @param {object} props.style - Additional styles
 * @param {any} props.children - Card content
 */
const Card = ({
  onPress,
  animated = true,
  elevation = 'md',
  radius = 'lg',
  border = false,
  borderColor = 'light',
  style,
  children,
  ...props
}) => {
  const { theme } = useTheme();
  const animatedValue = new Animated.Value(1);
  
  // Handle press animations
  const handlePressIn = () => {
    if (onPress && animated) {
      Animated.spring(animatedValue, {
        toValue: 0.97,
        friction: 5,
        tension: 300,
        useNativeDriver: true,
      }).start();
    }
  };
  
  const handlePressOut = () => {
    if (onPress && animated) {
      Animated.spring(animatedValue, {
        toValue: 1,
        friction: 5,
        tension: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  // If card is pressable
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [{ opacity: pressed ? 0.95 : 1 }]}
        {...props}
      >
        <Animated.View
          style={[
            { transform: [{ scale: animatedValue }] }
          ]}
        >
          <View
            variant="card"
            elevation={elevation}
            radius={radius}
            border={border}
            borderColor={borderColor}
            style={[styles.card, style]}
          >
            {children}
          </View>
        </Animated.View>
      </Pressable>
    );
  }
  
  // Non-pressable card
  return (
    <View
      variant="card"
      elevation={elevation}
      radius={radius}
      border={border}
      borderColor={borderColor}
      style={[styles.card, style]}
      {...props}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    margin: 4,
  },
});

export default Card;