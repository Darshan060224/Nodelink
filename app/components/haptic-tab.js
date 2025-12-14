/**
 * haptic-tab.js
 * Custom tab bar with haptic feedback for a more engaging user experience
 */

import React from 'react';
import { 
  View, 
  TouchableOpacity, 
  StyleSheet, 
  Platform,
  Animated
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './ui';
import { useTheme } from '../theme/ThemeProvider';

export const HapticTabBar = ({ state, descriptors, navigation }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  
  return (
    <View style={[
      styles.container, 
      { 
        backgroundColor: colors.background,
        borderTopColor: colors.border,
        paddingBottom: insets.bottom,
      }
    ]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            // Provide haptic feedback on tab change
            if (Platform.OS === 'ios') {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            } else {
              Haptics.selectionAsync();
            }
            
            navigation.navigate(route.name);
          }
        };

        const inputRange = state.routes.map((_, i) => i);
        const opacity = Animated.interpolate(state.position, {
          inputRange,
          outputRange: inputRange.map(i => (i === index ? 1 : 0.5)),
        });

        const scale = Animated.interpolate(state.position, {
          inputRange,
          outputRange: inputRange.map(i => (i === index ? 1.1 : 1)),
        });

        return (
          <TouchableOpacity
            key={index}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            style={styles.tabButton}
          >
            <Animated.View
              style={[
                styles.tabContent,
                { 
                  opacity,
                  transform: [{ scale }],
                }
              ]}
            >
              {options.tabBarIcon && 
                options.tabBarIcon({ 
                  color: isFocused ? colors.primary : colors.textSecondary, 
                  size: 24 
                })
              }
              <Text 
                style={[
                  styles.label,
                  { 
                    color: isFocused ? colors.primary : colors.textSecondary,
                    marginTop: 2,
                  }
                ]}
              >
                {label}
              </Text>
            </Animated.View>
            
            {isFocused && (
              <Animated.View 
                style={[
                  styles.indicator,
                  { backgroundColor: colors.primary }
                ]} 
              />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    textAlign: 'center',
  },
  indicator: {
    position: 'absolute',
    top: -1,
    width: 30,
    height: 3,
    borderRadius: 2,
  },
});