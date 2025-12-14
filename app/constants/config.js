/**
 * config.js
 * Centralized configuration constants to replace hardcoded values
 */

// App Information
export const APP_CONFIG = {
  NAME: 'NodeLink',
  VERSION: '1.0.0',
  BUNDLE_ID: 'com.nodelink.app',
  SCHEME: 'nodelink',
};

// API Configuration
export const API_CONFIG = {
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  BASE_URL: __DEV__ 
    ? 'http://localhost:4000/api' 
    : 'https://api.nodelink.com/api',
  WEBSOCKET_URL: __DEV__ 
    ? 'ws://localhost:4000' 
    : 'wss://api.nodelink.com',
};

// Authentication Configuration
export const AUTH_CONFIG = {
  TOKEN_STORAGE_KEY: 'accessToken',
  REFRESH_TOKEN_STORAGE_KEY: 'refreshToken',
  USER_STORAGE_KEY: 'user',
  AUTO_LOGOUT_TIME: 24 * 60 * 60 * 1000, // 24 hours
  SESSION_CHECK_INTERVAL: 5 * 60 * 1000, // 5 minutes
  
  // Test credentials for development
  TEST_ACCOUNTS: [
    {
      login: ['darshan@gmail.com', 'darshan242', 'darshan'],
      password: 'test1234',
      user: {
        id: '1',
        email: 'darshan@gmail.com',
        username: 'darshan242',
        name: 'Darshan',
        avatar: null,
        createdAt: '2025-08-01T00:00:00.000Z',
      },
      tokens: {
        accessToken: 'local-dev-token-1',
        refreshToken: 'local-dev-refresh-token-1',
      }
    },
    {
      login: ['nc@gmail.com', 'nc'],
      password: 'test1234',
      user: {
        id: '2',
        email: 'nc@gmail.com',
        username: 'nc',
        name: 'NC',
        avatar: null,
        createdAt: '2025-08-15T00:00:00.000Z',
      },
      tokens: {
        accessToken: 'local-dev-token-2',
        refreshToken: 'local-dev-refresh-token-2',
      }
    }
  ]
};

// UI Configuration
export const UI_CONFIG = {
  ANIMATION: {
    DURATION: {
      FAST: 200,
      NORMAL: 300,
      SLOW: 500,
      SPLASH: 3000,
    },
    EASING: {
      IN: 'ease-in',
      OUT: 'ease-out',
      IN_OUT: 'ease-in-out',
      SPRING: 'spring',
    }
  },
  
  HAPTICS: {
    ENABLED: true,
    TYPES: {
      LIGHT: 'light',
      MEDIUM: 'medium',
      HEAVY: 'heavy',
      SUCCESS: 'success',
      WARNING: 'warning',
      ERROR: 'error',
    }
  },
  
  DIMENSIONS: {
    HEADER_HEIGHT: 56,
    TAB_BAR_HEIGHT: 60,
    BORDER_RADIUS: {
      SMALL: 8,
      MEDIUM: 12,
      LARGE: 16,
      ROUND: 50,
    },
    SPACING: {
      XS: 4,
      SM: 8,
      MD: 16,
      LG: 24,
      XL: 32,
      XXL: 48,
    }
  },
  
  TYPOGRAPHY: {
    FONT_FAMILIES: {
      REGULAR: 'Inter_400Regular',
      MEDIUM: 'Inter_500Medium',
      SEMIBOLD: 'Inter_600SemiBold',
      BOLD: 'Inter_700Bold',
    },
    FONT_SIZES: {
      XS: 12,
      SM: 14,
      MD: 16,
      LG: 18,
      XL: 20,
      XXL: 24,
      XXXL: 32,
    }
  }
};

// Media Configuration
export const MEDIA_CONFIG = {
  IMAGE: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    QUALITY: 0.8,
    ASPECT_RATIO: [1, 1],
    ALLOWED_TYPES: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
  },
  
  VIDEO: {
    MAX_SIZE: 50 * 1024 * 1024, // 50MB
    MAX_DURATION: 30, // 30 seconds
    QUALITY: 'medium',
    ALLOWED_TYPES: ['mp4', 'mov', 'avi'],
  },
  
  AUDIO: {
    MAX_SIZE: 10 * 1024 * 1024, // 10MB
    MAX_DURATION: 60, // 60 seconds
    QUALITY: 'medium',
    ALLOWED_TYPES: ['mp3', 'wav', 'm4a'],
  },
  
  DOCUMENT: {
    MAX_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: ['pdf', 'doc', 'docx', 'txt', 'rtf'],
  }
};

// Storage Keys
export const STORAGE_KEYS = {
  // Auth
  ACCESS_TOKEN: '@nodelink:accessToken',
  REFRESH_TOKEN: '@nodelink:refreshToken',
  USER_DATA: '@nodelink:userData',
  
  // Theme
  THEME: '@nodelink:theme',
  DARK_MODE: '@nodelink:darkMode',
  BACKGROUND: '@nodelink:background',
  CUSTOM_BACKGROUND: '@nodelink:customBackground',
  
  // Settings
  NOTIFICATIONS: '@nodelink:notifications',
  LANGUAGE: '@nodelink:language',
  CHAT_SETTINGS: '@nodelink:chatSettings',
  PRIVACY_SETTINGS: '@nodelink:privacySettings',
  
  // Cache
  CONVERSATIONS: '@nodelink:conversations',
  CONTACTS: '@nodelink:contacts',
  MEDIA_CACHE: '@nodelink:mediaCache',
};

