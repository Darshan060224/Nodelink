// mobile/app/screens/AnimatedLoginScreen.tsx
/**
 * NodeLink Animated Login Screen
 * 
 * Features:
 * - Apple-style wire-drawing animation for "NodeLink" text
 * - Multi-color gradient stroke (blue → purple → pink → orange → yellow)
 * - Smooth strokeDashoffset animation using Reanimated v3
 * - Fade-in login card after animation completes
 * - Haptic feedback on button press
 * - Username-only authentication (saves to AsyncStorage)
 * - Pastel gradient background
 * - Minimal, clean Apple-style design
 */

import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  Alert,
  Dimensions,
  Animated,
  Easing
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Stop, G, Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { NODELINK_PATH, NODELINK_PATH_LENGTH, VIEWBOX } from '../components/nodeLinkPath';
import { useAuth } from '../context/AuthContext';

// Create Animated Path component using React Native's Animated API
const AnimatedPath = Animated.createAnimatedComponent(Path);

const DRAW_DURATION = 2500; // milliseconds - matches the web animation (2.5s)
const FILL_DURATION = 500; // milliseconds for fill animation (0.5s)
const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AnimatedLoginScreen({ navigation }: any) {
  const [username, setUsername] = useState('');
  const { signIn } = useAuth();

  // Animated values
  const progress = useRef(new Animated.Value(0)).current;
  const boxOpacity = useRef(new Animated.Value(0)).current;
  const boxTranslateY = useRef(new Animated.Value(30)).current;
  const floatingY = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;

  /**
   * Start wire-drawing animation on mount
   * Draws the path, then fills and fades stroke
   */
  useEffect(() => {
    // Wire drawing animation
    Animated.timing(progress, {
      toValue: 1,
      duration: DRAW_DURATION,
      useNativeDriver: false,
      easing: Easing.inOut(Easing.ease)
    }).start();

    // Glow fade-in after wire starts
    Animated.sequence([
      Animated.delay(800),
      Animated.timing(glowOpacity, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease)
      })
    ]).start();

    // Login card fade-in after drawing completes
    Animated.sequence([
      Animated.delay(DRAW_DURATION + 500),
      Animated.parallel([
        Animated.timing(boxOpacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
          easing: Easing.out(Easing.ease)
        }),
        Animated.spring(boxTranslateY, {
          toValue: 0,
          tension: 50,
          friction: 7,
          useNativeDriver: true
        })
      ])
    ]).start();

    // Floating animation (infinite loop)
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatingY, {
          toValue: -4,
          duration: 3500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        }),
        Animated.timing(floatingY, {
          toValue: 0,
          duration: 3500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        })
      ])
    ).start();
  }, []);

  /**
   * Handle Continue button press
   * Saves username and navigates to main app
   */
  const onContinue = async () => {
    const trimmedUsername = username.trim();
    
    if (!trimmedUsername) {
      Alert.alert('Username Required', 'Please enter a username to continue.');
      return;
    }

    // Trigger haptic feedback
    if (Platform.OS !== 'web') {
      try {
        await Haptics.selectionAsync();
      } catch (err) {
        console.log('Haptics not available:', err);
      }
    }

    try {
      console.log('🔵 BUTTON CLICKED - Starting login...');
      console.log('Will login with:', trimmedUsername);
      
      // Save username to AsyncStorage
      await AsyncStorage.setItem('username', trimmedUsername);
      
      // Use signIn from useAuth hook
      const result = await signIn(trimmedUsername);
      console.log('Login result:', result);
    } catch (err) {
      console.error('Login failed:', err);
      Alert.alert('Login Failed', 'Unable to save username. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Note: Background gradient is now applied globally in App.js */}

      {/* Wire-Drawing Animated Header with Floating Effect */}
      <Animated.View style={[styles.headerContainer, { 
        transform: [{ translateY: floatingY }]
      }]}>
        {/* Glow Effect Behind Text */}
        <Animated.View style={[styles.glowContainer, { opacity: glowOpacity }]}>
          <LinearGradient
            colors={['rgba(59, 130, 246, 0.3)', 'rgba(123, 97, 255, 0.3)', 'rgba(255, 106, 163, 0.3)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.glowBlur}
          />
        </Animated.View>

        {/* Wire-Drawing SVG Animation */}
        <Svg
          width={Math.min(SCREEN_WIDTH - 60, 450)}
          height={160}
          viewBox={VIEWBOX.viewBox}
          style={styles.svgContainer}
        >
          <Defs>
            {/* Multi-color gradient for stroke */}
            <SvgLinearGradient id="wireGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#3B82F6" stopOpacity="1" />
              <Stop offset="25%" stopColor="#7B61FF" stopOpacity="1" />
              <Stop offset="50%" stopColor="#FF6AA3" stopOpacity="1" />
              <Stop offset="75%" stopColor="#FF9A3E" stopOpacity="1" />
              <Stop offset="100%" stopColor="#FFD44D" stopOpacity="1" />
            </SvgLinearGradient>
          </Defs>

          {/* Subtle shadow path */}
          <G opacity="0.15" transform="translate(0, 2)">
            <Path
              d={NODELINK_PATH}
              stroke="#000"
              strokeWidth={10}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>

          {/* Animated gradient stroke path - no fill */}
          <AnimatedPath
            d={NODELINK_PATH}
            stroke="url(#wireGradient)"
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={`${NODELINK_PATH_LENGTH}, ${NODELINK_PATH_LENGTH}`}
            strokeDashoffset={progress.interpolate({
              inputRange: [0, 1],
              outputRange: [NODELINK_PATH_LENGTH, 0]
            })}
          />
        </Svg>
      </Animated.View>

      {/* Login Card - Fades in after animation */}
      <Animated.View style={[styles.card, { 
        opacity: boxOpacity,
        transform: [{ translateY: boxTranslateY }]
      }]}>
        <Text style={styles.title}>Welcome</Text>
        <Text style={styles.subtitle}>Enter your username to continue</Text>

        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder="Username"
          placeholderTextColor="#999"
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={onContinue}
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={onContinue}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#3B82F6', '#2563EB']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonText}>Continue</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Bottom hint text */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Real-time messaging • End-to-end encrypted</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent'
  },
  headerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 40
  },
  glowContainer: {
    position: 'absolute',
    width: SCREEN_WIDTH - 40,
    height: 180,
    borderRadius: 90
  },
  glowBlur: {
    flex: 1,
    borderRadius: 90,
    opacity: 0.6,
    ...Platform.select({
      ios: {
        shadowColor: '#7B61FF',
        shadowOpacity: 0.8,
        shadowRadius: 60,
        shadowOffset: { width: 0, height: 20 }
      },
      android: {
        elevation: 20
      }
    })
  },
  svgContainer: {
    zIndex: 10
  },

  card: {
    marginHorizontal: 28,
    marginBottom: 80,
    padding: 28,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    // iOS shadow
    ...Platform.select({
      ios: {
        shadowColor: '#3B82F6',
        shadowOpacity: 0.08,
        shadowRadius: 30,
        shadowOffset: { width: 0, height: 15 }
      },
      android: {
        elevation: 12
      }
    })
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 10,
    textAlign: 'center',
    letterSpacing: -0.5
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center'
  },
  input: {
    height: 56,
    borderWidth: 2,
    borderColor: '#E8EAF6',
    borderRadius: 14,
    paddingHorizontal: 18,
    marginBottom: 18,
    backgroundColor: '#F8F9FF',
    fontSize: 17,
    color: '#1a1a1a',
    fontWeight: '500'
  },
  button: {
    height: 56,
    borderRadius: 14,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#3B82F6',
        shadowOpacity: 0.3,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 }
      },
      android: {
        elevation: 6
      }
    })
  },
  buttonDisabled: {
    opacity: 0.5
  },
  buttonGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 18,
    letterSpacing: 0.3
  },
  loadingText: {
    marginTop: 12,
    textAlign: 'center',
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic'
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center'
  },
  footerText: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center'
  }
});
