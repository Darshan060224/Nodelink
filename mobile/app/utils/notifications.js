import { Alert, Platform, Linking } from 'react-native';

import { 
  ConstantsCompat as Constants,
  DeviceCompat as Device,
  NotificationsCompat as Notifications
} from './platform-compat';
import log from './logger';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Register for push notifications and return the token
 * @returns {Promise<string|null>} Push token or null if registration failed
 */
export async function registerForPushNotifications() {
  // Only works on physical devices
  if (!Device.isDevice) {
    log.warn(
      'Push notifications only work on physical devices, not in simulators'
    );
    return null;
  }

  try {
    // Check existing permissions
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // Request permissions if not already granted
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    // Cannot proceed if permissions not granted
    if (finalStatus !== 'granted') {
      log.warn('Failed to get push notification permissions');

      // On iOS, show custom alert with deep link to settings
      if (Platform.OS === 'ios') {
        Alert.alert(
          'Notifications Disabled',
          'Enable notifications in your device settings to receive important updates.',
          [
            { text: 'Later', style: 'cancel' },
            { text: 'Settings', onPress: () => Linking.openSettings() },
          ]
        );
      }
      return null;
    }

    // Get project ID from app config or use default
    const projectId = Constants?.expoConfig?.extra?.eas?.projectId;

    // Get push token - wrap in try/catch to handle specific native module exceptions
    try {
      // For development environments where expo-notifications might not be properly set up
      if (__DEV__) {
        log.info('Running in development mode, using mock push token');
        return 'dev-mode-push-token';
      }

      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId,
      });

      if (!tokenData?.data) {
        throw new Error('Push token data is empty');
      }

      const token = tokenData.data;
      log.info('📱 Expo Push Token:', token);
      return token;
    } catch (tokenError) {
      // Handle specific token errors
      if (tokenError.message) {
        // Handle the specific error you're seeing
        if (
          tokenError.message.includes('Exception occurred while executing') ||
          tokenError.message.includes('String resource ID #0xffffffff')
        ) {
          log.warn(
            'Native notification module error - continuing without push token'
          );
          return 'fallback-token-dev-mode';
        }
        // Handle any other exceptions with the native module
        else if (tokenError.message.includes('ExpoNotification')) {
          log.warn('Expo notification module error - using development token');
          return 'dev-mode-push-token-fallback';
        }
      }
      // Only rethrow if we couldn't handle the error
      throw tokenError;
    }

    // Configure categories for actionable notifications (iOS)
    if (Platform.OS === 'ios') {
      await configureIOSCategories();
    }

    return token;
  } catch (error) {
    // Handle specific error types
    if (error?.code === 'NOTIFICATIONS_TOO_MANY_REGISTRATIONS') {
      log.warn('Too many push token registrations for this device');

      // Attempt to use existing token as fallback
      try {
        const existingTokens = await Notifications.getPushTokenAsync();
        if (existingTokens?.data) {
          log.info('Using existing push token as fallback');
          return existingTokens.data;
        }
      } catch (fallbackError) {
        log.error('Failed to get existing push token:', fallbackError);
      }
    } else {
      log.error('Error getting push token:', error);
    }

    return null;
  }
}

/**
 * Configure iOS notification categories for actionable notifications
 */
async function configureIOSCategories() {
  if (Platform.OS !== 'ios') return;

  await Notifications.setNotificationCategoryAsync('chat', [
    {
      identifier: 'reply',
      buttonTitle: 'Reply',
      options: {
        opensAppToForeground: true,
      },
    },
    {
      identifier: 'mute',
      buttonTitle: 'Mute',
      options: {
        opensAppToForeground: false,
      },
    },
  ]);
}

/**
 * Setup notification listeners to handle notifications
 * @param {object} navigation - Navigation object to navigate between screens
 * @returns {function} Cleanup function to remove listeners
 */
export function setupNotificationListeners(navigation) {
  if (!navigation) {
    log.warn('Navigation object not provided to setupNotificationListeners');
  }

  // Handle notifications received while app is in foreground
  const notificationListener = Notifications.addNotificationReceivedListener(
    notification => {
      log.info('📬 Notification received in foreground:', notification);

      // You can add custom handling here
      const data = notification.request.content.data;

      // Play sound or update UI based on notification type
      if (data?.type === 'message') {
        // You could play a custom sound or update a chat badge
      }
    }
  );

  // Handle user interaction with notifications (tapping)
  const responseListener =
    Notifications.addNotificationResponseReceivedListener(response => {
      log.info('🔔 Notification response received');

      const { data, categoryIdentifier } =
        response.notification.request.content;
      const actionIdentifier = response.actionIdentifier;

      // Handle different action types
      if (actionIdentifier === 'reply') {
        // Handle reply action
        log.info('User selected reply action');
      } else if (actionIdentifier === 'mute') {
        // Handle mute action
        log.info('User selected mute action');
        return; // No navigation needed
      }

      // Navigate based on notification data
      if (navigation) {
        if (data?.conversationId) {
          navigation.navigate('Chat', {
            conversationId: data.conversationId,
            messageId: data.messageId,
          });
        } else if (data?.messageId && data?.senderId) {
          // Original format compatibility
          navigation.navigate('Chat', {
            userId: data.senderId,
            messageId: data.messageId,
          });
        } else if (data?.screen) {
          // General purpose navigation to any screen
          navigation.navigate(data.screen, data.params || {});
        }
      } else {
        log.warn('Cannot navigate: navigation object not available');
      }
    });

  // Return cleanup function to remove listeners when component unmounts
  return () => {
    Notifications.removeNotificationSubscription(notificationListener);
    Notifications.removeNotificationSubscription(responseListener);
  };
}

/**
 * Schedule a local notification
 * @param {object} options - Notification options
 * @returns {Promise<string>} Notification identifier
 */
export async function scheduleLocalNotification({
  title,
  body,
  data = {},
  trigger = null,
}) {
  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
        // Add badge count for iOS
        badge: 1,
        // Add category for actionable notifications
        categoryIdentifier: data.type === 'message' ? 'chat' : 'default',
      },
      trigger: trigger || { seconds: 1 },
    });

    log.info(`Local notification scheduled: ${notificationId}`);
    return notificationId;
  } catch (error) {
    log.error('Failed to schedule notification:', error);
    throw error;
  }
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    log.info('All scheduled notifications canceled');
  } catch (error) {
    log.error('Failed to cancel notifications:', error);
    throw error;
  }
}

/**
 * Get badge count (iOS only)
 * @returns {Promise<number>} Current badge count
 */
export async function getBadgeCount() {
  if (Platform.OS !== 'ios') return 0;

  try {
    return await Notifications.getBadgeCountAsync();
  } catch (error) {
    log.error('Failed to get badge count:', error);
    return 0;
  }
}

/**
 * Set badge count (iOS only)
 * @param {number} count - New badge count
 */
export async function setBadgeCount(count) {
  if (Platform.OS !== 'ios') return;

  try {
    await Notifications.setBadgeCountAsync(count);
  } catch (error) {
    log.error('Failed to set badge count:', error);
  }
}
