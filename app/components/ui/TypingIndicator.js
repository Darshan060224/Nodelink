/**
 * Typing Indicator Component
 * Animated dots to show when someone is typing
 */
import React, { useEffect, useRef } from 'react';
import { StyleSheet, Animated, Easing, View as RNView } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import View from './View';
import Text from './Text';

/**
 * Animated typing indicator with user information
 * @param {object} props - Component props
 * @param {string} props.userName - Name of user who is typing
 * @param {boolean} props.isTyping - Whether typing animation should show
 */
const TypingIndicator = ({ userName, isTyping = false, style }) => {
  const { theme } = useTheme();
  const dot1Opacity = useRef(new Animated.Value(0)).current;
  const dot2Opacity = useRef(new Animated.Value(0)).current;
  const dot3Opacity = useRef(new Animated.Value(0)).current;
  const containerHeight = useRef(new Animated.Value(0)).current;
  
  // Start typing animation when isTyping becomes true
  useEffect(() => {
    if (isTyping) {
      // First expand the container
      Animated.timing(containerHeight, {
        toValue: 40,
        duration: 250,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();
      
      // Then start dot animation
      startDotAnimation();
    } else {
      // Stop animation and collapse container
      dot1Opacity.setValue(0);
      dot2Opacity.setValue(0);
      dot3Opacity.setValue(0);
      
      Animated.timing(containerHeight, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.ease),
        useNativeDriver: false,
      }).start();
    }
  }, [isTyping]);
  
  // Animation sequence for the three dots
  const startDotAnimation = () => {
    Animated.loop(
      Animated.sequence([
        // Dot 1
        Animated.timing(dot1Opacity, {
          toValue: 1,
          duration: 150,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        // Dot 2
        Animated.timing(dot2Opacity, {
          toValue: 1,
          duration: 150,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        // Dot 3
        Animated.timing(dot3Opacity, {
          toValue: 1,
          duration: 150,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        // Pause at full opacity
        Animated.delay(300),
        // All dots fade
        Animated.parallel([
          Animated.timing(dot1Opacity, {
            toValue: 0,
            duration: 250,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(dot2Opacity, {
            toValue: 0,
            duration: 250,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(dot3Opacity, {
            toValue: 0,
            duration: 250,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
        ]),
        // Pause before restart
        Animated.delay(200),
      ])
    ).start();
  };

  // No need to render if not typing and container is collapsed
  if (!isTyping && containerHeight._value === 0) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          height: containerHeight,
          backgroundColor: theme.mode === 'dark'
            ? 'rgba(255, 255, 255, 0.05)'
            : 'rgba(0, 0, 0, 0.05)',
        },
        style,
      ]}
    >
      {isTyping && (
        <RNView style={styles.contentContainer}>
          <Text
            variant="caption"
            style={{ color: theme.accent.primary, marginRight: 8 }}
          >
            {userName || 'Someone'} is typing
          </Text>
          
          <RNView style={styles.dotsContainer}>
            <Animated.View
              style={[
                styles.dot,
                {
                  opacity: dot1Opacity,
                  backgroundColor: theme.accent.primary,
                },
              ]}
            />
            <Animated.View
              style={[
                styles.dot,
                {
                  opacity: dot2Opacity,
                  backgroundColor: theme.accent.primary,
                },
              ]}
            />
            <Animated.View
              style={[
                styles.dot,
                {
                  opacity: dot3Opacity,
                  backgroundColor: theme.accent.primary,
                },
              ]}
            />
          </RNView>
        </RNView>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 2,
  },
});

export default TypingIndicator;