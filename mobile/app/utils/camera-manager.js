/**
 * Camera Integration with Filters
 * Advanced camera functionality with image processing and filters
 */

import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as MediaLibrary from 'expo-media-library';
import { Platform, Alert } from 'react-native';
import hapticFeedback from './haptic-feedback';

class CameraManager {
  constructor() {
    this.hasCameraPermission = false;
    this.hasMediaLibraryPermission = false;
    this.currentCamera = null;
    this.initialize();
  }

  async initialize() {
    try {
      // Check initial permissions
      const cameraStatus = await Camera.getCameraPermissionsAsync();
      this.hasCameraPermission = cameraStatus.status === 'granted';
      
      const mediaStatus = await MediaLibrary.getPermissionsAsync();
      this.hasMediaLibraryPermission = mediaStatus.status === 'granted';
      
      console.log('Camera permissions:', {
        camera: this.hasCameraPermission,
        mediaLibrary: this.hasMediaLibraryPermission
      });
    } catch (error) {
      console.warn('Camera initialization failed:', error);
    }
  }

  async requestCameraPermission() {
    try {
      await hapticFeedback.light();
      
      const { status } = await Camera.requestCameraPermissionsAsync();
      this.hasCameraPermission = status === 'granted';
      
      if (this.hasCameraPermission) {
        await hapticFeedback.success();
      } else {
        await hapticFeedback.warning();
        Alert.alert(
          'Camera Permission Required',
          'Camera access is needed to take photos and videos.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Settings', onPress: () => this.openSettings() }
          ]
        );
      }
      
