/**
 * Enhanced Chat Screen
 * Advanced chat screen with real-time features
 */
import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Keyboard,
  Animated,
  Dimensions,
  Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as Location from 'expo-location';
import { AudioCompat } from '../utils/compat/platform-compat';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

// Import UI components
import {
  View,
  Text,
  Input,
  Button,
  Avatar,
  ChatBubble,
  TypingIndicator,
  useTheme,
} from '../components/ui';

// Import contexts
import { useRealTime } from '../context/RealTimeContext';
import { useAuth } from '../context/AuthContext';

// Demo data for messages (would be fetched from API)
const demoMessages = [
  {
    id: 'm1',
    content: 'Hey there! How are you doing?',
    type: 'text',
    timestamp: new Date(Date.now() - 3600000 * 2),
    sender: {
      id: 'user1',
      name: 'John Doe',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    },
  },
  {
    id: 'm2',
    content: 'I\'m doing great! Just finished a new feature for our app.',
    type: 'text',
    timestamp: new Date(Date.now() - 3600000),
    sender: {
      id: 'currentUser',
      name: 'You',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    },
  },
  {
    id: 'm3',
    content: 'https://picsum.photos/800/600',
    type: 'image',
    timestamp: new Date(Date.now() - 1800000),
    sender: {
      id: 'user1',
      name: 'John Doe',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    },
  },
  {
    id: 'm4',
    content: 'That looks amazing!',
    type: 'text',
    timestamp: new Date(Date.now() - 900000),
    sender: {
      id: 'currentUser',
      name: 'You',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    },
  },
  {
    id: 'm5',
    content: 'Thanks! I took it during my trip last weekend.',
    type: 'text',
    timestamp: new Date(Date.now() - 600000),
    sender: {
      id: 'user1',
      name: 'John Doe',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    },
  },
];

// Demo data for message reactions
const demoReactions = {
  m1: [
    { id: 'r1', userId: 'currentUser', emoji: '👍' },
  ],
  m3: [
    { id: 'r2', userId: 'currentUser', emoji: '❤️' },
    { id: 'r3', userId: 'user2', emoji: '😮' },
  ],
};

/**
 * Enhanced Chat Screen component
 */
