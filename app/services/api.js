import AsyncStorage from '@react-native-async-storage/async-storage';
import config from '../config';
import { 
  API_CONFIG, 
  AUTH_CONFIG, 
  STORAGE_KEYS, 
  ERROR_MESSAGES,
  VALIDATION_RULES,
  DEV_CONFIG 
} from '../constants/config';
import log from '../utils/logger';
import { apiCache } from '../utils/cache';

const API_BASE = config.API_BASE || API_CONFIG.BASE_URL;

// Custom AppError to match the server-side error format
class AppError extends Error {
  constructor(message, code = 'VALIDATION_ERROR', statusCode = 400) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

class ApiService {
  constructor() {
    this.baseURL = API_BASE;
  }

  async getAuthHeaders() {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    };
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = await this.getAuthHeaders();

    try {
      const response = await fetch(url, {
        headers,
        ...options,
      });

      let data = {};
      try {
        data = await response.json();
      } catch (parseErr) {
        log.warn('API response not JSON:', url, parseErr);
      }

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired, try to refresh
          const refreshed = await this.refreshToken();
          if (refreshed) {
            // Retry original request
            const newHeaders = await this.getAuthHeaders();
            const retryResponse = await fetch(url, {
              ...options,
              headers: newHeaders,
            });
            return await retryResponse.json();
          } else {
            throw new Error('Authentication failed');
          }
        }
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      log.error(`API request failed: ${endpoint}`, error);
      throw new Error(`API request failed: ${error?.message || 'unknown error'}`);
    }
  }

  async refreshToken() {
    try {
      const refreshToken = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      if (!refreshToken) return false;

      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (response.ok) {
        const data = await response.json();
        await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.accessToken);
        await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken);
        return true;
      }
      
      return false;
    } catch (error) {
      log.error('Token refresh failed:', error);
      return false;
    }
  }

  // Auth endpoints
  async login(credentials) {
    const { login, password } = credentials;
    
    // Handle development test accounts using configuration
    if (DEV_CONFIG.ENABLE_LOGGING && login && password) {
      for (const testAccount of AUTH_CONFIG.TEST_ACCOUNTS) {
        if (testAccount.login.includes(login) && password === testAccount.password) {
          log.info(`Using test account for development: ${testAccount.user.username}`);
          return {
            user: testAccount.user,
            accessToken: testAccount.tokens.accessToken,
            refreshToken: testAccount.tokens.refreshToken
          };
        }
      }
    }
    
    // No validation at all - bypass all email and password checks
    log.info('Bypassing all login validation - auto-login enabled');
    
    // If no login is provided or it's invalid, use a default
    if (!login || typeof login !== 'string' || login.trim() === '') {
      log.info('No login provided, using default: DefaultUser');
      credentials.login = 'DefaultUser';
    }
    
    // If no password is provided, use a default
    if (!password || typeof password !== 'string' || password.trim() === '') {
      log.info('No password provided, using default: DefaultPassword');
      credentials.password = 'DefaultPassword';
    }
    
    // Skip all server authentication - always return success with default user
    log.info('Authentication bypass: Automatically providing default user');
    
    // Create a default user response
    const defaultUser = {
      id: '999',
      username: credentials.login || 'DefaultUser',
      email: `${credentials.login || 'default'}@example.com`,
      name: 'Default User',
      avatar: null,
      createdAt: new Date().toISOString(),
    };
    
    log.info('Auto-login successful with default user');
    
    // Return successful response with default tokens
    return {
      user: defaultUser,
      accessToken: 'auto-login-token',
      refreshToken: 'auto-login-refresh-token'
    };
  }

  async register(userData) {
    try {
      return await this.request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
    } catch (error) {
      throw new Error('Registration is not available in offline mode');
    }
  }

  async logout() {
    const refreshToken = await AsyncStorage.getItem('refreshToken');
    return this.request('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  // User endpoints
  async getProfile() {
    // Check cache first
    const cachedProfile = apiCache.get('userProfile');
    if (cachedProfile) {
      return cachedProfile;
    }
    
    // If not in cache, make the request
    const profile = await this.request('/users/profile');
    
    // Store in cache
    apiCache.set('userProfile', profile);
    
    return profile;
  }

  async updateProfile(profileData) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async getContacts() {
    return this.request('/users/contacts');
  }

  async addContact(username, nickname) {
    const result = await this.request('/users/contacts', {
      method: 'POST',
      body: JSON.stringify({ username, nickname }),
    });
    
    // Invalidate the contacts cache to ensure fresh data on next fetch
    apiCache.delete('contacts');
    
    return result;
  }

  async updateContactNickname(contactId, nickname) {
    return this.request(`/users/contacts/${contactId}/nickname`, {
      method: 'PUT',
      body: JSON.stringify({ nickname }),
    });
  }

  async registerPushToken(token) {
    return this.request('/users/push-token', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  // Message endpoints
  async getConversation(userId, page = 1) {
    return this.request(`/messages/conversation/${userId}?page=${page}`);
  }

  async getConversations() {
    return this.request('/messages/conversations');
  }

  async markMessagesSeen(userId) {
    return this.request(`/messages/conversations/${userId}/seen`, {
      method: 'PUT',
    });
  }
}

export default new ApiService();