// Notification Configuration
export const NOTIFICATION_CONFIG = {
  CHANNELS: {
    MESSAGES: {
      id: 'messages',
      name: 'Messages',
      description: 'New message notifications',
      importance: 'high',
      sound: true,
      vibrate: true,
    },
    CALLS: {
      id: 'calls',
      name: 'Calls',
      description: 'Incoming call notifications',
      importance: 'max',
      sound: true,
      vibrate: true,
    },
    UPDATES: {
      id: 'updates',
      name: 'Updates',
      description: 'App update notifications',
      importance: 'default',
      sound: false,
      vibrate: false,
    }
  },
  
  TYPES: {
    MESSAGE: 'message',
    CALL: 'call',
    UPDATE: 'update',
    SYSTEM: 'system',
  }
};

// Validation Rules
export const VALIDATION_RULES = {
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 20,
    PATTERN: /^[a-zA-Z0-9_]+$/,
    RESERVED: ['admin', 'root', 'system', 'api', 'www'],
  },
  
  PASSWORD: {
    MIN_LENGTH: 6,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: false,
    REQUIRE_LOWERCASE: false,
    REQUIRE_NUMBERS: false,
    REQUIRE_SYMBOLS: false,
  },
  
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    MAX_LENGTH: 254,
  },
  
  MESSAGE: {
    MAX_LENGTH: 4000,
    TRIM_WHITESPACE: true,
  },
  
  DISPLAY_NAME: {
    MIN_LENGTH: 1,
    MAX_LENGTH: 50,
    TRIM_WHITESPACE: true,
  }
};

// Performance Configuration
export const PERFORMANCE_CONFIG = {
  CACHE: {
    TTL: 5 * 60 * 1000, // 5 minutes
    MAX_SIZE: 100, // Maximum number of cached items
  },
  
  PAGINATION: {
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },
  
  DEBOUNCE: {
    SEARCH: 300,
    INPUT: 500,
    SCROLL: 100,
  },
  
  IMAGE_LOADING: {
    LAZY_THRESHOLD: 100, // pixels
    PLACEHOLDER_COLOR: '#f0f0f0',
    ERROR_RETRY_COUNT: 3,
  }
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK: {
    OFFLINE: 'You appear to be offline. Please check your connection.',
    TIMEOUT: 'Request timed out. Please try again.',
    SERVER_ERROR: 'Server error. Please try again later.',
    NOT_FOUND: 'The requested resource was not found.',
  },
  
  AUTH: {
    INVALID_CREDENTIALS: 'Invalid username or password.',
    SESSION_EXPIRED: 'Your session has expired. Please log in again.',
    ACCESS_DENIED: 'You do not have permission to access this resource.',
    ACCOUNT_LOCKED: 'Your account has been temporarily locked.',
  },
  
  VALIDATION: {
    REQUIRED_FIELD: 'This field is required.',
    INVALID_EMAIL: 'Please enter a valid email address.',
    PASSWORD_TOO_SHORT: `Password must be at least ${VALIDATION_RULES.PASSWORD.MIN_LENGTH} characters.`,
    USERNAME_INVALID: 'Username can only contain letters, numbers, and underscores.',
    MESSAGE_TOO_LONG: `Message cannot exceed ${VALIDATION_RULES.MESSAGE.MAX_LENGTH} characters.`,
  },
  
  MEDIA: {
    FILE_TOO_LARGE: 'File size exceeds the maximum limit.',
    INVALID_FORMAT: 'File format is not supported.',
    UPLOAD_FAILED: 'Failed to upload file. Please try again.',
    PERMISSION_DENIED: 'Permission denied to access media.',
  }
};

// Feature Flags
export const FEATURE_FLAGS = {
  ENABLE_PUSH_NOTIFICATIONS: true,
  ENABLE_MEDIA_MESSAGES: true,
  ENABLE_VOICE_MESSAGES: true,
  ENABLE_VIDEO_CALLS: false, // Not implemented yet
  ENABLE_LOCATION_SHARING: true,
  ENABLE_MESSAGE_REACTIONS: true,
  ENABLE_TYPING_INDICATORS: true,
  ENABLE_READ_RECEIPTS: true,
  ENABLE_DARK_MODE: true,
  ENABLE_CUSTOM_THEMES: true,
  ENABLE_BIOMETRIC_AUTH: false, // Not implemented yet
  ENABLE_ANALYTICS: __DEV__ ? false : true,
  ENABLE_CRASH_REPORTING: __DEV__ ? false : true,
};

// Development Configuration
export const DEV_CONFIG = {
  ENABLE_LOGGING: __DEV__,
  LOG_LEVEL: __DEV__ ? 'debug' : 'error',
  MOCK_API: false,
  BYPASS_AUTH: false,
  SHOW_PERFORMANCE_MONITOR: __DEV__,
  ENABLE_FLIPPER: __DEV__,
};

export default {
  APP_CONFIG,
  API_CONFIG,
  AUTH_CONFIG,
  UI_CONFIG,
  MEDIA_CONFIG,
  STORAGE_KEYS,
  NOTIFICATION_CONFIG,
  VALIDATION_RULES,
  PERFORMANCE_CONFIG,
  ERROR_MESSAGES,
  FEATURE_FLAGS,
  DEV_CONFIG,
};