const EnhancedChatScreen = () => {
  const { theme, isDarkMode } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const flatListRef = useRef(null);
  const inputRef = useRef(null);
  const recordingRef = useRef(null);
  
  // Chat data
  const [messages, setMessages] = useState(demoMessages);
  const [reactions, setReactions] = useState(demoReactions);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [isAttachmentMenuOpen, setIsAttachmentMenuOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  
  // Animation values
  const attachmentMenuHeight = useRef(new Animated.Value(0)).current;
  
  // Get chat info from route params
  const chatId = route.params?.chatId || 'demo-chat';
  const chatName = route.params?.chatName || 'John Doe';
  const chatAvatar = route.params?.chatAvatar || 'https://randomuser.me/api/portraits/men/32.jpg';
  
  // Get real-time features from context
  const {
    sendTypingIndicator,
    stopTypingIndicator,
    isUserTyping,
    getUserStatus,
    markMessageAsRead,
    getMessageReadStatus,
  } = useRealTime();
  
  // Check if the other user is typing
  const typingUsers = isUserTyping(chatId);
  const otherUserStatus = getUserStatus('user1');
  
  // Handle input text changes
  const handleInputChange = (text) => {
    setInputText(text);
    
    // Send typing indicator when user starts typing
    if (text.length > 0) {
      sendTypingIndicator(chatId);
    } else {
      stopTypingIndicator(chatId);
    }
  };
  
  // Handle sending a message
  const handleSendMessage = () => {
    if (inputText.trim().length === 0 && !isRecording) return;
    
    // Stop typing indicator
    stopTypingIndicator(chatId);
    
    // Create new message
    const newMessage = {
      id: `m${Date.now()}`,
      content: inputText.trim(),
      type: 'text',
      timestamp: new Date(),
      sender: {
        id: 'currentUser',
        name: user?.name || 'You',
        avatar: user?.avatar || 'https://randomuser.me/api/portraits/women/44.jpg',
      },
      replyTo: replyingTo,
    };
    
    // Add message to state
    setMessages((prev) => [...prev, newMessage]);
    
    // Clear input and replying state
    setInputText('');
    setReplyingTo(null);
    
    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
    
    // In a real app, you would send the message to the server here
    // and handle the response
  };
  
  // Handle attachment button press
  const handleAttachmentPress = () => {
    Keyboard.dismiss();
    
    // Toggle attachment menu with animation
    Animated.timing(attachmentMenuHeight, {
      toValue: isAttachmentMenuOpen ? 0 : 150,
      duration: 300,
      useNativeDriver: false,
    }).start();
    
    setIsAttachmentMenuOpen(!isAttachmentMenuOpen);
  };
  
  // Handle image selection
  const handleImageSelection = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      alert('Permission to access camera roll is required!');
      return;
    }
    
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    
    if (!result.cancelled && result.assets && result.assets[0].uri) {
      // In a real app, you would upload the image to your server
      // and then send the URL as a message
      
      // For demo, we'll just add it as a local message
      const newMessage = {
        id: `m${Date.now()}`,
        content: result.assets[0].uri,
        type: 'image',
        timestamp: new Date(),
        sender: {
          id: 'currentUser',
          name: user?.name || 'You',
          avatar: user?.avatar || 'https://randomuser.me/api/portraits/women/44.jpg',
        },
      };
      
      setMessages((prev) => [...prev, newMessage]);
      setIsAttachmentMenuOpen(false);
      attachmentMenuHeight.setValue(0);
      
      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };
  
  // Handle document selection
  const handleDocumentSelection = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true,
    });
    
    if (result.type === 'success') {
      // In a real app, you would upload the document to your server
      // and then send the URL as a message
      
      // For demo, we'll just add it as a local message
      const newMessage = {
        id: `m${Date.now()}`,
        content: {
          name: result.name,
          uri: result.uri,
          size: result.size,
        },
        type: 'document',
        timestamp: new Date(),
        sender: {
          id: 'currentUser',
          name: user?.name || 'You',
          avatar: user?.avatar || 'https://randomuser.me/api/portraits/women/44.jpg',
        },
      };
      
      setMessages((prev) => [...prev, newMessage]);
      setIsAttachmentMenuOpen(false);
      attachmentMenuHeight.setValue(0);
    }
  };
  
  // Handle location sharing
  const handleLocationShare = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    
    if (status !== 'granted') {
      alert('Permission to access location was denied');
      return;
    }
    
    const location = await Location.getCurrentPositionAsync({});
    
    // In a real app, you would generate a map image URL
    // and send it along with the coordinates
    
    // For demo, we'll just add a placeholder
    const newMessage = {
      id: `m${Date.now()}`,
      content: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        mapImage: 'https://via.placeholder.com/300x200?text=Map+Placeholder',
        address: 'Current Location',
      },
      type: 'location',
      timestamp: new Date(),
      sender: {
        id: 'currentUser',
        name: user?.name || 'You',
        avatar: user?.avatar || 'https://randomuser.me/api/portraits/women/44.jpg',
      },
    };
    
    setMessages((prev) => [...prev, newMessage]);
    setIsAttachmentMenuOpen(false);
    attachmentMenuHeight.setValue(0);
  };
  
  // Handle voice recording
  const handleRecordPress = async () => {
    if (isRecording) {
      // Stop recording
      try {
        if (!recordingRef.current) return;
        
        await recordingRef.current.stopAndUnloadAsync();
        const uri = recordingRef.current.getURI();
        
        // In a real app, you would upload the audio to your server
        // and then send the URL as a message
        
        // For demo, we'll just add it as a local message
        const newMessage = {
          id: `m${Date.now()}`,
          content: {
            uri,
            duration: recordingDuration,
          },
          type: 'audio',
          timestamp: new Date(),
          sender: {
            id: 'currentUser',
            name: user?.name || 'You',
            avatar: user?.avatar || 'https://randomuser.me/api/portraits/women/44.jpg',
          },
        };
        
        setMessages((prev) => [...prev, newMessage]);
        setIsRecording(false);
        setRecordingDuration(0);
        recordingRef.current = null;
      } catch (error) {
        console.error('Error stopping recording:', error);
      }
    } else {
      // Start recording
      try {
        await Audio.requestPermissionsAsync();
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
        
        const { recording } = await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        
        recordingRef.current = recording;
        setIsRecording(true);
        
        // Start duration counter
        const interval = setInterval(() => {
          setRecordingDuration((prev) => prev + 1);
        }, 1000);
        
        // Store interval ID for cleanup
        recordingRef.current.durationInterval = interval;
      } catch (error) {
        console.error('Error starting recording:', error);
      }
    }
  };
  
  // Handle message press (for reactions)
  const handleMessagePress = (message) => {
    // In a real app, you would show a reaction picker here
    console.log('Message pressed:', message.id);
  };
  
  // Handle message long press (for reply)
  const handleMessageLongPress = (message) => {
    setReplyingTo(message);
    inputRef.current?.focus();
  };
  
  // Format recording duration
  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  // Clean up recording when component unmounts
  useEffect(() => {
    return () => {
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync();
        if (recordingRef.current.durationInterval) {
          clearInterval(recordingRef.current.durationInterval);
        }
      }
    };
  }, []);
  
  // Mark messages as read when they appear on screen
  useEffect(() => {
    messages.forEach((message) => {
      if (message.sender.id !== 'currentUser') {
        markMessageAsRead(message.id);
      }
    });
  }, [messages]);
  
  // Render header with user status
  const renderHeader = () => (
    <View
      style={[
        styles.header,
        { backgroundColor: theme.background.card },
      ]}
    >
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Ionicons
          name="chevron-back"
          size={24}
          color={theme.text.primary}
        />
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.headerProfile}
        onPress={() => navigation.navigate('UserProfile', { userId: 'user1' })}
      >
        <Avatar
          size="md"
          source={chatAvatar}
          name={chatName}
          status={otherUserStatus.status}
        />
        
        <View style={styles.headerInfo}>
          <Text variant="h5">{chatName}</Text>
          <Text variant="caption">
            {otherUserStatus.status === 'online'
              ? 'Online'
              : otherUserStatus.lastSeen
                ? `Last seen ${new Date(otherUserStatus.lastSeen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : 'Offline'}
          </Text>
        </View>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.menuButton}>
        <Ionicons
          name="ellipsis-vertical"
          size={24}
          color={theme.text.primary}
        />
      </TouchableOpacity>
    </View>
  );
  
  // Render replying to preview
  const renderReplyingTo = () => {
    if (!replyingTo) return null;
    
    return (
      <View
        style={[
          styles.replyingTo,
          { backgroundColor: theme.background.elevated },
        ]}
      >
        <View style={styles.replyContent}>
          <Text variant="caption" style={{ color: theme.accent.primary }}>
            Replying to {replyingTo.sender.name}
          </Text>
          <Text
            variant="body2"
            numberOfLines={1}
            style={{ color: theme.text.secondary }}
          >
            {replyingTo.type === 'text'
              ? replyingTo.content
              : replyingTo.type === 'image'
                ? 'Image'
                : replyingTo.type === 'audio'
                  ? 'Voice message'
                  : replyingTo.type === 'document'
                    ? 'Document'
                    : replyingTo.type === 'location'
                      ? 'Location'
                      : 'Message'}
          </Text>
        </View>
        
        <TouchableOpacity
          onPress={() => setReplyingTo(null)}
          style={styles.cancelReplyButton}
        >
          <Ionicons
            name="close"
            size={20}
            color={theme.text.secondary}
          />
        </TouchableOpacity>
      </View>
    );
  };
  
  // Render the attachment menu
  const renderAttachmentMenu = () => (
    <Animated.View
      style={[
        styles.attachmentMenu,
        {
          backgroundColor: theme.background.elevated,
          height: attachmentMenuHeight,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.attachmentOption}
        onPress={handleImageSelection}
      >
        <View
          style={[
            styles.attachmentIcon,
            { backgroundColor: theme.palette.teal[400] },
          ]}
        >
          <Ionicons name="image" size={24} color="white" />
        </View>
        <Text variant="caption">Image</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.attachmentOption}
        onPress={handleDocumentSelection}
      >
        <View
          style={[
            styles.attachmentIcon,
            { backgroundColor: theme.palette.magenta[400] },
          ]}
        >
          <Ionicons name="document" size={24} color="white" />
        </View>
        <Text variant="caption">Document</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.attachmentOption}
        onPress={handleLocationShare}
      >
        <View
          style={[
            styles.attachmentIcon,
            { backgroundColor: theme.palette.info.main },
          ]}
        >
          <Ionicons name="location" size={24} color="white" />
        </View>
        <Text variant="caption">Location</Text>
      </TouchableOpacity>
    </Animated.View>
  );
  
  // Render the input area
  const renderInputArea = () => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {renderReplyingTo()}
      
      <View
        style={[
          styles.inputContainer,
          { backgroundColor: theme.background.card },
        ]}
      >
        <TouchableOpacity
          onPress={handleAttachmentPress}
          style={styles.attachButton}
        >
          <Ionicons
            name={isAttachmentMenuOpen ? 'close' : 'add'}
            size={24}
            color={theme.accent.primary}
          />
        </TouchableOpacity>
        
        <View
          style={[
            styles.textInputContainer,
            {
              backgroundColor: theme.background.input,
              borderColor: theme.border.medium,
            },
          ]}
        >
          <Input
            ref={inputRef}
            placeholder="Type a message..."
            value={inputText}
            onChangeText={handleInputChange}
            style={styles.textInput}
            multiline
          />
          
          {isRecording && (
            <View style={styles.recordingIndicator}>
              <View
                style={[
                  styles.recordingDot,
                  { backgroundColor: theme.palette.error.main },
                ]}
              />
              <Text variant="body2">
                {formatDuration(recordingDuration)}
              </Text>
            </View>
          )}
        </View>
        
        {inputText.trim().length > 0 ? (
          <TouchableOpacity
            onPress={handleSendMessage}
            style={[
              styles.sendButton,
              { backgroundColor: theme.accent.primary },
            ]}
          >
            <Ionicons name="send" size={18} color="white" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleRecordPress}
            style={[
              styles.recordButton,
              {
                backgroundColor: isRecording
                  ? theme.palette.error.main
                  : theme.accent.primary,
              },
            ]}
          >
            <Ionicons
              name={isRecording ? 'stop' : 'mic'}
              size={18}
              color="white"
            />
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
  
  // Render a single chat message
  const renderMessage = ({ item }) => {
    const isOwn = item.sender.id === 'currentUser';
    const messageReactions = reactions[item.id] || [];
    
    // Get read status for own messages
    let readStatus = null;
    if (isOwn) {
      const status = getMessageReadStatus(item.id, 'user1');
      readStatus = status?.status || 'sent';
    }
    
    return (
      <ChatBubble
        message={item}
        isOwn={isOwn}
        showAvatar={!isOwn}
        reactions={messageReactions}
        readStatus={readStatus}
        onPress={() => handleMessagePress(item)}
        onLongPress={() => handleMessageLongPress(item)}
      />
    );
  };
  
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background.primary },
      ]}
    >
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      
      {/* Chat header */}
      {renderHeader()}
      
      {/* Messages list */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
      />
      
      {/* Typing indicator */}
      {typingUsers && (
        <TypingIndicator
          userName={typeof typingUsers === 'string' ? typingUsers : typingUsers[0]}
          isTyping={!!typingUsers}
          style={{ marginBottom: 4 }}
        />
      )}
      
      {/* Attachment menu */}
      {renderAttachmentMenu()}
      
      {/* Input area */}
      {renderInputArea()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
    paddingTop: Platform.OS === 'ios' ? 50 : 12,
  },
  backButton: {
    padding: 8,
  },
  headerProfile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  headerInfo: {
    marginLeft: 12,
  },
  menuButton: {
    padding: 8,
  },
  messagesList: {
    padding: 12,
    paddingBottom: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
  },
  attachButton: {
    padding: 8,
    marginRight: 8,
  },
  textInputContainer: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 24,
    minHeight: 40,
    justifyContent: 'center',
  },
  textInput: {
    paddingHorizontal: 16,
    maxHeight: 100,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  recordButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    right: 16,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  attachmentMenu: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    overflow: 'hidden',
  },
  attachmentOption: {
    alignItems: 'center',
    marginRight: 16,
  },
  attachmentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  replyingTo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  replyContent: {
    flex: 1,
  },
  cancelReplyButton: {
    padding: 4,
  },
});

export default EnhancedChatScreen;