      return this.hasCameraPermission;
    } catch (error) {
      console.error('Camera permission request failed:', error);
      await hapticFeedback.error();
      return false;
    }
  }

  async requestMediaLibraryPermission() {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      this.hasMediaLibraryPermission = status === 'granted';
      return this.hasMediaLibraryPermission;
    } catch (error) {
      console.error('Media library permission request failed:', error);
      return false;
    }
  }

  async takePicture(options = {}) {
    try {
      if (!this.hasCameraPermission) {
        const granted = await this.requestCameraPermission();
        if (!granted) return null;
      }

      await hapticFeedback.onImageCapture();

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: options.aspect || [4, 3],
        quality: options.quality || 0.8,
        base64: options.includeBase64 || false,
        exif: options.includeExif || false,
        ...options
      });

      if (!result.canceled && result.assets[0]) {
        await hapticFeedback.success();
        return result.assets[0];
      }

      return null;
    } catch (error) {
      console.error('Take picture failed:', error);
      await hapticFeedback.error();
      return null;
    }
  }

  async recordVideo(options = {}) {
    try {
      if (!this.hasCameraPermission) {
        const granted = await this.requestCameraPermission();
        if (!granted) return null;
      }

      await hapticFeedback.onVoiceRecordStart();

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: options.quality || ImagePicker.VideoQuality.High,
        durationLimit: options.durationLimit || 60, // 60 seconds default
        videoMaxDuration: options.maxDuration || 60,
        ...options
      });

      if (!result.canceled && result.assets[0]) {
        await hapticFeedback.onVoiceRecordStop();
        return result.assets[0];
      }

      await hapticFeedback.warning();
      return null;
    } catch (error) {
      console.error('Record video failed:', error);
      await hapticFeedback.error();
      return null;
    }
  }

  async pickFromGallery(options = {}) {
    try {
      await hapticFeedback.light();

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: options.mediaTypes || ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options.allowsEditing !== false,
        aspect: options.aspect || [4, 3],
        quality: options.quality || 0.8,
        allowsMultipleSelection: options.allowsMultipleSelection || false,
        selectionLimit: options.selectionLimit || 1,
        base64: options.includeBase64 || false,
        exif: options.includeExif || false,
        ...options
      });

      if (!result.canceled) {
        await hapticFeedback.success();
        return options.allowsMultipleSelection ? result.assets : result.assets[0];
      }

      return null;
    } catch (error) {
      console.error('Pick from gallery failed:', error);
      await hapticFeedback.error();
      return null;
    }
  }

  async applyFilter(imageUri, filterType, options = {}) {
    try {
      await hapticFeedback.light();

      let manipulations = [];

      switch (filterType) {
        case 'grayscale':
          manipulations.push({ colorMatrix: this.getGrayscaleMatrix() });
          break;
        
        case 'sepia':
          manipulations.push({ colorMatrix: this.getSepiaMatrix() });
          break;
        
        case 'vintage':
          manipulations.push({ 
            colorMatrix: this.getVintageMatrix(),
            brightness: -0.1,
            contrast: 0.2
          });
          break;
        
        case 'brightness':
          manipulations.push({ brightness: options.value || 0.2 });
          break;
        
        case 'contrast':
          manipulations.push({ contrast: options.value || 0.2 });
          break;
        
        case 'blur':
          manipulations.push({ blur: options.value || 5 });
          break;
        
        case 'sharpen':
          manipulations.push({ sharpen: options.value || 0.5 });
          break;
        
        case 'cool':
          manipulations.push({ colorMatrix: this.getCoolMatrix() });
          break;
        
        case 'warm':
          manipulations.push({ colorMatrix: this.getWarmMatrix() });
          break;
        
        case 'invert':
          manipulations.push({ colorMatrix: this.getInvertMatrix() });
          break;
        
        default:
          console.warn('Unknown filter type:', filterType);
          return imageUri;
      }

      const result = await ImageManipulator.manipulateAsync(
        imageUri,
        [
          ...manipulations,
          ...(options.resize ? [{ resize: options.resize }] : []),
          ...(options.rotate ? [{ rotate: options.rotate }] : []),
          ...(options.crop ? [{ crop: options.crop }] : []),
        ],
        {
          compress: options.compress || 0.8,
          format: options.format || ImageManipulator.SaveFormat.JPEG,
          base64: options.includeBase64 || false,
        }
      );

      await hapticFeedback.success();
      return result;
    } catch (error) {
      console.error('Apply filter failed:', error);
      await hapticFeedback.error();
      return null;
    }
  }

  async applyMultipleFilters(imageUri, filters, options = {}) {
    try {
      let currentUri = imageUri;
      
      for (const filter of filters) {
        const result = await this.applyFilter(currentUri, filter.type, filter.options);
        if (result) {
          currentUri = result.uri;
        }
      }
      
      return { uri: currentUri };
    } catch (error) {
      console.error('Apply multiple filters failed:', error);
      return null;
    }
  }

  async resizeImage(imageUri, dimensions, options = {}) {
    try {
      const result = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: dimensions }],
        {
          compress: options.compress || 0.8,
          format: options.format || ImageManipulator.SaveFormat.JPEG,
          base64: options.includeBase64 || false,
        }
      );

      return result;
    } catch (error) {
      console.error('Resize image failed:', error);
      return null;
    }
  }

  async cropImage(imageUri, cropData, options = {}) {
    try {
      const result = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ crop: cropData }],
        {
          compress: options.compress || 0.8,
          format: options.format || ImageManipulator.SaveFormat.JPEG,
          base64: options.includeBase64 || false,
        }
      );

      return result;
    } catch (error) {
      console.error('Crop image failed:', error);
      return null;
    }
  }

  async saveToGallery(imageUri, options = {}) {
    try {
      if (!this.hasMediaLibraryPermission) {
        const granted = await this.requestMediaLibraryPermission();
        if (!granted) {
          Alert.alert(
            'Permission Required',
            'Media library access is needed to save photos.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Settings', onPress: () => this.openSettings() }
            ]
          );
          return false;
        }
      }

      await hapticFeedback.light();

      const asset = await MediaLibrary.createAssetAsync(imageUri);
      
      if (options.albumName) {
        const album = await MediaLibrary.getAlbumAsync(options.albumName);
        if (album) {
          await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
        } else {
          await MediaLibrary.createAlbumAsync(options.albumName, asset, false);
        }
      }

      await hapticFeedback.success();
      return true;
    } catch (error) {
      console.error('Save to gallery failed:', error);
      await hapticFeedback.error();
      return false;
    }
  }

  // Color matrix filters
  getGrayscaleMatrix() {
    return [
      0.299, 0.587, 0.114, 0, 0,
      0.299, 0.587, 0.114, 0, 0,
      0.299, 0.587, 0.114, 0, 0,
      0, 0, 0, 1, 0
    ];
  }

  getSepiaMatrix() {
    return [
      0.393, 0.769, 0.189, 0, 0,
      0.349, 0.686, 0.168, 0, 0,
      0.272, 0.534, 0.131, 0, 0,
      0, 0, 0, 1, 0
    ];
  }

  getVintageMatrix() {
    return [
      0.6, 0.3, 0.1, 0, 0,
      0.2, 0.8, 0.1, 0, 0,
      0.2, 0.3, 0.5, 0, 0,
      0, 0, 0, 1, 0
    ];
  }

  getCoolMatrix() {
    return [
      0.8, 0.2, 0.2, 0, 0,
      0.1, 0.9, 0.2, 0, 0,
      0.2, 0.3, 1.1, 0, 0,
      0, 0, 0, 1, 0
    ];
  }

  getWarmMatrix() {
    return [
      1.2, 0.1, 0.1, 0, 0,
      0.2, 1.0, 0.1, 0, 0,
      0.1, 0.1, 0.8, 0, 0,
      0, 0, 0, 1, 0
    ];
  }

  getInvertMatrix() {
    return [
      -1, 0, 0, 0, 1,
      0, -1, 0, 0, 1,
      0, 0, -1, 0, 1,
      0, 0, 0, 1, 0
    ];
  }

  async openSettings() {
    try {
      const { Linking } = require('react-native');
      
      if (Platform.OS === 'ios') {
        await Linking.openURL('app-settings:');
      } else {
        await Linking.openURL('app-settings:');
      }
    } catch (error) {
      console.error('Failed to open settings:', error);
    }
  }

  // Predefined filter presets
  getFilterPresets() {
    return [
      { id: 'none', name: 'Original', preview: null },
      { id: 'grayscale', name: 'B&W', preview: 'grayscale' },
      { id: 'sepia', name: 'Sepia', preview: 'sepia' },
      { id: 'vintage', name: 'Vintage', preview: 'vintage' },
      { id: 'cool', name: 'Cool', preview: 'cool' },
      { id: 'warm', name: 'Warm', preview: 'warm' },
      { id: 'bright', name: 'Bright', preview: { type: 'brightness', value: 0.3 } },
      { id: 'contrast', name: 'Contrast', preview: { type: 'contrast', value: 0.3 } },
      { id: 'dramatic', name: 'Dramatic', preview: [
        { type: 'contrast', value: 0.4 },
        { type: 'brightness', value: -0.1 }
      ]},
    ];
  }

  async createThumbnail(imageUri, size = { width: 200, height: 200 }) {
    try {
      const result = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: size }],
        {
          compress: 0.6,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      return result;
    } catch (error) {
      console.error('Create thumbnail failed:', error);
      return null;
    }
  }
}

// Create singleton instance
const cameraManager = new CameraManager();

export default cameraManager;

// Export individual methods for convenience
export const {
  requestCameraPermission,
  requestMediaLibraryPermission,
  takePicture,
  recordVideo,
  pickFromGallery,
  applyFilter,
  applyMultipleFilters,
  resizeImage,
  cropImage,
  saveToGallery,
  getFilterPresets,
  createThumbnail,
} = cameraManager;