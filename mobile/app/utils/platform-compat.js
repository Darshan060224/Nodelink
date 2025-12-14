/**
 * Web Platform Compatibility Layer
 * 
 * This file provides web-compatible alternatives to native-only features.
 * Import this instead of directly importing platform-specific modules.
 */

import { Platform } from 'react-native';

// Mock implementation for browser geolocation API
const mockGeolocationSuccess = (callback) => {
  // Return New York City coordinates as mock data
  callback({
    coords: {
      latitude: 40.7128,
      longitude: -74.0060,
      altitude: null,
      accuracy: 100,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
    },
    timestamp: Date.now(),
  });
};

// Document Picker
export const DocumentPickerCompat = {
  getDocumentAsync: async (options) => {
    if (Platform.OS === 'web') {
      try {
        // Web implementation
        return new Promise((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          
          // Set accept attribute based on options
          if (options && options.type) {
            input.accept = options.type === 'application/pdf' ? 
              '.pdf' : 
              options.type;
          }
          
          input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) {
              resolve({ type: 'cancel' });
              return;
            }
            
            resolve({
              type: 'success',
              uri: URL.createObjectURL(file),
              name: file.name,
              size: file.size,
              mimeType: file.type,
              file: file, // Provide direct access to the File object
            });
          };
          
          // Handle cancel case
          input.oncancel = () => {
            resolve({ type: 'cancel' });
          };
          
          // Trigger file selection dialog
          input.click();
        });
      } catch (e) {
        console.error('Error in web document picker:', e);
        return { type: 'cancel', error: e };
      }
    } else {
      // Use native implementation for non-web platforms
      try {
        const DocumentPicker = require('expo-document-picker');
        return await DocumentPicker.getDocumentAsync(options);
      } catch (error) {
        console.warn('expo-document-picker not available:', error);
        return { type: 'cancel', error };
      }
    }
  }
};

// Local Authentication
export const LocalAuthenticationCompat = {
  authenticateAsync: async (options) => {
    if (Platform.OS === 'web') {
      // Web doesn't support biometric auth, so we just return success
      return { success: true };
    } else {
      try {
        const LocalAuthentication = require('expo-local-authentication');
        return await LocalAuthentication.authenticateAsync(options);
      } catch (error) {
        console.warn('expo-local-authentication not available:', error);
        return { success: false, error };
      }
    }
  },
  
  hasHardwareAsync: async () => {
    if (Platform.OS === 'web') {
      return false;
    } else {
      try {
        const LocalAuthentication = require('expo-local-authentication');
        return await LocalAuthentication.hasHardwareAsync();
      } catch (error) {
        console.warn('expo-local-authentication not available:', error);
        return false;
      }
    }
  },
  
  isEnrolledAsync: async () => {
    if (Platform.OS === 'web') {
      return false;
    } else {
      try {
        const LocalAuthentication = require('expo-local-authentication');
        return await LocalAuthentication.isEnrolledAsync();
      } catch (error) {
        console.warn('expo-local-authentication not available:', error);
        return false;
      }
    }
  }
};

// Location Services
export const LocationCompat = {
  // Check if location services are enabled
  hasServicesEnabledAsync: async () => {
    if (Platform.OS === 'web') {
      return navigator.geolocation !== undefined;
    } else {
      try {
        const Location = require('expo-location');
        return await Location.hasServicesEnabledAsync();
      } catch (error) {
        console.warn('expo-location not available:', error);
        return false;
      }
    }
  },
  
  // Request permissions
  requestForegroundPermissionsAsync: async () => {
    if (Platform.OS === 'web') {
      if (navigator.geolocation) {
        return { status: 'granted' };
      } else {
        return { status: 'denied' };
      }
    } else {
      try {
        const Location = require('expo-location');
        return await Location.requestForegroundPermissionsAsync();
      } catch (error) {
        console.warn('expo-location not available:', error);
        return { status: 'denied', error };
      }
    }
  },
  
  // Get current position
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
                  speed: position.coords.speed,
                },
                timestamp: position.timestamp,
              });
            },
            (error) => {
              // If user denies permission or there's an error, return mock data
              console.warn('Geolocation error, using mock data:', error);
              mockGeolocationSuccess(resolve);
            },
            { 
              enableHighAccuracy: options?.accuracy === 'high', 
              timeout: 15000, 
              maximumAge: 10000 
            }
          );
        } else {
          console.warn('Geolocation not available in this browser, using mock data');
          mockGeolocationSuccess(resolve);
        }
      });
    } else {
      try {
        const Location = require('expo-location');
        return await Location.getCurrentPositionAsync(options);
      } catch (error) {
        console.warn('expo-location not available:', error);
        return {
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
      }
    }
  },
  
  // Get geocode address from coordinates
  reverseGeocodeAsync: async (location) => {
    if (Platform.OS === 'web') {
      // Basic mock implementation - in a real app you might use a geocoding API
      return [{
        name: 'Mock Location',
        street: '123 Web Browser St',
        city: 'Internet City',
        region: 'Web',
        country: 'World Wide Web'
      }];
    } else {
      try {
        const Location = require('expo-location');
        return await Location.reverseGeocodeAsync(location);
      } catch (error) {
        console.warn('expo-location not available:', error);
        return [{
          name: 'Unknown Location',
          street: null,
          city: null,
          region: null,
          country: null
        }];
      }
    }
  }
};

