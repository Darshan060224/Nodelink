/**
 * Haptic Feedback System
 * Provides tactile feedback for user interactions across the app
 */

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

class HapticFeedbackManager {
  constructor() {
    this.isEnabled = true;
    this.initialize();
  }

  async initialize() {
    // Check if haptics are supported on the device
    try {
      if (Platform.OS === 'ios') {
        // iOS devices generally support haptics
        this.isSupported = true;
      } else if (Platform.OS === 'android') {
        // Android support varies by device
        this.isSupported = true;
      } else {
        // Web and other platforms don't support haptics
        this.isSupported = false;
      }
    } catch (error) {
      console.warn('Haptic feedback initialization failed:', error);
      this.isSupported = false;
    }
  }

  setEnabled(enabled) {
    this.isEnabled = enabled;
  }

  isHapticSupported() {
    return this.isSupported && this.isEnabled;
  }

  // Light haptic feedback for subtle interactions
  async light() {
    if (!this.isHapticSupported()) return;
    
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.warn('Light haptic feedback failed:', error);
    }
  }

  // Medium haptic feedback for standard interactions
  async medium() {
    if (!this.isHapticSupported()) return;
    
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      console.warn('Medium haptic feedback failed:', error);
    }
  }

  // Heavy haptic feedback for important interactions
  async heavy() {
    if (!this.isHapticSupported()) return;
    
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (error) {
      console.warn('Heavy haptic feedback failed:', error);
    }
  }

  // Success haptic feedback
  async success() {
    if (!this.isHapticSupported()) return;
    
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.warn('Success haptic feedback failed:', error);
    }
  }

  // Warning haptic feedback
  async warning() {
    if (!this.isHapticSupported()) return;
    
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch (error) {
      console.warn('Warning haptic feedback failed:', error);
    }
  }

  // Error haptic feedback
  async error() {
    if (!this.isHapticSupported()) return;
    
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch (error) {
      console.warn('Error haptic feedback failed:', error);
    }
  }

  // Selection haptic feedback (iOS only)
  async selection() {
    if (!this.isHapticSupported()) return;
    
    try {
      if (Platform.OS === 'ios') {
        await Haptics.selectionAsync();
      } else {
        // Fallback to light impact on Android
        await this.light();
      }
    } catch (error) {
      console.warn('Selection haptic feedback failed:', error);
    }
  }

  // Convenience methods for common app interactions
  async onButtonPress() {
    await this.light();
  }

  async onButtonLongPress() {
    await this.medium();
  }

  async onSwipeAction() {
    await this.light();
  }

  async onPullToRefresh() {
    await this.selection();
  }

  async onMessageSent() {
    await this.success();
  }

  async onMessageFailed() {
    await this.error();
  }

  async onTabSwitch() {
    await this.selection();
  }

  async onSettingsChange() {
    await this.light();
  }

  async onDeleteAction() {
    await this.warning();
  }

  async onLikeReaction() {
    await this.light();
  }

  async onImageCapture() {
    await this.medium();
  }

  async onVoiceRecordStart() {
    await this.medium();
  }

  async onVoiceRecordStop() {
    await this.heavy();
  }

  async onIncomingMessage() {
    await this.light();
  }

  async onTypingStart() {
    await this.selection();
  }

  // Custom haptic patterns
  async customPattern(pattern) {
    if (!this.isHapticSupported()) return;
    
    try {
      for (const item of pattern) {
        const { type, delay = 0 } = item;
        
        if (delay > 0) {
          await new Promise(resolve => setTimeout(resolve, delay));
        }
        
        switch (type) {
          case 'light':
            await this.light();
            break;
          case 'medium':
            await this.medium();
            break;
          case 'heavy':
            await this.heavy();
            break;
          case 'success':
            await this.success();
            break;
          case 'warning':
            await this.warning();
            break;
          case 'error':
            await this.error();
            break;
          case 'selection':
            await this.selection();
            break;
          default:
            await this.light();
        }
      }
    } catch (error) {
      console.warn('Custom haptic pattern failed:', error);
    }
  }

  // Predefined patterns for complex interactions
  async doubleTapPattern() {
    await this.customPattern([
      { type: 'light' },
      { type: 'light', delay: 100 }
    ]);
  }

  async longPressPattern() {
    await this.customPattern([
      { type: 'medium' },
      { type: 'heavy', delay: 500 }
    ]);
  }

  async swipeDeletePattern() {
    await this.customPattern([
      { type: 'warning' },
      { type: 'light', delay: 200 }
    ]);
  }

  async messageReactionPattern() {
    await this.customPattern([
      { type: 'light' },
      { type: 'success', delay: 150 }
    ]);
  }
}

// Create singleton instance
const hapticFeedback = new HapticFeedbackManager();

export default hapticFeedback;

// Export individual methods for convenience
export const {
  light,
  medium,
  heavy,
  success,
  warning,
  error,
  selection,
  onButtonPress,
  onButtonLongPress,
  onSwipeAction,
  onPullToRefresh,
  onMessageSent,
  onMessageFailed,
  onTabSwitch,
  onSettingsChange,
  onDeleteAction,
  onLikeReaction,
  onImageCapture,
  onVoiceRecordStart,
  onVoiceRecordStop,
  onIncomingMessage,
  onTypingStart,
  customPattern,
  doubleTapPattern,
  longPressPattern,
  swipeDeletePattern,
  messageReactionPattern,
} = hapticFeedback;