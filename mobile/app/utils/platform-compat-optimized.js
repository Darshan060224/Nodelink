/**
 * Platform Compatibility Layer - Optimized Version
 * Provides cross-platform compatible interfaces for native modules
 * with improved error handling and performance
 */

import { Platform } from 'react-native';

// Centralized module loader with caching
const moduleCache = new Map();

// Static module loading to avoid Metro bundler issues
const getModule = (moduleName, fallback = null) => {
  if (moduleCache.has(moduleName)) {
    return moduleCache.get(moduleName);
  }

  let module = null;
  try {
    switch (moduleName) {
      case 'eventemitter3':
        module = require('eventemitter3');
        break;
      case 'expo-local-authentication':
        module = require('expo-local-authentication');
        break;
      case 'expo-document-picker':
        module = require('expo-document-picker');
        break;
      case 'expo-location':
        module = require('expo-location');
        break;
      case 'expo-secure-store':
        module = require('expo-secure-store');
        break;
      case 'expo-av':
        module = require('expo-av');
        break;
      default:
        throw new Error(`Module ${moduleName} not supported in static loading`);
    }
    moduleCache.set(moduleName, module);
    return module;
  } catch (error) {
    console.warn(`Module ${moduleName} not available:`, error.message);
    moduleCache.set(moduleName, fallback);
    return fallback;
  }
};

// Enhanced EventEmitter with better performance
class CompatEventEmitter {
  constructor() {
    this.events = new Map();
    this.maxListeners = 10;
  }

  on(event, listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('Listener must be a function');
    }

    if (!this.events.has(event)) {
      this.events.set(event, []);
    }

    const listeners = this.events.get(event);
    if (listeners.length >= this.maxListeners) {
      console.warn(`MaxListenersExceededWarning: Possible EventEmitter memory leak detected. ${listeners.length + 1} ${event} listeners added.`);
    }

    listeners.push(listener);
    return this;
  }

  once(event, listener) {
    const onceWrapper = (...args) => {
      this.off(event, onceWrapper);
      listener.apply(this, args);
    };
    return this.on(event, onceWrapper);
  }

  emit(event, ...args) {
    const listeners = this.events.get(event);
    if (!listeners || listeners.length === 0) return false;

    // Use setImmediate for better performance on large listener lists
    if (listeners.length > 5) {
      setImmediate(() => {
        listeners.forEach(listener => {
          try {
            listener.apply(this, args);
          } catch (error) {
            console.error('Error in event listener:', error);
          }
        });
      });
    } else {
      listeners.forEach(listener => {
        try {
          listener.apply(this, args);
        } catch (error) {
          console.error('Error in event listener:', error);
        }
      });
    }
    return true;
  }

  off(event, listenerToRemove) {
    const listeners = this.events.get(event);
    if (!listeners) return this;

    if (!listenerToRemove) {
      this.events.delete(event);
      return this;
    }

    const index = listeners.indexOf(listenerToRemove);
    if (index !== -1) {
      listeners.splice(index, 1);
      if (listeners.length === 0) {
        this.events.delete(event);
      }
    }
    return this;
  }

  removeAllListeners(event) {
    if (event) {
      this.events.delete(event);
    } else {
      this.events.clear();
    }
    return this;
  }

  listenerCount(event) {
    const listeners = this.events.get(event);
    return listeners ? listeners.length : 0;
  }

  setMaxListeners(n) {
    this.maxListeners = n;
    return this;
  }
}

// Web-specific EventEmitter compatibility
export const EventEmitterCompat = Platform.OS === 'web'
  ? getModule('eventemitter3', CompatEventEmitter)
  : CompatEventEmitter;

