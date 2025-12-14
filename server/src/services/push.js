const EXPO_API_URL = 'https://exp.host/--/api/v2/push/send';
import log from '../utils/logger.js';

export const sendPushNotification = async (expoPushToken, title, body, data = {}) => {
  if (!expoPushToken || !expoPushToken.startsWith('ExponentPushToken')) {
    log.warn('Invalid Expo push token');
    return;
  }

  const message = {
    to: expoPushToken,
    sound: 'default',
    title: title,
    body: body,
    data: data,
    badge: 1
  };

  try {
    const response = await fetch(EXPO_API_URL, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.EXPO_ACCESS_TOKEN}`
      },
      body: JSON.stringify(message)
    });

    const result = await response.json();
    
    if (result.data?.[0]?.status === 'error') {
      log.error('Push notification error:', result.data[0]);
    }
    
    return result;
  } catch (error) {
    log.error('Failed to send push notification:', error);
  }
};
