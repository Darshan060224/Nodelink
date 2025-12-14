/**
 * Advanced Chat Bubble Component
 * Chat bubble with rich features like reactions, read status, and multimedia support
 */
import React, { useState } from 'react';
import {
  StyleSheet,
  Pressable,
  Image,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import View from './View';
import Text from './Text';
import Avatar from './Avatar';
import MessageReactions from './MessageReactions';
import VoiceMessagePlayer from './VoiceMessagePlayer';
import LocationMessage from './LocationMessage';
import MediaMessage from './MediaMessage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MAX_BUBBLE_WIDTH = SCREEN_WIDTH * 0.75;

/**
 * Chat bubble with advanced features
 * @param {object} props - Component props
 * @param {object} props.message - Message object
 * @param {boolean} props.isOwn - Whether message is sent by current user
 * @param {boolean} props.showAvatar - Whether to show sender avatar
 * @param {boolean} props.showName - Whether to show sender name
 * @param {array} props.reactions - Message reactions
 * @param {string} props.readStatus - Read status (sent, delivered, read)
 * @param {function} props.onPress - Press handler
 * @param {function} props.onLongPress - Long press handler for reactions
 * @param {function} props.onReactionPress - Reaction press handler
 */
const ChatBubble = ({
  message,
  isOwn = false,
  showAvatar = true,
  showName = false,
  reactions = [],
  readStatus,
  onPress,
  onLongPress,
  onReactionPress,
  style,
  ...props
}) => {
  const { theme } = useTheme();
  const [scaleAnim] = useState(new Animated.Value(1));
  
  // Handle bubble press animation
  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.97,
      duration: 100,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 100,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  // Get bubble background color based on message type and sender
  const getBubbleColor = () => {
    if (isOwn) {
      return theme.accent.primary;
    }
    return theme.mode === 'dark' ? theme.background.elevated : theme.background.card;
  };

  // Get text color based on bubble color
  const getTextColor = () => {
    if (isOwn) {
      return '#FFFFFF';
    }
    return theme.text.primary;
  };

  // Render message content based on type
  const renderMessageContent = () => {
    const { type, content } = message;
    
    switch (type) {
      case 'image':
      case 'video':
        return (
          <MediaMessage
            content={content}
            type={type}
            isOwn={isOwn}
          />
        );
      case 'audio':
      case 'voice':
        return (
          <VoiceMessagePlayer
            uri={content.uri || content}
            duration={content.duration || 0}
            isOwn={isOwn}
          />
        );
      case 'location':
        return (
          <LocationMessage
            location={content}
            address={content.address}
            isPreview={true}
          />
        );
      default: // text
        return (
          <Text style={{ color: getTextColor() }}>{content}</Text>
        );
    }
  };

  // Render read status indicator
  const renderReadStatus = () => {
    if (!readStatus || !isOwn) return null;
    
    let statusIcon;
    let statusText;
    
    switch (readStatus) {
      case 'read':
        statusText = 'Read';
        // Would render double check icon
        break;
      case 'delivered':
        statusText = 'Delivered';
        // Would render check icon
        break;
      default: // sent
        statusText = 'Sent';
        // Would render clock icon
        break;
    }
    
    return (
      <View style={styles.readStatusContainer}>
        {statusIcon}
        <Text variant="caption" style={styles.timeText}>
          {message.time} • {statusText}
        </Text>
      </View>
    );
  };

  // Render reactions
  const renderReactions = () => {
    if (!reactions.length) return null;
    
    return (
      <View 
        style={[
          styles.reactionsContainer, 
          { 
            alignSelf: isOwn ? 'flex-start' : 'flex-end',
            backgroundColor: theme.background.card,
          }
        ]}
      >
        <MessageReactions 
          reactions={reactions} 
          onReactionPress={onReactionPress}
          style={styles.messageReactions}
        />
      </View>
    );
  };

  return (
    <View
      style={[
        styles.container,
        isOwn ? styles.ownMessageContainer : styles.otherMessageContainer,
        style,
      ]}
      {...props}
    >
      {/* Avatar (for other users' messages) */}
      {!isOwn && showAvatar && (
        <Avatar
          size="sm"
          source={message.sender.avatar}
          name={message.sender.name}
          style={styles.avatar}
        />
      )}
      
      <View style={isOwn ? styles.ownContentContainer : styles.otherContentContainer}>
        {/* Sender name */}
        {!isOwn && showName && (
          <Text variant="caption" style={styles.senderName}>
            {message.sender.name}
          </Text>
        )}
        
        {/* Message bubble */}
        <Pressable
          onPress={onPress}
          onLongPress={onLongPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          delayLongPress={200}
        >
          <Animated.View
            style={[
              styles.bubble,
              {
                backgroundColor: getBubbleColor(),
                borderTopLeftRadius: !isOwn ? 4 : theme.radius.lg,
                borderTopRightRadius: isOwn ? 4 : theme.radius.lg,
                borderBottomLeftRadius: theme.radius.lg,
                borderBottomRightRadius: theme.radius.lg,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            {renderMessageContent()}
          </Animated.View>
        </Pressable>
        
        {/* Reactions */}
        {renderReactions()}
        
        {/* Time and read status */}
        {renderReadStatus()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: 4,
    maxWidth: MAX_BUBBLE_WIDTH,
  },
  ownMessageContainer: {
    alignSelf: 'flex-end',
    marginLeft: 40,
  },
  otherMessageContainer: {
    alignSelf: 'flex-start',
    marginRight: 40,
  },
  ownContentContainer: {
    alignItems: 'flex-end',
  },
  otherContentContainer: {
    alignItems: 'flex-start',
  },
  avatar: {
    marginRight: 8,
    alignSelf: 'flex-end',
  },
  senderName: {
    marginBottom: 2,
    marginLeft: 12,
  },
  bubble: {
    padding: 12,
    maxWidth: MAX_BUBBLE_WIDTH,
  },
  image: {
    width: MAX_BUBBLE_WIDTH - 80,
    height: 200,
    borderRadius: 8,
  },
  videoContainer: {
    position: 'relative',
  },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioContainer: {
    padding: 8,
    width: MAX_BUBBLE_WIDTH - 100,
  },
  locationContainer: {
    width: MAX_BUBBLE_WIDTH - 80,
  },
  locationImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
  },
  locationText: {
    marginTop: 4,
  },
  reactionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
    marginTop: 4,
  },
  messageReactions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reactionEmoji: {
    fontSize: 16,
    marginRight: 4,
  },
  reactionCount: {
    marginLeft: 2,
  },
  readStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  timeText: {
    fontSize: 10,
    marginLeft: 4,
  },
});

export default ChatBubble;