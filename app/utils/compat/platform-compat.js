/**
 * Platform Compatibility Layer
 * Provides cross-platform compatible interfaces for native modules
 */
import { Platform } from 'react-native';

// Local Authentication compatibility
export const LocalAuthenticationCompat = {
  hasHardwareAsync: async () => {
    if (Platform.OS === 'web') {
      return false;
    }
    
    try {
      const LocalAuthentication = require('expo-local-authentication');
      return await LocalAuthentication.hasHardwareAsync();
    } catch (error) {
      console.warn('Local Authentication not available', error);
      return false;
    }
  },
  
  isEnrolledAsync: async () => {
    if (Platform.OS === 'web') {
      return false;
    }
    
    try {
      const LocalAuthentication = require('expo-local-authentication');
      return await LocalAuthentication.isEnrolledAsync();
    } catch (error) {
      console.warn('Local Authentication not available', error);
      return false;
    }
  },
  
  authenticateAsync: async (options) => {
    if (Platform.OS === 'web') {
      return { success: true };
    }
    
    try {
      const LocalAuthentication = require('expo-local-authentication');
      return await LocalAuthentication.authenticateAsync(options);
    } catch (error) {
      console.warn('Local Authentication not available', error);
      return { success: false, error };
    }
  }
};

// Secure Store compatibility
export const SecureStoreCompat = {
  getItemAsync: async (key, options) => {
    if (Platform.OS === 'web') {
      try {
        const value = localStorage.getItem(key);
        return value;
      } catch (error) {
        console.warn('Secure storage not available on web', error);
        return null;
      }
    }
    
    try {
      const SecureStore = require('expo-secure-store');
      return await SecureStore.getItemAsync(key, options);
    } catch (error) {
      console.warn('Secure storage not available', error);
      return null;
    }
  },
  
  setItemAsync: async (key, value, options) => {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(key, value);
        return true;
      } catch (error) {
        console.warn('Secure storage not available on web', error);
        return false;
      }
    }
    
    try {
      const SecureStore = require('expo-secure-store');
      return await SecureStore.setItemAsync(key, value, options);
    } catch (error) {
      console.warn('Secure storage not available', error);
      return false;
    }
  },
  
  deleteItemAsync: async (key, options) => {
    if (Platform.OS === 'web') {
      try {
        localStorage.removeItem(key);
        return true;
      } catch (error) {
        console.warn('Secure storage not available on web', error);
        return false;
      }
    }
    
    try {
      const SecureStore = require('expo-secure-store');
      return await SecureStore.deleteItemAsync(key, options);
    } catch (error) {
      console.warn('Secure storage not available', error);
      return false;
    }
  }
};

// Document Picker compatibility
export const DocumentPickerCompat = {
  getDocumentAsync: async (options) => {
    if (Platform.OS === 'web') {
      return new Promise((resolve) => {
        // Create a temporary file input element
        const input = document.createElement('input');
        input.type = 'file';
        
        // Set accepted file types if provided
        if (options && options.type) {
          input.accept = options.type.join(',');
        }
        
        // Handle file selection
        input.onchange = (e) => {
          const file = e.target.files[0];
          if (!file) {
            resolve({ type: 'cancel' });
            return;
          }
          
          // Create a compatible result object
          resolve({
            type: 'success',
            uri: URL.createObjectURL(file),
            name: file.name,
            size: file.size,
            mimeType: file.type,
            file: file // Web-only property
          });
        };
        
        // Trigger file selection dialog
        input.click();
      });
    }
    
    try {
      const DocumentPicker = require('expo-document-picker');
      return await DocumentPicker.getDocumentAsync(options);
    } catch (error) {
      console.warn('Document picker not available', error);
      return { type: 'cancel', error };
    }
  }
};

// Location compatibility
export const LocationCompat = {
  requestForegroundPermissionsAsync: async () => {
    if (Platform.OS === 'web') {
      try {
        if (navigator.geolocation) {
          return { status: 'granted' };
        }
        return { status: 'denied' };
      } catch (error) {
        console.warn('Location permissions not available on web', error);
        return { status: 'denied', error };
      }
    }
    
    try {
      const Location = require('expo-location');
      return await Location.requestForegroundPermissionsAsync();
    } catch (error) {
      console.warn('Location not available', error);
      return { status: 'denied', error };
    }
  },
  
  getCurrentPositionAsync: async (options) => {
    if (Platform.OS === 'web') {
      return new Promise((resolve, reject) => {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              resolve({
                coords: {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                  altitude: position.coords.altitude,
                  accuracy: position.coords.accuracy,
                  altitudeAccuracy: position.coords.altitudeAccuracy,
                  heading: position.coords.heading,
                  speed: position.coords.speed
                },
                timestamp: position.timestamp
              });
            },
            (error) => {
              reject(error);
            },
            {
              enableHighAccuracy: options?.accuracy === 'high',
              timeout: options?.timeout || 15000,
              maximumAge: options?.maximumAge || 0
            }
          );
        } else {
          reject(new Error('Geolocation is not supported by this browser.'));
        }
      });
    }
    
    try {
      const Location = require('expo-location');
      return await Location.getCurrentPositionAsync(options);
    } catch (error) {
      console.warn('Location not available', error);
      throw error;
    }
  }
};

// Web-specific EventEmitter compatibility
export const EventEmitterCompat = Platform.OS === 'web'
  ? (() => {
      try {
        return require('eventemitter3');
      } catch (e) {
        // Fallback to basic event emitter implementation
        return class EventEmitter {
          constructor() {
            this.events = {};
          }
          on(event, listener) {
            if (!this.events[event]) this.events[event] = [];
            this.events[event].push(listener);
          }
          emit(event, ...args) {
            if (this.events[event]) {
              this.events[event].forEach(listener => listener(...args));
            }
          }
          off(event, listener) {
            if (this.events[event]) {
              this.events[event] = this.events[event].filter(l => l !== listener);
            }
          }
        };
      }
    })()
  : (() => {
      // For React Native, create a simple EventEmitter class
      return class EventEmitter {
        constructor() {
          this.events = {};
        }
        on(event, listener) {
          if (!this.events[event]) this.events[event] = [];
          this.events[event].push(listener);
        }
        emit(event, ...args) {
          if (this.events[event]) {
            this.events[event].forEach(listener => listener(...args));
          }
        }
        off(event, listener) {
          if (this.events[event]) {
            this.events[event] = this.events[event].filter(l => l !== listener);
          }
        }
      };
    })();

export default {
  LocalAuthenticationCompat,
  SecureStoreCompat,
  DocumentPickerCompat,
  LocationCompat,
  EventEmitterCompat,
  isWeb: Platform.OS === 'web',
  isNative: Platform.OS !== 'web'
};