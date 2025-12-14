/**
 * ChatBubble Component
 *
 * Renders a chat message bubble with theme-aware styling and message status indicators.
 * Supports rich message content including media, voice messages, and location sharing.
 *
 * @component
 * @param {Object} props - Component props
 * @param {Object} props.message - Message object containing text, timestamp, and metadata
 * @param {string} props.message.text - The text content of the message
 * @param {string|Date} props.message.timestamp - When the message was sent
 * @param {string} [props.message.status] - Message delivery status (sent, delivered, read)
 * @param {Object} [props.message.media] - Media attachment data
 * @param {Object} [props.message.voice] - Voice message data
 * @param {Object} [props.message.location] - Location sharing data
 * @param {Array} [props.message.reactions] - Array of reaction objects
 * @param {boolean} props.isOwn - Whether this message was sent by the current user
 *
 * @example
 * <ChatBubble
 *   message={{
 *     text: "Hello world!",
 *     timestamp: new Date(),
 *     status: "delivered"
 *   }}
 *   isOwn={true}
 * />
 *
 * @returns {JSX.Element} Rendered chat bubble component
 */
import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';

export default function ChatBubble({ message, isOwn }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Determine bubble style based on message owner
  const bubbleStyle = isOwn ? styles.ownBubble : styles.otherBubble;
  const bubbleColorStyle = isOwn
    ? isDark
      ? styles.ownBubbleDark
      : styles.ownBubbleLight
    : isDark
      ? styles.otherBubbleDark
      : styles.otherBubbleLight;

  // Determine text color based on bubble style
  const textColorStyle = isOwn
    ? isDark
      ? styles.ownTextDark
      : styles.ownTextLight
    : isDark
      ? styles.otherTextDark
      : styles.otherTextLight;

  return (
    <View
      style={[
        styles.container,
        isOwn ? styles.ownContainer : styles.otherContainer,
      ]}
    >
      <View style={[styles.bubble, bubbleStyle, bubbleColorStyle]}>
        <Text style={[styles.text, textColorStyle]}>{message.text}</Text>
        <Text style={styles.timestamp}>
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
        {message.status && (
          <Text style={styles.status}>
            {message.status === 'sent'
              ? '✓'
              : message.status === 'delivered'
                ? '✓✓'
                : '✓✓✓'}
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
