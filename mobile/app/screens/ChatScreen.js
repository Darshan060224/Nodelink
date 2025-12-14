import EmojiPicker from 'emoji-picker-react';
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  AppState,
  KeyboardAvoidingView,
  Platform,
  Modal } from 'react-native';
import socketService from '../services/socket';
import log from '../utils/logger';

export default function ChatScreen({ route, navigation }) {
  const { userId: receiverId, nickname, displayName } = route.params;
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [userStatus, setUserStatus] = useState({
    isOnline: false,
    lastSeen: null,
  });

  const flatListRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    // Load chat history
    loadChatHistory();

    // Setup socket listeners
    setupSocketListeners();

    // Handle app state changes for read receipts
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );

    return () => {
      cleanup();
      subscription?.remove();
    };
  }, []);

  const loadChatHistory = async () => {
    try {
      // API call to load chat history
      // Implementation depends on your API structure
    } catch (error) {
      log.error('Failed to load chat history:', error);
    }
  };

  const setupSocketListeners = () => {
    // Listen for new messages
    socketService.onMessageReceive(message => {
      if (message.senderId === receiverId) {
        setMessages(prev => [
          ...prev,
          {
            ...message,
            senderNickname: nickname || displayName,
          },
        ]);

        // Auto-mark as seen if app is active
        if (appState.current === 'active') {
          socketService.markMessageAsSeen(message._id);
        }

        // Scroll to bottom
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    });

    // Listen for message status updates
    socketService.onMessageStatus(({ messageId, status }) => {
      setMessages(prev =>
        prev.map(msg => (msg._id === messageId ? { ...msg, status } : msg))
      );
    });

    // Listen for user status updates
    socketService.onUserStatus(statusUpdate => {
      if (statusUpdate.userId === receiverId) {
        setUserStatus({
          isOnline: statusUpdate.isOnline,
          lastSeen: statusUpdate.lastSeen,
        });
      }
    });

    // Listen for typing indicators
    socketService.onTyping(data => {
      if (data.userId === receiverId) {
        setIsTyping(true);
        // Auto-clear typing after 3 seconds
        setTimeout(() => setIsTyping(false), 3000);
      }
    });
  };

  const handleAppStateChange = nextAppState => {
    if (
      appState.current.match(/inactive|background/) &&
      nextAppState === 'active'
    ) {
      // Mark visible messages as seen when app becomes active
      markVisibleMessagesAsSeen();
    }
    appState.current = nextAppState;
  };

  const markVisibleMessagesAsSeen = () => {
    const unseenMessages = messages.filter(
      msg => msg.senderId === receiverId && msg.status !== 'seen'
    );

    unseenMessages.forEach(msg => {
      socketService.markMessageAsSeen(msg._id);
    });
  };

  const sendMessage = () => {
    if (!messageText.trim()) return;

    const tempId = `temp_${Date.now()}`;
    const tempMessage = {
      _id: tempId,
      senderId: 'me',
      receiverId,
      content: messageText.trim(),
      status: 'sending',
      createdAt: new Date(),
      isTemp: true,
    };

    // Add temp message to UI
    setMessages(prev => [...prev, tempMessage]);

    // Send via socket
    try {
      socketService.sendMessage(receiverId, messageText.trim(), 'text', tempId);
      setMessageText('');

      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      Alert.alert('Error', 'Failed to send message');
      // Remove temp message on error
      setMessages(prev => prev.filter(msg => msg._id !== tempId));
    }
  };

  const handleTyping = text => {
    setMessageText(text);

    // Send typing indicator
    socketService.startTyping(receiverId);

    // Stop typing after 2 seconds of inactivity
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socketService.stopTyping(receiverId);
    }, 2000);
  };

  const addEmoji = emojiObject => {
    setMessageText(prev => prev + emojiObject.emoji);
    setShowEmojiPicker(false);
  };

  const renderMessage = ({ item }) => {
    const isMe = item.senderId === 'me' || item.senderId !== receiverId;

    return (
      <View
        style={[
          styles.messageBubble,
          isMe ? styles.myMessage : styles.theirMessage,
        ]}
      >
        <Text
          style={[
            styles.messageText,
            isMe ? styles.myMessageText : styles.theirMessageText,
          ]}
        >
          {item.content}
        </Text>

        <View style={styles.messageFooter}>
          <Text style={styles.timestamp}>
            {new Date(item.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>

          {isMe && (
            <Text style={styles.messageStatus}>
              {getStatusIcon(item.status)}
            </Text>
          )}
        </View>
      </View>
    );
  };

  const getStatusIcon = status => {
    switch (status) {
      case 'sending':
        return '⏳';
      case 'sent':
        return '✓';
      case 'delivered':
        return '✓✓';
      case 'seen':
        return '✓✓'; // Should be blue
      default:
        return '';
    }
  };

  const cleanup = () => {
    socketService.removeAllListeners();
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{nickname || displayName}</Text>
          <Text style={styles.headerStatus}>
            {userStatus.isOnline
              ? 'Online'
              : `Last seen ${formatLastSeen(userStatus.lastSeen)}`}
          </Text>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item._id}
        style={styles.messagesList}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: false })
        }
      />

      {/* Typing indicator */}
      {isTyping && (
        <View style={styles.typingIndicator}>
          <Text style={styles.typingText}>
            {nickname || displayName} is typing...
          </Text>
        </View>
      )}

      {/* Input */}
      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={styles.emojiButton}
          onPress={() => setShowEmojiPicker(true)}
        >
          <Text style={styles.emojiButtonText}>😀</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.textInput}
          value={messageText}
          onChangeText={handleTyping}
          placeholder="Type a message..."
          multiline
          maxLength={1000}
        />

        <TouchableOpacity
          style={[
            styles.sendButton,
            !messageText.trim() && styles.sendButtonDisabled,
          ]}
          onPress={sendMessage}
          disabled={!messageText.trim()}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>

      {/* Emoji Picker Modal */}
      <Modal
        visible={showEmojiPicker}
        animationType="slide"
        transparent={false}
      >
        <View style={styles.emojiPickerContainer}>
          <View style={styles.emojiPickerHeader}>
            <TouchableOpacity onPress={() => setShowEmojiPicker(false)}>
              <Text style={styles.emojiPickerClose}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.emojiPickerTitle}>Choose Emoji</Text>
          </View>

          <EmojiPicker onEmojiClick={addEmoji} width="100%" height={400} />
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const formatLastSeen = lastSeen => {
  if (!lastSeen) return 'recently';

  const now = new Date();
  const last = new Date(lastSeen);
  const diffMs = now - last;
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;

  return last.toLocaleDateString();
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#007AFF',
    paddingTop: 50,
  },
  backButton: {
    fontSize: 24,
    color: 'white',
    marginRight: 16,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  headerStatus: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  messagesList: {
    flex: 1,
    padding: 16,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    marginVertical: 4,
    borderRadius: 16,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
  },
  theirMessage: {
    alignSelf: 'flex-start',
    backgroundColor: 'white',
  },
  messageText: {
    fontSize: 16,
  },
  myMessageText: {
    color: 'white',
  },
  theirMessageText: {
    color: 'black',
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  timestamp: {
    fontSize: 12,
    opacity: 0.7,
  },
  messageStatus: {
    fontSize: 12,
    marginLeft: 4,
  },
  typingIndicator: {
    padding: 8,
    paddingHorizontal: 16,
  },
  typingText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  emojiButton: {
    padding: 8,
    marginRight: 8,
  },
  emojiButtonText: {
    fontSize: 24,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  emojiPickerContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  emojiPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingTop: 50,
  },
  emojiPickerClose: {
    fontSize: 24,
    marginRight: 16,
  },
  emojiPickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