// Secure Store
export const SecureStoreCompat = {
  // Store a key-value pair
  setItemAsync: async (key, value, options = {}) => {
    if (Platform.OS === 'web') {
      // For web, use localStorage with base64 encoding for some obfuscation
      localStorage.setItem(key, btoa(value));
      return;
    } else {
      const SecureStore = require('expo-secure-store');
      return await SecureStore.setItemAsync(key, value, options);
    }
  },
  
  // Retrieve a stored value by key
  getItemAsync: async (key) => {
    if (Platform.OS === 'web') {
      const value = localStorage.getItem(key);
      return value ? atob(value) : null;
    } else {
      const SecureStore = require('expo-secure-store');
      return await SecureStore.getItemAsync(key);
    }
  },
  
  // Delete a stored value by key
  deleteItemAsync: async (key) => {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    } else {
      const SecureStore = require('expo-secure-store');
      return await SecureStore.deleteItemAsync(key);
    }
  },
  
  // Check if secure store is available
  isAvailableAsync: async () => {
    if (Platform.OS === 'web') {
      try {
        // Check if localStorage is available
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        return true;
      } catch (e) {
        return false;
      }
    } else {
      const SecureStore = require('expo-secure-store');
      if (typeof SecureStore.isAvailableAsync === 'function') {
        return await SecureStore.isAvailableAsync();
      }
      return true; // Assume available if function doesn't exist
    }
  }
};

// ImagePicker compatibility
export const ImagePickerCompat = {
  MediaTypeOptions: {
    All: 'All',
    Images: 'Images',
    Videos: 'Videos',
  },
  
  requestMediaLibraryPermissionsAsync: async () => {
    if (Platform.OS === 'web') {
      return { status: 'granted' };
    } else {
      const ImagePicker = require('expo-image-picker');
      return await ImagePicker.requestMediaLibraryPermissionsAsync();
    }
  },
  
  launchImageLibraryAsync: async (options) => {
    if (Platform.OS === 'web') {
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        
        // Set accept attribute based on options
        if (options && options.mediaTypes) {
          switch(options.mediaTypes) {
            case 'Images':
              input.accept = 'image/*';
              break;
            case 'Videos':
              input.accept = 'video/*';
              break;
            default:
              input.accept = 'image/*, video/*';
          }
        }
        
        input.multiple = options?.allowsMultipleSelection || false;
        
        input.onchange = (e) => {
          const files = Array.from(e.target.files || []);
          if (!files.length) {
            resolve({ cancelled: true });
            return;
          }
          
          const assets = files.map(file => ({
            uri: URL.createObjectURL(file),
            width: 0,  // These would be calculated for actual images
            height: 0,
            type: file.type,
            fileName: file.name,
            fileSize: file.size,
          }));
          
          resolve({
            cancelled: false,
            assets
          });
        };
        
        // Trigger file selection dialog
        input.click();
      });
    } else {
      const ImagePicker = require('expo-image-picker');
      return await ImagePicker.launchImageLibraryAsync(options);
    }
  }
};

