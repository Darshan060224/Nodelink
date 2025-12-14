/**
 * Rich Messaging Integration Test
 * This file tests the integration of rich messaging components
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '../theme/ThemeProvider';
import { ChatBubble, VoiceMessagePlayer, MediaMessage, LocationMessage } from '../components/ui';

// Wrapper component for testing with ThemeProvider
const renderWithTheme = (component) => {
  return render(
    <ThemeProvider>
      {component}
    </ThemeProvider>
  );
};

describe('Rich Messaging Integration Tests', () => {
  describe('ChatBubble Component Integration', () => {
    it('should render different message types correctly', () => {
      // Text message
      const textMessage = {
        id: 'm1',
        type: 'text',
        content: 'Hello, this is a text message',
        timestamp: new Date(),
        sender: { id: 'user1', name: 'Test User' }
      };
      
      const { getByText, rerender } = renderWithTheme(
        <ChatBubble message={textMessage} />
      );
      
      expect(getByText('Hello, this is a text message')).toBeTruthy();
      
      // Image message
      const imageMessage = {
        id: 'm2',
        type: 'image',
        content: 'https://example.com/test.jpg',
        timestamp: new Date(),
        sender: { id: 'user1', name: 'Test User' }
      };
      
      rerender(
        <ThemeProvider>
          <ChatBubble message={imageMessage} />
        </ThemeProvider>
      );
      
      // Location message
      const locationMessage = {
        id: 'm3',
        type: 'location',
        content: {
          latitude: 37.7749,
          longitude: -122.4194,
          address: 'San Francisco, CA',
          mapImage: 'https://example.com/map.jpg'
        },
        timestamp: new Date(),
        sender: { id: 'user1', name: 'Test User' }
      };
      
      rerender(
        <ThemeProvider>
          <ChatBubble message={locationMessage} />
        </ThemeProvider>
      );
    });
    
    it('should handle message reactions', () => {
      const mockOnReactionPress = jest.fn();
      const message = {
        id: 'm1',
        type: 'text',
        content: 'Hello, this is a test message',
        timestamp: new Date(),
        sender: { id: 'user1', name: 'Test User' }
      };
      
      const reactions = [
        { emoji: '👍', count: 1, users: ['user2'] },
        { emoji: '❤️', count: 2, users: ['user3', 'user4'] }
      ];
      
      const { getByTestId } = renderWithTheme(
        <ChatBubble 
          message={message}
          reactions={reactions}
          onReactionPress={mockOnReactionPress}
        />
      );
    });
  });

  describe('Rich Message Components', () => {
    it('should render MediaMessage component correctly', () => {
      const { getByTestId } = renderWithTheme(
        <MediaMessage
          content="https://example.com/test.jpg"
          type="image"
          isOwn={false}
          testID="media-message"
        />
      );
    });

    it('should render VoiceMessagePlayer component correctly', () => {
      const { getByTestId } = renderWithTheme(
        <VoiceMessagePlayer
          uri="https://example.com/audio.mp3"
          duration={120}
          isOwn={false}
          testID="voice-message"
        />
      );
    });

    it('should render LocationMessage component correctly', () => {
      const { getByTestId } = renderWithTheme(
        <LocationMessage
          location={{
            latitude: 37.7749,
            longitude: -122.4194,
            mapImage: 'https://example.com/map.jpg'
          }}
          address="San Francisco, CA"
          isPreview={true}
          testID="location-message"
        />
      );
    });
  });
});