// Local Authentication with enhanced error handling
export const LocalAuthenticationCompat = {
  hasHardwareAsync: async () => {
    if (Platform.OS === 'web') {
      // Check for WebAuthn support
      return !!(navigator.credentials && navigator.credentials.create);
    }
    
    try {
      const LocalAuthentication = getModule('expo-local-authentication');
      return LocalAuthentication ? await LocalAuthentication.hasHardwareAsync() : false;
    } catch (error) {
      console.warn('Local Authentication hardware check failed:', error);
      return false;
    }
  },
  
  isEnrolledAsync: async () => {
    if (Platform.OS === 'web') {
      // For web, we can't really check enrollment, so return a reasonable default
      return false;
    }
    
    try {
      const LocalAuthentication = getModule('expo-local-authentication');
      return LocalAuthentication ? await LocalAuthentication.isEnrolledAsync() : false;
    } catch (error) {
      console.warn('Local Authentication enrollment check failed:', error);
      return false;
    }
  },
  
  authenticateAsync: async (options = {}) => {
    if (Platform.OS === 'web') {
      // Web fallback - could implement WebAuthn here
      return { success: false, error: 'Biometric authentication not available on web' };
    }
    
    try {
      const LocalAuthentication = getModule('expo-local-authentication');
      if (!LocalAuthentication) {
        return { success: false, error: 'Local authentication module not available' };
      }
      
      return await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to continue',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
        ...options,
      });
    } catch (error) {
      console.warn('Local Authentication failed:', error);
      return { success: false, error: error.message };
    }
  },
};

// Document Picker with better file handling
export const DocumentPickerCompat = {
  getDocumentAsync: async (options = {}) => {
    if (Platform.OS === 'web') {
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = options.multiple || false;
        
        if (options.type) {
          // Convert Expo document types to web MIME types
          const mimeTypes = {
            '*/*': '*/*',
            'image/*': 'image/*',
            'video/*': 'video/*',
            'audio/*': 'audio/*',
            'application/pdf': 'application/pdf',
          };
          input.accept = mimeTypes[options.type] || options.type;
        }
        
        input.onchange = (event) => {
          const files = Array.from(event.target.files);
          if (files.length === 0) {
            resolve({ type: 'cancel' });
            return;
          }
          
          const file = files[0];
          const result = {
            type: 'success',
            name: file.name,
            size: file.size,
            uri: URL.createObjectURL(file),
            mimeType: file.type,
            file: file, // Include the actual file object for web
          };
          
          if (options.multiple) {
            result.files = files.map(f => ({
              name: f.name,
              size: f.size,
              uri: URL.createObjectURL(f),
              mimeType: f.type,
              file: f,
            }));
          }
          
          resolve(result);
        };
        
        input.oncancel = () => resolve({ type: 'cancel' });
        input.click();
      });
    }
    
    try {
      const DocumentPicker = getModule('expo-document-picker');
      if (!DocumentPicker) {
        return { type: 'cancel', error: 'Document picker not available' };
      }
      
      return await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        ...options,
      });
    } catch (error) {
      console.warn('Document picker failed:', error);
      return { type: 'cancel', error: error.message };
    }
  },
};

