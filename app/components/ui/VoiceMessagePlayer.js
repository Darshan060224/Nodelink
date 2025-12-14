/**
 * Voice Message Player Component
 * Plays and visualizes voice/audio messages
 */
import React, { useState, useEffect } from 'react';
import { StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../../theme/ThemeProvider';
import View from './View';
import Text from './Text';

/**
 * Voice Message Player component
 * @param {object} props - Component props
 * @param {string} props.uri - Audio file URI
 * @param {number} props.duration - Audio duration in seconds
 * @param {boolean} props.isOwn - Whether message is from current user
 * @param {object} props.style - Additional styles
 */
const VoiceMessagePlayer = ({
  uri,
  duration = 0,
  isOwn = false,
  style,
}) => {
  const { theme } = useTheme();
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  
  // Animation values
  const progressWidth = new Animated.Value(0);
  const waveformOpacity = new Animated.Value(0.4);
  
  // Load sound when component mounts or URI changes
  useEffect(() => {
    loadSound();
    
    return () => {
      unloadSound();
    };
  }, [uri]);
  
  // Update animation when position changes
  useEffect(() => {
    if (duration > 0) {
      const progress = position / (duration * 1000); // Convert duration to ms
      progressWidth.setValue(progress);
    }
  }, [position, duration]);
  
  // Start waveform animation when playing
  useEffect(() => {
    if (isPlaying) {
      // Animate waveform to look like it's playing
      Animated.loop(
        Animated.sequence([
          Animated.timing(waveformOpacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: false,
          }),
          Animated.timing(waveformOpacity, {
            toValue: 0.4,
            duration: 500,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      // Stop animation
      waveformOpacity.stopAnimation();
      waveformOpacity.setValue(0.4);
    }
  }, [isPlaying]);
  
  // Load sound from URI
  const loadSound = async () => {
    try {
      setIsLoading(true);
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: false },
        onPlaybackStatusUpdate
      );
      
      setSound(newSound);
      setIsLoading(false);
    } catch (error) {
      console.error('Error loading sound:', error);
      setIsLoading(false);
    }
  };
  
  // Unload sound when component unmounts
  const unloadSound = async () => {
    if (sound) {
      await sound.unloadAsync();
      setSound(null);
    }
  };
  
  // Handle playback status updates
  const onPlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setIsPlaying(status.isPlaying);
      
      // When playback finishes
      if (status.didJustFinish) {
        setIsPlaying(false);
        // Reset position
        sound.setPositionAsync(0);
      }
    }
  };
  
  // Toggle play/pause
  const togglePlayback = async () => {
    if (!sound) return;
    
    if (isPlaying) {
      await sound.pauseAsync();
    } else {
      await sound.playAsync();
    }
  };
  
  // Format time (seconds to MM:SS)
  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };
  
  // Current position in seconds
  const currentPosition = position / 1000;
  
  // Get text color based on whether message is own
  const textColor = isOwn ? '#FFFFFF' : theme.text.primary;
  
  return (
    <View
      style={[
        styles.container,
        style,
      ]}
    >
      {/* Play/Pause button */}
      <TouchableOpacity
        onPress={togglePlayback}
        disabled={isLoading}
        style={[
          styles.playButton,
          {
            backgroundColor: isOwn
              ? 'rgba(255, 255, 255, 0.2)'
              : theme.accent.primary + '40', // 40 = 25% opacity
          },
        ]}
      >
        <Ionicons
          name={isLoading ? 'hourglass-outline' : isPlaying ? 'pause' : 'play'}
          size={18}
          color={textColor}
        />
      </TouchableOpacity>
      
      {/* Waveform visualization */}
      <View style={styles.waveformContainer}>
        {/* Progress bar */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.progressBar,
            {
              width: progressWidth.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
              backgroundColor: isOwn
                ? 'rgba(255, 255, 255, 0.4)'
                : theme.accent.primary,
            },
          ]}
        />
        
        {/* Waveform bars */}
        <View style={styles.waveform}>
          {Array.from({ length: 30 }).map((_, index) => {
            // Generate random heights for waveform bars
            const height = 3 + Math.random() * 12;
            
            return (
              <Animated.View
                key={index}
                style={[
                  styles.waveformBar,
                  {
                    height,
                    opacity: waveformOpacity,
                    backgroundColor: textColor,
                  },
                ]}
              />
            );
          })}
        </View>
      </View>
      
      {/* Duration */}
      <Text
        variant="caption"
        style={[styles.duration, { color: textColor }]}
      >
        {formatTime(isPlaying ? currentPosition : duration)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    width: '100%',
    minWidth: 150,
    maxWidth: 250,
  },
  playButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  waveformContainer: {
    flex: 1,
    height: 32,
    marginHorizontal: 8,
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  progressBar: {
    position: 'absolute',
    height: '100%',
    left: 0,
  },
  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
    position: 'relative',
  },
  waveformBar: {
    width: 2,
    marginHorizontal: 1,
    borderRadius: 1,
  },
  duration: {
    minWidth: 36,
    textAlign: 'right',
  },
});

export default VoiceMessagePlayer;