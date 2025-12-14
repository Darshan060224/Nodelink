/**
 * UI Components Export
 * Centralized exports for all UI components
 */

// Basic UI components
export { default as Text } from './Text';
export { default as View } from './View';
export { default as Button } from './Button';
export { default as Card } from './Card';
export { default as Input } from './Input';
export { default as Avatar } from './Avatar';

// Chat-specific components
export { default as ChatBubble } from './ChatBubble';
export { default as TypingIndicator } from './TypingIndicator';
export { default as MessageReactions } from './MessageReactions';
export { default as VoiceMessagePlayer } from './VoiceMessagePlayer';
export { default as LocationMessage } from './LocationMessage';
export { default as MediaMessage } from './MediaMessage';

// Customization components
export { default as ThemeSelector } from './ThemeSelector';

// Re-export theme for convenience
export { useTheme } from '../../theme/ThemeProvider';