// Location services with enhanced error handling and caching
let locationCache = null;
let locationCacheTime = 0;
const LOCATION_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const LocationCompat = {
  requestForegroundPermissionsAsync: async () => {
    if (Platform.OS === 'web') {
      return new Promise((resolve) => {
        if (!navigator.geolocation) {
          resolve({ status: 'denied', error: 'Geolocation not supported' });
          return;
        }
        
        // Check if permission is already granted
        if (navigator.permissions) {
          navigator.permissions.query({ name: 'geolocation' }).then((result) => {
            resolve({ status: result.state === 'granted' ? 'granted' : 'denied' });
          }).catch(() => {
            resolve({ status: 'denied' });
          });
        } else {
          resolve({ status: 'granted' }); // Assume granted for older browsers
        }
      });
    }
    
    try {
      const Location = getModule('expo-location');
      return Location ? await Location.requestForegroundPermissionsAsync() : { status: 'denied' };
    } catch (error) {
      console.warn('Location permission request failed:', error);
      return { status: 'denied', error: error.message };
    }
  },
  
  getCurrentPositionAsync: async (options = {}) => {
    const accuracy = options.accuracy || 'high';
    const timeout = options.timeout || 10000;
    
    // Check cache first
    if (locationCache && Date.now() - locationCacheTime < LOCATION_CACHE_DURATION) {
      return locationCache;
    }
    
    if (Platform.OS === 'web') {
      return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          const mockLocation = {
            coords: {
              latitude: 37.7749,
              longitude: -122.4194,
              altitude: null,
              accuracy: 5000,
              altitudeAccuracy: null,
              heading: null,
              speed: null,
            },
            timestamp: Date.now(),
          };
          locationCache = mockLocation;
          locationCacheTime = Date.now();
          resolve(mockLocation);
          return;
        }
        
        const geoOptions = {
          enableHighAccuracy: accuracy === 'high',
          timeout,
          maximumAge: 300000, // 5 minutes
        };
        
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const result = {
              coords: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                altitude: position.coords.altitude,
                accuracy: position.coords.accuracy,
                altitudeAccuracy: position.coords.altitudeAccuracy,
                heading: position.coords.heading,
                speed: position.coords.speed,
              },
              timestamp: position.timestamp,
            };
            locationCache = result;
            locationCacheTime = Date.now();
            resolve(result);
          },
          (error) => {
            console.warn('Geolocation error:', error);
            const mockLocation = {
              coords: {
                latitude: 37.7749,
                longitude: -122.4194,
                altitude: null,
                accuracy: 5000,
                altitudeAccuracy: null,
                heading: null,
                speed: null,
              },
              timestamp: Date.now(),
            };
            locationCache = mockLocation;
            locationCacheTime = Date.now();
            resolve(mockLocation);
          }
        );
      });
    }
    
    try {
      const Location = getModule('expo-location');
      if (!Location) {
        throw new Error('Location module not available');
      }
      
      const result = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout,
        ...options,
      });
      
      locationCache = result;
      locationCacheTime = Date.now();
      return result;
    } catch (error) {
      console.warn('Location request failed:', error);
      const mockLocation = {
        coords: {
          latitude: 37.7749,
          longitude: -122.4194,
          altitude: null,
          accuracy: 5000,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      };
      locationCache = mockLocation;
      locationCacheTime = Date.now();
      return mockLocation;
    }
  },
  
  reverseGeocodeAsync: async (location) => {
    if (Platform.OS === 'web') {
      // For web, return a basic mock or integrate with a geocoding service
      return [{
        name: 'Web Location',
        street: null,
        city: 'Web City',
        region: 'Web Region',
        country: 'Web Country',
        postalCode: null,
        isoCountryCode: 'WB',
      }];
    }
    
    try {
      const Location = getModule('expo-location');
      return Location ? await Location.reverseGeocodeAsync(location) : [];
    } catch (error) {
      console.warn('Reverse geocoding failed:', error);
      return [{
        name: 'Unknown Location',
        street: null,
        city: null,
        region: null,
        country: null,
        postalCode: null,
        isoCountryCode: null,
      }];
    }
  },
};

// Secure Store with encryption for web
export const SecureStoreCompat = {
  setItemAsync: async (key, value, options = {}) => {
    if (Platform.OS === 'web') {
      try {
        // Use sessionStorage for more secure web storage
        const storage = options.keychainService === 'session' ? sessionStorage : localStorage;
        
        // Simple obfuscation for web (not real encryption, but better than plain text)
        const obfuscated = btoa(encodeURIComponent(value));
        storage.setItem(`secure_${key}`, obfuscated);
        return;
      } catch (error) {
        console.warn('Web secure storage failed:', error);
        throw error;
      }
    }
    
    try {
      const SecureStore = getModule('expo-secure-store');
      if (!SecureStore) {
        throw new Error('Secure store not available');
      }
      
      return await SecureStore.setItemAsync(key, value, options);
    } catch (error) {
      console.warn('Secure store set failed:', error);
      throw error;
    }
  },
  
  getItemAsync: async (key, options = {}) => {
    if (Platform.OS === 'web') {
      try {
        const storage = options.keychainService === 'session' ? sessionStorage : localStorage;
        const stored = storage.getItem(`secure_${key}`);
        
        if (!stored) return null;
        
        // Decode the obfuscated value
        return decodeURIComponent(atob(stored));
      } catch (error) {
        console.warn('Web secure storage retrieval failed:', error);
        return null;
      }
    }
    
    try {
      const SecureStore = getModule('expo-secure-store');
      return SecureStore ? await SecureStore.getItemAsync(key, options) : null;
    } catch (error) {
      console.warn('Secure store get failed:', error);
      return null;
    }
  },
  
  deleteItemAsync: async (key, options = {}) => {
    if (Platform.OS === 'web') {
      try {
        const storage = options.keychainService === 'session' ? sessionStorage : localStorage;
        storage.removeItem(`secure_${key}`);
        return;
      } catch (error) {
        console.warn('Web secure storage deletion failed:', error);
        throw error;
      }
    }
    
    try {
      const SecureStore = getModule('expo-secure-store');
      if (!SecureStore) {
        throw new Error('Secure store not available');
      }
      
      return await SecureStore.deleteItemAsync(key, options);
    } catch (error) {
      console.warn('Secure store delete failed:', error);
      throw error;
    }
  },
};

