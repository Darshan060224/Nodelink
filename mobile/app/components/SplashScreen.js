import React, { useEffect, useRef } from 'react';
import { View, Image, StyleSheet, Platform, Dimensions, Animated } from 'react-native';

// Get screen dimensions for responsive sizing
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const SplashScreen = ({ onFinish }) => {
  // Animation values using React Native's Animated API
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.6)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    // Animate logo
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate text after a delay
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(textTranslateY, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();
    }, 500);

    // Navigate to main app after animation
    const timer = setTimeout(() => {
      if (onFinish) {
        onFinish();
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [onFinish]);



  return (
    <View style={styles.container}>
      <Animated.View style={[
        styles.logoContainer,
        {
          opacity,
          transform: [{ scale }],
        }
      ]}>
        <Image
          source={require('../../assets/images/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>

      <Animated.Text style={[
        styles.appName,
        {
          opacity: textOpacity,
          transform: [{ translateY: textTranslateY }],
        }
      ]}>
        NodeLink
      </Animated.Text>

      <Animated.Text style={[
        styles.tagline,
        {
          opacity: textOpacity,
          transform: [{ translateY: textTranslateY }],
        }
      ]}>
        Secure Communication
      </Animated.Text>

      <Animated.Text style={[
        styles.versionText,
        {
          opacity: textOpacity,
        }
      ]}>
        v1.0.0
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9', // Slightly off-white for more depth
    alignItems: 'center',
    justifyContent: 'center',
    // Add a subtle gradient background effect
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
      },
      android: {
        // Android doesn't handle container shadows well, so skip
      },
    }),
    padding: 20,
  },
  logoContainer: {
    width: Math.min(280, SCREEN_WIDTH * 0.7), // Responsive sizing
    height: Math.min(280, SCREEN_WIDTH * 0.7), // Responsive sizing
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 50,
    position: 'relative', // Needed for shimmer overlay positioning
    overflow: 'hidden', // For shimmer effect
    // Add subtle shadow for depth
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
      },
      android: {
        elevation: 10,
      },
    }),
    borderRadius: 30, // More pronounced rounded corners
  },
  logo: {
    width: '85%', // Slightly smaller relative to container for better padding
    height: '85%',
    borderRadius: 25,
  },
  // Shimmer effect overlay
  shimmerOverlay: {
    position: 'absolute',
    top: -20,
    bottom: -20,
    width: SCREEN_WIDTH * 0.6, // Wide enough to cover the logo
    backgroundColor: 'white',
    opacity: 0.3,
    transform: [{ skewX: '-20deg' }], // Tilt the shimmer
  },
  appName: {
    fontSize: Math.min(40, SCREEN_WIDTH * 0.12), // Responsive font size
    fontWeight: 'bold',
    color: '#222', // Darker for better contrast
    letterSpacing: 1.2,
    marginBottom: 12,
    // Text shadow for a subtle 3D effect
    ...Platform.select({
      ios: {
        textShadowColor: 'rgba(0, 0, 0, 0.12)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
      },
      android: {
        elevation: 1, // Text elevation on Android
      },
    }),
  },
  tagline: {
    fontSize: Math.min(20, SCREEN_WIDTH * 0.055), // Responsive font size
    color: '#555', // Slightly darker for better readability
    letterSpacing: 0.7,
    fontWeight: '500', // Slightly bolder
    marginBottom: 10,
    textAlign: 'center',
  },
  versionText: {
    position: 'absolute',
    bottom: SCREEN_HEIGHT * 0.05, // Position from bottom of screen
    fontSize: 12,
    color: '#999', // Subtle gray
    letterSpacing: 0.5,
  },
});

export default SplashScreen;
