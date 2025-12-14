/**
 * Video Component Compatibility
 * Provides a cross-platform video component for both web and native
 */
import React, { useRef, useState } from 'react';
import { Platform, View, StyleSheet, Text, TouchableOpacity } from 'react-native';

const VideoCompat = ({
  source,
  style,
  resizeMode = 'contain',
  shouldPlay = false,
  isLooping = false,
  isMuted = false,
  onPlaybackStatusUpdate,
  posterSource,
  useNativeControls = true,
  ...props
}) => {
  const [error, setError] = useState(null);
  
  // For web
  if (Platform.OS === 'web') {
    // Get the URI from the source object
    const uri = source?.uri || source;
    
    if (!uri) {
      return (
        <View style={[styles.container, style]}>
          <Text style={styles.errorText}>Invalid video source</Text>
        </View>
      );
    }
    
    return (
      <View style={[styles.container, style]}>
        <video
          src={uri}
          style={{
            width: '100%',
            height: '100%',
            objectFit: resizeMode === 'cover' ? 'cover' : 'contain',
          }}
          poster={posterSource?.uri}
          controls={useNativeControls}
          autoPlay={shouldPlay}
          loop={isLooping}
          muted={isMuted}
          onError={(e) => {
            setError('Error loading video');
            if (onPlaybackStatusUpdate) {
              onPlaybackStatusUpdate({ error: e, isLoaded: false });
            }
          }}
          onLoadedData={() => {
            if (onPlaybackStatusUpdate) {
              onPlaybackStatusUpdate({ isLoaded: true });
            }
          }}
          onTimeUpdate={(e) => {
            if (onPlaybackStatusUpdate) {
              onPlaybackStatusUpdate({
                positionMillis: e.target.currentTime * 1000,
                durationMillis: e.target.duration * 1000,
                isPlaying: !e.target.paused,
                isLoaded: true
              });
            }
          }}
          onPlay={() => {
            if (onPlaybackStatusUpdate) {
              onPlaybackStatusUpdate({ isPlaying: true });
            }
          }}
          onPause={() => {
            if (onPlaybackStatusUpdate) {
              onPlaybackStatusUpdate({ isPlaying: false });
            }
          }}
          {...props}
        />
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  }
  
  // For native platforms
  try {
    const { Video } = require('expo-av');
    
    const videoRef = useRef(null);
    
    return (
      <Video
        ref={videoRef}
        source={source}
        style={[styles.container, style]}
        resizeMode={resizeMode}
        shouldPlay={shouldPlay}
        isLooping={isLooping}
        isMuted={isMuted}
        onPlaybackStatusUpdate={onPlaybackStatusUpdate}
        usePoster={!!posterSource}
        posterSource={posterSource}
        posterStyle={styles.posterImage}
        useNativeControls={useNativeControls}
        {...props}
      />
    );
  } catch (error) {
    // Fallback when expo-av is not available
    return (
      <View style={[styles.container, style]}>
        <Text style={styles.fallbackText}>
          Video component not available. Please install expo-av.
        </Text>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  container: {
    height: 200,
    width: '100%',
    backgroundColor: '#000'
  },
  fallbackText: {
    color: 'white',
    textAlign: 'center',
    marginTop: 20
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 10,
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0
  },
  posterImage: {
    width: '100%',
    height: '100%'
  }
});

export default VideoCompat;