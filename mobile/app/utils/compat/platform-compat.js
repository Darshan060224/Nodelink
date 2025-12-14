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

// Audio compatibility for expo-av
export const AudioCompat = {
  Audio: {
    Sound: {
      createAsync: async (source, initialStatus = {}, onPlaybackStatusUpdate = null) => {
        if (Platform.OS === 'web') {
          try {
            // Create an HTML5 Audio element
            const audio = new Audio(typeof source === 'string' ? source : source.uri);
            
            // Set initial properties
            if (initialStatus) {
              if (initialStatus.volume !== undefined) audio.volume = initialStatus.volume;
              if (initialStatus.isMuted !== undefined) audio.muted = initialStatus.isMuted;
              if (initialStatus.isLooping !== undefined) audio.loop = initialStatus.isLooping;
              if (initialStatus.shouldPlay !== undefined && initialStatus.shouldPlay) {
                // We'll play it after loading
                audio.autoplay = true;
              }
            }
            
            // Handle status updates
            if (onPlaybackStatusUpdate) {
              audio.addEventListener('playing', () => {
                onPlaybackStatusUpdate({
                  isLoaded: true,
                  isPlaying: true,
                  positionMillis: audio.currentTime * 1000,
                  durationMillis: audio.duration * 1000,
                  didJustFinish: false,
                });
              });
              
              audio.addEventListener('pause', () => {
                onPlaybackStatusUpdate({
                  isLoaded: true,
                  isPlaying: false,
                  positionMillis: audio.currentTime * 1000,
                  durationMillis: audio.duration * 1000,
                  didJustFinish: false,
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
              
              audio.addEventListener('timeupdate', () => {
                onPlaybackStatusUpdate({
                  isLoaded: true,
                  isPlaying: !audio.paused,
                  positionMillis: audio.currentTime * 1000,
                  durationMillis: audio.duration * 1000,
                  didJustFinish: false,
                });
              });
              
              audio.addEventListener('error', (error) => {
                onPlaybackStatusUpdate({
                  isLoaded: false,
                  error: error.message || 'Error playing audio',
                });
              });
            }
            
            // Load the audio
            await new Promise((resolve, reject) => {
              audio.addEventListener('canplaythrough', resolve, { once: true });
              audio.addEventListener('error', reject, { once: true });
              audio.load();
            });
            
            // Return a Sound-like object
            return {
              sound: {
                playAsync: async () => {
                  await audio.play();
                  return {
                    isLoaded: true,
                    isPlaying: true,
                    positionMillis: audio.currentTime * 1000,
                    durationMillis: audio.duration * 1000,
                    didJustFinish: false,
                  };
                },
                pauseAsync: async () => {
                  audio.pause();
                  return {
                    isLoaded: true,
                    isPlaying: false,
                    positionMillis: audio.currentTime * 1000,
                    durationMillis: audio.duration * 1000,
                    didJustFinish: false,
                  };
                },
                stopAsync: async () => {
                  audio.pause();
                  audio.currentTime = 0;
                  return {
                    isLoaded: true,
                    isPlaying: false,
                    positionMillis: 0,
                    durationMillis: audio.duration * 1000,
                    didJustFinish: false,
                  };
                },
                unloadAsync: async () => {
                  audio.pause();
                  audio.src = '';
                  return {};
                },
                getStatusAsync: async () => {
                  return {
                    isLoaded: audio.readyState >= 2,
                    isPlaying: !audio.paused,
                    positionMillis: audio.currentTime * 1000,
                    durationMillis: audio.duration * 1000,
                    didJustFinish: audio.ended,
                  };
                },
                setPositionAsync: async (positionMillis) => {
                  audio.currentTime = positionMillis / 1000;
                  return {
                    isLoaded: true,
                    isPlaying: !audio.paused,
                    positionMillis,
                    durationMillis: audio.duration * 1000,
                    didJustFinish: false,
                  };
                },
                setVolumeAsync: async (volume) => {
                  audio.volume = volume;
                  return {
                    isLoaded: true,
                    isPlaying: !audio.paused,
                    positionMillis: audio.currentTime * 1000,
                    durationMillis: audio.duration * 1000,
                    didJustFinish: false,
                  };
                },
              },
              status: {
                isLoaded: true,
                isPlaying: false,
                positionMillis: 0,
                durationMillis: audio.duration ? audio.duration * 1000 : 0,
                didJustFinish: false,
              },
            };
          } catch (error) {
            console.error('Error creating audio on web:', error);
            throw error;
          }
        } else {
          try {
            // Use the native implementation
            const { Audio } = require('expo-av');
            return await Audio.Sound.createAsync(source, initialStatus, onPlaybackStatusUpdate);
          } catch (error) {
            console.error('Error creating audio on native:', error);
            throw error;
          }
        }
      }
    },
    
    Recording: {
      // Simplified implementation for web browser recording
      createAsync: async (options = {}) => {
        if (Platform.OS === 'web') {
          try {
            // Check if the browser supports MediaRecorder
            if (!navigator.mediaDevices || !window.MediaRecorder) {
              throw new Error('Recording not supported in this browser');
            }
            
            // Request microphone access
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            const audioChunks = [];
            
            mediaRecorder.addEventListener('dataavailable', (event) => {
              audioChunks.push(event.data);
            });
            
            // Create a promise that resolves when recording stops
            const stopPromise = new Promise((resolve) => {
              mediaRecorder.addEventListener('stop', () => {
                // Create blob and URL
                const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                const audioUrl = URL.createObjectURL(audioBlob);
                resolve({
                  uri: audioUrl,
                  blob: audioBlob, // Web-specific property
                });
              });
            });
            
            // Return Recording-like object
            return {
              recording: {
                startAsync: async () => {
                  mediaRecorder.start();
                  return { isRecording: true };
                },
                stopAndUnloadAsync: async () => {
                  mediaRecorder.stop();
                  stream.getTracks().forEach(track => track.stop());
                  return stopPromise;
                },
                getStatusAsync: async () => {
                  return { 
                    isRecording: mediaRecorder.state === 'recording',
                    durationMillis: mediaRecorder.state === 'recording' ? 
                      Date.now() - mediaRecorder._startTime : 0
                  };
                }
              },
              status: {
                isRecording: false,
                durationMillis: 0
              }
            };
          } catch (error) {
            console.error('Error creating recording on web:', error);
            throw error;
          }
        } else {
          try {
            // Use the native implementation
            const { Audio } = require('expo-av');
            return await Audio.Recording.createAsync(options);
          } catch (error) {
            console.error('Error creating recording on native:', error);
            throw error;
          }
        }
      }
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
  AudioCompat,
  EventEmitterCompat,
  isWeb: Platform.OS === 'web',
  isNative: Platform.OS !== 'web'
};