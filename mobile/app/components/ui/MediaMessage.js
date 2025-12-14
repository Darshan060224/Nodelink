/**
 * MediaMessage.js
 * Component for displaying and sharing media attachments in chat
 */

import { Ionicons } from '@expo/vector-icons';
import { 
  DocumentPickerCompat as DocumentPicker,
  FileSystemCompat as FileSystem,
  ImagePickerCompat as ImagePicker,
} from '../../utils/platform-compat';
import VideoCompat from '../VideoCompat';
import React, { useState } from 'react';
import {
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Platform,
} from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';

import { View, Text } from './index';

const { width } = Dimensions.get('window');
const MAX_WIDTH = width * 0.7;
const MAX_HEIGHT = 250;

const MediaTypes = {
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
  DOCUMENT: 'document',
};

const MediaMessage = ({
  media = null,
  onSend = null,
  preview = false,
  type = null,
}) => {
  const { colors, spacing } = useTheme();
  const [mediaData, setMediaData] = useState(media);
  const [mediaType, setMediaType] = useState(type);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const pickImage = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        const assetInfo = {
          uri: result.assets[0].uri,
          type: MediaTypes.IMAGE,
          name: result.assets[0].uri.split('/').pop() || 'image.jpg',
          size: await getFileSize(result.assets[0].uri),
          width: result.assets[0].width,
          height: result.assets[0].height,
        };

        setMediaData(assetInfo);
        setMediaType(MediaTypes.IMAGE);
      }
    } catch (err) {
      setError('Failed to load image');
      console.error('Error picking image:', err);
    } finally {
      setLoading(false);
    }
  };

  const pickVideo = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        const assetInfo = {
          uri: result.assets[0].uri,
          type: MediaTypes.VIDEO,
          name: result.assets[0].uri.split('/').pop() || 'video.mp4',
          size: await getFileSize(result.assets[0].uri),
          width: result.assets[0].width,
          height: result.assets[0].height,
        };

        setMediaData(assetInfo);
        setMediaType(MediaTypes.VIDEO);
      }
    } catch (err) {
      setError('Failed to load video');
      console.error('Error picking video:', err);
    } finally {
      setLoading(false);
    }
  };

  const pickDocument = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled === false) {
        const file = result.assets[0];
        let fileType = MediaTypes.DOCUMENT;

        if (file.mimeType) {
          if (file.mimeType.startsWith('image/')) fileType = MediaTypes.IMAGE;
          else if (file.mimeType.startsWith('video/'))
            fileType = MediaTypes.VIDEO;
          else if (file.mimeType.startsWith('audio/'))
            fileType = MediaTypes.AUDIO;
        }

        const assetInfo = {
          uri: file.uri,
          type: fileType,
          name: file.name,
          size: file.size,
          mimeType: file.mimeType,
        };

        setMediaData(assetInfo);
        setMediaType(fileType);
      }
    } catch (err) {
      setError('Failed to load document');
      console.error('Error picking document:', err);
    } finally {
      setLoading(false);
    }
  };

  const getFileSize = async uri => {
    try {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      return fileInfo.size;
    } catch (err) {
      console.error('Error getting file size:', err);
      return 0;
    }
  };

  const formatSize = bytes => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = () => {
    switch (mediaType) {
      case MediaTypes.IMAGE:
        return 'image';
      case MediaTypes.VIDEO:
        return 'videocam';
      case MediaTypes.AUDIO:
        return 'musical-notes';
      case MediaTypes.DOCUMENT:
        return 'document';
      default:
        return 'attach';
    }
  };

  const handleSend = () => {
    if (onSend && mediaData) {
      onSend({
        type: mediaType,
        content: mediaData,
      });
    }
  };

  const renderMediaPicker = () => {
    return (
      <View style={styles.pickerContainer}>
        <TouchableOpacity
          style={[
            styles.pickerButton,
            {
              backgroundColor: colors.cardBackground,
              marginRight: spacing.small,
            },
          ]}
          onPress={pickImage}
        >
          <Ionicons name="image" size={24} color={colors.primary} />
          <Text style={{ color: colors.text, marginTop: spacing.small }}>
            Image
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.pickerButton,
            {
              backgroundColor: colors.cardBackground,
              marginRight: spacing.small,
            },
          ]}
          onPress={pickVideo}
        >
          <Ionicons name="videocam" size={24} color={colors.primary} />
          <Text style={{ color: colors.text, marginTop: spacing.small }}>
            Video
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.pickerButton,
            { backgroundColor: colors.cardBackground },
          ]}
          onPress={pickDocument}
        >
          <Ionicons name="document" size={24} color={colors.primary} />
          <Text style={{ color: colors.text, marginTop: spacing.small }}>
            File
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderMediaPreview = () => {
    if (!mediaData) return null;

    switch (mediaType) {
      case MediaTypes.IMAGE:
        return (
          <Image
            source={{ uri: mediaData.uri }}
            style={styles.imagePreview}
            resizeMode="cover"
          />
        );

      case MediaTypes.VIDEO:
        return (
          <VideoCompat
            source={{ uri: mediaData.uri }}
            rate={1.0}
            volume={1.0}
            isMuted={false}
            resizeMode="cover"
            shouldPlay={false}
            useNativeControls={!preview}
            style={styles.videoPreview}
          />
        );

      case MediaTypes.AUDIO:
      case MediaTypes.DOCUMENT:
      default:
        return (
          <View
            style={[
              styles.fileContainer,
              { backgroundColor: colors.cardBackground },
            ]}
          >
            <View style={styles.fileIconContainer}>
              <Ionicons name={getFileIcon()} size={32} color={colors.primary} />
            </View>
            <View style={styles.fileDetails}>
              <Text
                numberOfLines={1}
                style={{ fontWeight: '600', color: colors.text }}
              >
                {mediaData.name}
              </Text>
              <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                {formatSize(mediaData.size)}
              </Text>
            </View>
          </View>
        );
    }
  };

  if (error) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.error }]}>
        <Text style={{ color: colors.onError }}>{error}</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.cardBackground },
        ]}
      >
        <ActivityIndicator color={colors.primary} />
        <Text style={{ color: colors.textSecondary, marginTop: 8 }}>
          Loading media...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!mediaData && onSend && renderMediaPicker()}

      {mediaData && renderMediaPreview()}

      {mediaData && onSend && (
        <TouchableOpacity
          style={[styles.sendButton, { backgroundColor: colors.primary }]}
          onPress={handleSend}
        >
          <Text style={{ color: colors.onPrimary }}>
            Send{' '}
            {mediaType === MediaTypes.IMAGE
              ? 'Image'
              : mediaType === MediaTypes.VIDEO
                ? 'Video'
                : mediaType === MediaTypes.AUDIO
                  ? 'Audio'
                  : 'File'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 4,
  },
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  pickerButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
  },
  imagePreview: {
    width: MAX_WIDTH,
    height: MAX_HEIGHT,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  videoPreview: {
    width: MAX_WIDTH,
    height: MAX_HEIGHT,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  fileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  fileIconContainer: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    marginRight: 12,
  },
  fileDetails: {
    flex: 1,
  },
  errorContainer: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  loadingContainer: {
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
});

export default MediaMessage;
