import { Platform } from 'react-native';
import { ConstantsCompat as Constants } from '../utils/platform-compat';

const extra = Constants.expoConfig?.extra || Constants.manifest?.extra || {};

export const API_BASE =
  extra.API_BASE ||
  (__DEV__
    ? Platform.select({
        ios: 'http://localhost:4000/api',
        android: 'http://10.158.67.141:4000/api', // Use your PC's IP for real device
      })
    : 'https://api.nodelink.app/api');

export const SENTRY_DSN =
  extra.SENTRY_DSN ||
  (typeof process !== 'undefined' ? process.env.SENTRY_DSN : undefined) ||
  '';

export const API_URL = API_BASE.replace('/api', '');

export const WEBSOCKET_URL =
  extra.WEBSOCKET_URL ||
  (__DEV__
    ? Platform.select({
        ios: 'http://localhost:4000',
        android: 'http://10.0.2.2:4000',
      })
    : 'https://api.nodelink.app');

export default {
  API_BASE,
  API_URL,
  WEBSOCKET_URL,
  SENTRY_DSN,

  // App version
  VERSION: '1.0.0',

  // Feature flags
  FEATURES: {
    ENABLE_NOTIFICATIONS: true,
    ENABLE_OFFLINE_MODE: true,
    ENABLE_REACTIONS: true,
    ENABLE_VOICE_MESSAGES: true,
    ENABLE_DARK_MODE: true,
    ENABLE_CUSTOM_THEMES: true,
  },

  // Timeouts
  TYPING_INDICATOR_TIMEOUT: 5000, // 5 seconds
  MESSAGE_FETCH_LIMIT: 50,
};