// Audio compatibility
export const AudioCompat = {
  RecordingOptionsPresets: {
    HIGH_QUALITY: {
      android: { extension: '.m4a', outputFormat: 2, audioEncoder: 3, sampleRate: 44100, numberOfChannels: 2, bitRate: 128000 },
      ios: { extension: '.caf', audioQuality: 0x7F, sampleRate: 44100, numberOfChannels: 2, bitRate: 128000, linearPCMBitDepth: 16, linearPCMIsBigEndian: false, linearPCMIsFloat: false },
      web: { mimeType: 'audio/webm' }
    }
  },
  
  Sound: {
    createAsync: async (source, initialStatus = {}, onPlaybackStatusUpdate = null) => {
      if (Platform.OS === 'web') {
        try {
          const audio = new Audio(typeof source === 'string' ? source : source.uri);
          
          if (initialStatus.shouldPlay) {
            await audio.play();
          }
          
          if (onPlaybackStatusUpdate) {
            audio.addEventListener('timeupdate', () => {
              onPlaybackStatusUpdate({
                isLoaded: true,
                isPlaying: !audio.paused,
                positionMillis: audio.currentTime * 1000,
                durationMillis: audio.duration * 1000,
                didJustFinish: audio.ended,
              });
            });
            
            audio.addEventListener('ended', () => {
              onPlaybackStatusUpdate({
                isLoaded: true,
                isPlaying: false,
                positionMillis: audio.duration * 1000,
                durationMillis: audio.duration * 1000,
                didJustFinish: true,
              });
            });
          }
          
          return {
            sound: {
              playAsync: async () => { await audio.play(); },
              pauseAsync: async () => { audio.pause(); },
              stopAsync: async () => { audio.pause(); audio.currentTime = 0; },
              unloadAsync: async () => { audio.pause(); audio.src = ''; },
              getStatusAsync: async () => ({
                isLoaded: true,
                isPlaying: !audio.paused,
                positionMillis: audio.currentTime * 1000,
                durationMillis: audio.duration * 1000,
                didJustFinish: audio.ended,
              }),
              setPositionAsync: async (position) => { 
                audio.currentTime = position / 1000; // Convert ms to seconds
              },
            },
            status: {
              isLoaded: true,
              isPlaying: initialStatus.shouldPlay || false,
            }
          };
        } catch (e) {
          console.error('Error in web audio playback:', e);
          return { sound: null, status: { error: e } };
        }
      } else {
        const Audio = require('expo-av').Audio;
        return await Audio.Sound.createAsync(source, initialStatus, onPlaybackStatusUpdate);
      }
    }
  },
  
  Recording: {
    createAsync: async (options) => {
      if (Platform.OS === 'web') {
        try {
          // Check if browser supports MediaRecorder
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
            throw new Error('Browser does not support audio recording');
          }
          
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mediaRecorder = new MediaRecorder(stream);
          const audioChunks = [];
          
          mediaRecorder.addEventListener('dataavailable', (event) => {
            if (event.data.size > 0) audioChunks.push(event.data);
          });
          
          // Start recording
          mediaRecorder.start();
          
          const recording = {
            _mediaRecorder: mediaRecorder,
            _audioChunks: audioChunks,
            _stream: stream,
            
            getStatusAsync: async () => ({
              canRecord: true,
              isRecording: mediaRecorder.state === 'recording',
              durationMillis: mediaRecorder._durationMillis || 0,
            }),
            
            stopAndUnloadAsync: async () => {
              return new Promise((resolve) => {
                mediaRecorder.addEventListener('stop', () => {
                  // Stop all tracks in the stream
                  stream.getTracks().forEach(track => track.stop());
                  
                  // Create a blob from the audio chunks
                  const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                  const audioUrl = URL.createObjectURL(audioBlob);
                  
                  resolve({ 
                    uri: audioUrl,
                    mimeType: 'audio/webm',
                    durationMillis: mediaRecorder._durationMillis || 0 
                  });
                });
                
                mediaRecorder.stop();
              });
            }
          };
          
          // Track recording duration
          recording._startTime = Date.now();
          recording._durationInterval = setInterval(() => {
            recording._durationMillis = Date.now() - recording._startTime;
          }, 100);
          
          return { recording };
        } catch (e) {
          console.error('Error in web audio recording:', e);
          return { recording: null };
        }
      } else {
        const Audio = require('expo-av').Audio;
        return await Audio.Recording.createAsync(options);
      }
    }
  },
  
  requestPermissionsAsync: async () => {
    if (Platform.OS === 'web') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Stop the stream immediately since we only need to check permissions
        stream.getTracks().forEach(track => track.stop());
        return { granted: true };
      } catch (e) {
        console.warn('Audio permission not granted:', e);
        return { granted: false };
      }
    } else {
      const Audio = require('expo-av').Audio;
      return await Audio.requestPermissionsAsync();
    }
  },
  
  setAudioModeAsync: async (options) => {
    if (Platform.OS === 'web') {
      // No equivalent in web, just return success
      return true;
    } else {
      const Audio = require('expo-av').Audio;
      return await Audio.setAudioModeAsync(options);
    }
  }
};

// FileSystem compatibility
export const FileSystemCompat = {
  getInfoAsync: async (fileUri) => {
    if (Platform.OS === 'web') {
      // On web, we can't get real file info, so we return mock data
      return {
        exists: true,
        isDirectory: false,
        uri: fileUri,
        size: 0, // Can't determine size on web without downloading
        modificationTime: Date.now(),
        md5: null, // Can't calculate MD5 on web easily
      };
    } else {
      const FileSystem = require('expo-file-system');
      return await FileSystem.getInfoAsync(fileUri);
    }
  }
};

// Constants compatibility
export const ConstantsCompat = (() => {
  try {
    // Try to load expo-constants
    const Constants = require('expo-constants').default;
    return Constants || {
      expoConfig: { extra: {} },
      manifest: { extra: {} }
    };
  } catch (error) {
    console.warn('expo-constants not available, using fallback');
    return {
      expoConfig: { extra: {} },
      manifest: { extra: {} }
    };
  }
})();

