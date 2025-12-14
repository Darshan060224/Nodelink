/**
 * Default user store for the NodeLink application
 * This is a development-only user store that securely loads test credentials
 * from AsyncStorage if available, or initializes with defaults if not.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { SecureStoreCompat as SecureStore } from '../utils/platform-compat';

import log from '../utils/logger';

// Key for storing test users
const TEST_USERS_KEY = 'nodelink_test_users';
const SECURE_STORE_KEY = 'nodelink_dev_credentials';

// Initial default users - will be stored in secure storage
const initialDefaultUsers = [
  {
    id: '1',
    email: 'darshan@gmail.com',
    username: 'darshan242',
    password: 'test1234',
    name: 'Darshan',
    avatar: null,
    createdAt: new Date('2025-08-01').toISOString(),
  },
  {
    id: '2',
    email: 'nc@gmail.com',
    username: 'nc',
    password: 'test1234',
    name: 'NC',
    avatar: null,
    createdAt: new Date('2025-08-15').toISOString(),
  },
];

// In-memory cache for users (without passwords)
let userCache = null;

/**
 * Initialize the user store by loading test users from secure storage
 * This should be called at app startup before any other user store functions
 */
export const initializeUserStore = async () => {
  try {
    let users = initialDefaultUsers;

    if (Platform.OS !== 'web') {
      // Try to load users from secure storage first
      if (SecureStore.isAvailableAsync()) {
        const storedUsers = await SecureStore.getItemAsync(SECURE_STORE_KEY);
        if (storedUsers) {
          users = JSON.parse(storedUsers);
          log.info('Loaded test users from secure storage');
        } else {
          // First time: store the initial users
          await SecureStore.setItemAsync(
            SECURE_STORE_KEY,
            JSON.stringify(initialDefaultUsers)
          );
          log.info('Initialized test users in secure storage');
        }
      } else {
        // Fall back to AsyncStorage if SecureStore is not available
        const storedUsers = await AsyncStorage.getItem(TEST_USERS_KEY);
        if (storedUsers) {
          users = JSON.parse(storedUsers);
          log.info('Loaded test users from AsyncStorage');
        } else {
          // First time: store the initial users
          await AsyncStorage.setItem(
            TEST_USERS_KEY,
            JSON.stringify(initialDefaultUsers)
          );
          log.info('Initialized test users in AsyncStorage');
        }
      }
    }

    // Cache users for faster access (without passwords)
    userCache = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    return users;
  } catch (error) {
    log.error('Failed to initialize user store:', error);
    return initialDefaultUsers;
  }
};

/**
 * Get all test users with their passwords (only for internal functions)
 * @private
 */
const getTestUsers = async () => {
  try {
    if (Platform.OS !== 'web') {
      if (SecureStore.isAvailableAsync()) {
        const storedUsers = await SecureStore.getItemAsync(SECURE_STORE_KEY);
        return storedUsers ? JSON.parse(storedUsers) : initialDefaultUsers;
      } else {
        const storedUsers = await AsyncStorage.getItem(TEST_USERS_KEY);
        return storedUsers ? JSON.parse(storedUsers) : initialDefaultUsers;
      }
    }
    return initialDefaultUsers;
  } catch (error) {
    log.error('Error getting test users:', error);
    return initialDefaultUsers;
  }
};

/**
 * Find a user by their credentials (email/username and password)
 * @param {string} identifier - Email or username
 * @param {string} password - User's password
 * @returns {Promise<object|null>} User object or null if not found
 */
export const findUserByCredentials = async (identifier, password) => {
  log.info(`Attempting to find user by credentials: ${identifier}`);

  if (!identifier || !password) {
    log.warn('Missing identifier or password');
    return null;
  }

  const users = await getTestUsers();
  log.info(`Found ${users.length} test users`);

  // Debug log all users (except passwords)
  users.forEach(user => {
    log.info(`Available user: ${user.email} / ${user.username}`);
  });

  // Special handling for test accounts
  const isTestAccount =
    identifier === 'darshan' ||
    identifier === 'darshan242' ||
    identifier === 'darshan@gmail.com' ||
    identifier === 'nc' ||
    identifier === 'nc@gmail.com';

  let user;
  if (isTestAccount) {
    // For test accounts, be more lenient with matching
    if (
      identifier === 'darshan' ||
      identifier === 'darshan242' ||
      identifier === 'darshan@gmail.com'
    ) {
      // Find the darshan user regardless of exact identifier format
      user = users.find(
        u => u.username === 'darshan242' && u.password === password
      );
      log.info('Using test account matching for darshan');
    } else if (identifier === 'nc' || identifier === 'nc@gmail.com') {
      // Find the nc user regardless of exact identifier format
      user = users.find(u => u.username === 'nc' && u.password === password);
      log.info('Using test account matching for nc');
    }
  } else {
    // Regular account matching
    user = users.find(
      u =>
        (u.email === identifier || u.username === identifier) &&
        u.password === password
    );
  }

  if (user) {
    log.info(`Found matching user: ${user.username}`);
    // Return a copy without the password
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  log.warn(`No matching user found for: ${identifier}`);
  return null;
};

/**
 * Find a user by their ID
 * @param {string} userId - User ID
 * @returns {Promise<object|null>} User object or null if not found
 */
export const findUserById = async userId => {
  // Use cache if available for better performance
  if (userCache) {
    return userCache.find(user => user.id === userId) || null;
  }

  const users = await getTestUsers();
  const user = users.find(user => user.id === userId);

  if (user) {
    // Return a copy without the password
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  return null;
};

/**
 * Get all users (without passwords)
 * @returns {Promise<Array>} Array of user objects without passwords
 */
export const getAllUsers = async () => {
  // Use cache if available
  if (userCache) {
    return [...userCache];
  }

  const users = await getTestUsers();
  return users.map(user => {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  });
};

// Export the default object
export default {
  initializeUserStore,
  findUserByCredentials,
  findUserById,
  getAllUsers,
};
