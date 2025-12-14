import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useColorScheme } from 'react-native';

export default function ChatBubble({ message, isOwn }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Determine bubble style based on message owner
  const bubbleStyle = isOwn ? styles.ownBubble : styles.otherBubble;
  const bubbleColorStyle = isOwn 
    ? (isDark ? styles.ownBubbleDark : styles.ownBubbleLight)
    : (isDark ? styles.otherBubbleDark : styles.otherBubbleLight);

  // Determine text color based on bubble style
  const textColorStyle = isOwn 
    ? (isDark ? styles.ownTextDark : styles.ownTextLight)
    : (isDark ? styles.otherTextDark : styles.otherTextLight);

  return (
    <View style={[styles.container, isOwn ? styles.ownContainer : styles.otherContainer]}>
      <View style={[styles.bubble, bubbleStyle, bubbleColorStyle]}>
        <Text style={[styles.text, textColorStyle]}>{message.text}</Text>
        <Text style={styles.timestamp}>
          {new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </Text>
        {message.status && (
          <Text style={styles.status}>
            {message.status === 'sent' ? '✓' : message.status === 'delivered' ? '✓✓' : '✓✓✓'}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
  },
  ownContainer: {
    justifyContent: 'flex-end',
  },
  otherContainer: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    elevation: 1,
  },
  ownBubble: {
    borderTopRightRadius: 4,
  },
  otherBubble: {
    borderTopLeftRadius: 4,
  },
  ownBubbleLight: {
    backgroundColor: '#007AFF',
  },
  ownBubbleDark: {
    backgroundColor: '#0A84FF',
  },
  otherBubbleLight: {
    backgroundColor: '#E9E9EB',
  },
  otherBubbleDark: {
    backgroundColor: '#2C2C2E',
  },
  text: {
    fontSize: 16,
    marginRight: 40, // Space for timestamp
  },
  ownTextLight: {
    color: '#FFFFFF',
  },
  ownTextDark: {
    color: '#FFFFFF',
  },
  otherTextLight: {
    color: '#000000',
  },
  otherTextDark: {
    color: '#FFFFFF',
  },
  timestamp: {
    position: 'absolute',
    right: 8,
    bottom: 4,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  status: {
    position: 'absolute',
    right: 8,
    bottom: 18,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
});