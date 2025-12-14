// mobile/app/components/GradientBackground.tsx
/**
 * Global Gradient Background Component
 * 
 * Premium soft pastel pink-blue gradient used throughout the NodeLink app.
 * This creates a consistent, elegant aesthetic across all screens.
 * 
 * Gradient: Soft baby blue (#E7F0FF) → Warm pink (#F7E5EF)
 * Style: Apple-inspired, diagonal flow
 */

import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface GradientBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function GradientBackground({ children, style }: GradientBackgroundProps) {
  return (
    <LinearGradient
      colors={['#E7F0FF', '#F7E5EF']}
      start={{ x: 0.3, y: 0 }}
      end={{ x: 0.7, y: 1 }}
      style={[styles.container, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  }
});