// Audio compatibility with better error handling
export const AudioCompat = {
  Sound: class CompatSound {
    constructor() {
      this.isLoaded = false;
      this.isPlaying = false;
      this.sound = null;
      this.duration = null;
      this.position = 0;
    }
    
    async loadAsync(source, initialStatus = {}) {
      if (Platform.OS === 'web') {
        try {
          this.sound = new Audio(source.uri || source);
          this.sound.preload = 'metadata';
          
          return new Promise((resolve, reject) => {
            this.sound.onloadedmetadata = () => {
              this.isLoaded = true;
              this.duration = this.sound.duration * 1000; // Convert to ms
              resolve({ isLoaded: true });
            };
            
            this.sound.onerror = (error) => {
              console.warn('Audio load failed:', error);
              reject(error);
            };
            
            // Set initial status
            if (initialStatus.volume !== undefined) {
              this.sound.volume = initialStatus.volume;
            }
            if (initialStatus.rate !== undefined) {
              this.sound.playbackRate = initialStatus.rate;
            }
          });
        } catch (error) {
          console.warn('Web audio load failed:', error);
          throw error;
        }
      }
      
      try {
        const { Audio } = getModule('expo-av') || {};
        if (!Audio) {
          throw new Error('Audio module not available');
        }
        
        this.sound = new Audio.Sound();
        const result = await this.sound.loadAsync(source, initialStatus);
        this.isLoaded = result.isLoaded;
        if (result.durationMillis) {
          this.duration = result.durationMillis;
        }
        return result;
      } catch (error) {
        console.warn('Native audio load failed:', error);
        throw error;
      }
    }
    
    async playAsync() {
      if (!this.isLoaded) {
        throw new Error('Sound not loaded');
      }
      
      if (Platform.OS === 'web') {
        try {
          await this.sound.play();
          this.isPlaying = true;
          return { isPlaying: true };
        } catch (error) {
          console.warn('Web audio play failed:', error);
          throw error;
        }
      }
      
      try {
        const result = await this.sound.playAsync();
        this.isPlaying = result.isPlaying;
        return result;
      } catch (error) {
        console.warn('Native audio play failed:', error);
        throw error;
      }
    }
    
    async pauseAsync() {
      if (Platform.OS === 'web') {
        try {
          this.sound.pause();
          this.isPlaying = false;
          return { isPlaying: false };
        } catch (error) {
          console.warn('Web audio pause failed:', error);
          throw error;
        }
      }
      
      try {
        const result = await this.sound.pauseAsync();
        this.isPlaying = result.isPlaying;
        return result;
      } catch (error) {
        console.warn('Native audio pause failed:', error);
        throw error;
      }
    }
    
    async stopAsync() {
      if (Platform.OS === 'web') {
        try {
          this.sound.pause();
          this.sound.currentTime = 0;
          this.isPlaying = false;
          this.position = 0;
          return { isPlaying: false, positionMillis: 0 };
        } catch (error) {
          console.warn('Web audio stop failed:', error);
          throw error;
        }
      }
      
      try {
        const result = await this.sound.stopAsync();
        this.isPlaying = false;
        this.position = 0;
        return result;
      } catch (error) {
        console.warn('Native audio stop failed:', error);
        throw error;
      }
    }
    
    async unloadAsync() {
      if (Platform.OS === 'web') {
        try {
          if (this.sound) {
            this.sound.pause();
            this.sound.src = '';
            this.sound = null;
          }
          this.isLoaded = false;
          this.isPlaying = false;
          return;
        } catch (error) {
          console.warn('Web audio unload failed:', error);
        }
      }
      
      try {
        if (this.sound) {
          await this.sound.unloadAsync();
        }
        this.isLoaded = false;
        this.isPlaying = false;
      } catch (error) {
        console.warn('Native audio unload failed:', error);
      }
    }
  },
};

// Export all compatibility modules
export default {
  LocalAuthenticationCompat,
  SecureStoreCompat,
  DocumentPickerCompat,
  LocationCompat,
  AudioCompat,
  EventEmitterCompat,
  isWeb: Platform.OS === 'web',
  isNative: Platform.OS !== 'web',
  loadModule,
};