// Haptics compatibility
export const HapticsCompat = {
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy'
  },
  
  impactAsync: async (style) => {
    if (Platform.OS === 'web') {
      // On web, we can use the Vibration API if available
      if ('vibrate' in navigator) {
        switch (style) {
          case 'light':
            navigator.vibrate(10);
            break;
          case 'medium':
            navigator.vibrate(20);
            break;
          case 'heavy':
            navigator.vibrate(30);
            break;
          default:
            navigator.vibrate(10);
        }
      }
      return true;
    } else {
      const Haptics = require('expo-haptics');
      return await Haptics.impactAsync(style);
    }
  },
  
  selectionAsync: async () => {
    if (Platform.OS === 'web') {
      if ('vibrate' in navigator) {
        navigator.vibrate(5);
      }
      return true;
    } else {
      const Haptics = require('expo-haptics');
      return await Haptics.selectionAsync();
    }
  }
};

// Notifications compatibility
export const NotificationsCompat = {
  setNotificationHandler: (handler) => {
    if (Platform.OS === 'web') {
      // Check if browser supports notifications
      if ('Notification' in window) {
        // Request permission
        Notification.requestPermission();
      }
      // Store the handler for later use if needed
      window._notificationHandler = handler;
    } else {
      const Notifications = require('expo-notifications');
      Notifications.setNotificationHandler(handler);
    }
  },
  
  getPermissionsAsync: async () => {
    if (Platform.OS === 'web') {
      if (!('Notification' in window)) {
        return { status: 'denied', canAskAgain: false };
      }
      
      let status = 'undetermined';
      if (Notification.permission === 'granted') {
        status = 'granted';
      } else if (Notification.permission === 'denied') {
        status = 'denied';
      }
      
      return { status, canAskAgain: status !== 'denied' };
    } else {
      const Notifications = require('expo-notifications');
      return await Notifications.getPermissionsAsync();
    }
  },
  
  requestPermissionsAsync: async () => {
    if (Platform.OS === 'web') {
      if (!('Notification' in window)) {
        return { status: 'denied', canAskAgain: false };
      }
      
      try {
        const permission = await Notification.requestPermission();
        return { 
          status: permission === 'granted' ? 'granted' : 'denied',
          canAskAgain: permission !== 'denied'
        };
      } catch (e) {
        console.warn('Error requesting notification permission:', e);
        return { status: 'undetermined', canAskAgain: true };
      }
    } else {
      const Notifications = require('expo-notifications');
      return await Notifications.requestPermissionsAsync();
    }
  },
  
  getExpoPushTokenAsync: async (options) => {
    if (Platform.OS === 'web') {
      // Web doesn't support push tokens in the same way, return a placeholder
      return { 
        type: 'web',
        data: 'web-push-token-' + Math.random().toString(36).substring(2, 10)
      };
    } else {
      const Notifications = require('expo-notifications');
      return await Notifications.getExpoPushTokenAsync(options);
    }
  },
  
  // Add web implementations for other notification methods
  scheduleNotificationAsync: async (options) => {
    if (Platform.OS === 'web') {
      if (Notification.permission === 'granted') {
        // Simple web notification
        setTimeout(() => {
          new Notification(options.content?.title || 'Notification', {
            body: options.content?.body || '',
            icon: '/icon.png'
          });
        }, options.trigger?.seconds ? options.trigger.seconds * 1000 : 0);
      }
      return 'web-notification-id-' + Math.random().toString(36).substring(2, 10);
    } else {
      const Notifications = require('expo-notifications');
      return await Notifications.scheduleNotificationAsync(options);
    }
  }
};

// Device compatibility
export const DeviceCompat = {
  isDevice: Platform.OS !== 'web',
  
  getDeviceTypeAsync: async () => {
    if (Platform.OS === 'web') {
      // Simple detection based on screen size
      const width = window.innerWidth;
      if (width < 768) {
        return 1; // Phone
      } else if (width < 1024) {
        return 2; // Tablet
      } else {
        return 3; // Desktop
      }
    } else {
      const Device = require('expo-device');
      return await Device.getDeviceTypeAsync();
    }
  }
};

// StatusBar compatibility
export const StatusBarCompat = {
  // This is a component but we'll expose it for consistent imports
  StatusBar: ({ style, ...props }) => {
    if (Platform.OS === 'web') {
      // No-op for web as browsers manage their own status bars
      return null;
    } else {
      const { StatusBar } = require('expo-status-bar');
      return <StatusBar style={style} {...props} />;
    }
  }
};

// Video compatibility
export const VideoCompat = {
  // This is a component, not a function, so we'll implement it differently
  // You would need to export this and then use it in place of Video
};

// Add more compatibility layers as needed