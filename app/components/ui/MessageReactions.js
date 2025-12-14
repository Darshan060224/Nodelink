/**
 * Message Reactions Component
 * Allows users to add and view reactions on messages
 */
import React, { useState } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  Animated,
  Easing,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import View from './View';
import Text from './Text';

// Common emojis for reactions
const COMMON_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🎉', '🙏', '🔥'];

/**
 * Message reaction picker component
 * @param {object} props - Component props
 * @param {boolean} props.visible - Whether picker is visible
 * @param {function} props.onClose - Close handler
 * @param {function} props.onReactionSelect - Reaction selection handler
 * @param {array} props.selectedReactions - Already selected reactions
 */
const ReactionPicker = ({ visible, onClose, onReactionSelect, selectedReactions = [] }) => {
  const { theme } = useTheme();
  const [scaleAnim] = useState(new Animated.Value(0));
  
  // Animate in when visible changes
  React.useEffect(() => {
    if (visible) {
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);
  
  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.pickerContainer,
            {
              backgroundColor: theme.background.card,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.reactionsRow}>
            {COMMON_REACTIONS.map((emoji) => (
              <TouchableOpacity
                key={emoji}
                style={[
                  styles.reactionButton,
                  selectedReactions.includes(emoji) && {
                    backgroundColor: theme.accent.primary + '40', // 40 = 25% opacity
                    borderColor: theme.accent.primary,
                  },
                ]}
                onPress={() => onReactionSelect(emoji)}
              >
                <Text style={styles.emoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

/**
 * Message reactions display component
 * @param {object} props - Component props
 * @param {array} props.reactions - Reactions to display
 * @param {function} props.onReactionPress - Reaction press handler
 * @param {object} props.style - Additional styles
 */
const MessageReactions = ({ reactions = [], onReactionPress, style }) => {
  const { theme } = useTheme();
  const [pickerVisible, setPickerVisible] = useState(false);
  
  // Count reactions by emoji
  const reactionCounts = reactions.reduce((counts, reaction) => {
    const { emoji } = reaction;
    counts[emoji] = (counts[emoji] || 0) + 1;
    return counts;
  }, {});
  
  // Get unique emojis
  const uniqueEmojis = Object.keys(reactionCounts);
  
  // Get selected reactions (useful for highlighting in picker)
  const selectedReactions = uniqueEmojis;
  
  // Show reaction picker
  const showPicker = () => {
    setPickerVisible(true);
  };
  
  // Handle reaction selection
  const handleReactionSelect = (emoji) => {
    onReactionPress(emoji);
    setPickerVisible(false);
  };
  
  if (reactions.length === 0) return null;
  
  return (
    <>
      <TouchableOpacity
        onPress={showPicker}
        style={[
          styles.reactionsContainer,
          { backgroundColor: theme.background.card },
          style,
        ]}
      >
        {uniqueEmojis.map((emoji) => (
          <View key={emoji} style={styles.reactionItem}>
            <Text style={styles.emoji}>{emoji}</Text>
            {reactionCounts[emoji] > 1 && (
              <Text variant="caption" style={styles.reactionCount}>
                {reactionCounts[emoji]}
              </Text>
            )}
          </View>
        ))}
      </TouchableOpacity>
      
      <ReactionPicker
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onReactionSelect={handleReactionSelect}
        selectedReactions={selectedReactions}
      />
    </>
  );
};

const styles = StyleSheet.create({
  reactionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  reactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 4,
  },
  emoji: {
    fontSize: 16,
  },
  reactionCount: {
    fontSize: 12,
    marginLeft: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    padding: 12,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  reactionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reactionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
});

export default MessageReactions;